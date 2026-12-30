using System.Globalization;
using System.Security.Claims;
using System.Text.Json;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SKILLabUs.Domain.Entities;
using SKILLabUs.Persistence;

namespace SKILLabUs.API.Controllers;

[ApiController]
[Authorize(Roles = "Instructor")]
[Route("api/instructor/analytics")]
public class InstructorAnalyticsController(AppDbContext db) : ControllerBase
{
    private int InstructorId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
    private IQueryable<Course> Courses => db.Courses.AsNoTracking().Where(course => course.InstructorId == InstructorId);
    private IQueryable<Enrollment> Enrollments => db.Enrollments.AsNoTracking()
        .Where(enrollment => enrollment.Course.InstructorId == InstructorId);

    [HttpGet("summary")]
    public async Task<IActionResult> Summary(CancellationToken cancellationToken)
    {
        var monthStart = MonthStart();
        var enrollmentStats = await Enrollments.GroupBy(_ => 1).Select(group => new
        {
            Total = group.Count(),
            Completed = group.Count(enrollment => enrollment.Status == "Completed"),
            DistinctStudents = group.Select(enrollment => enrollment.UserId).Distinct().Count(),
            ThisMonth = group.Count(enrollment => enrollment.EnrollmentDate >= monthStart),
        }).SingleOrDefaultAsync(cancellationToken);

        return Ok(new
        {
            totalStudents = enrollmentStats?.DistinctStudents ?? 0,
            totalCourses = await Courses.CountAsync(cancellationToken),
            publishedCourses = await Courses.CountAsync(course => course.IsPublished, cancellationToken),
            enrollmentsThisMonth = enrollmentStats?.ThisMonth ?? 0,
            completionRate = enrollmentStats is null ? 0 : Percentage(enrollmentStats.Completed, enrollmentStats.Total),
        });
    }

    [HttpGet("courses")]
    public async Task<IActionResult> CourseAnalytics(CancellationToken cancellationToken)
    {
        var monthStart = MonthStart();
        var courses = await Courses.OrderBy(course => course.CourseTitle).ThenBy(course => course.Id)
            .Take(100)
            .Select(course => new
            {
                courseId = course.Id,
                courseTitle = course.CourseTitle,
                totalStudents = course.Enrollments.Count,
                completedStudents = course.Enrollments.Count(enrollment => enrollment.Status == "Completed"),
                totalLessons = course.Lessons.Count(lesson => lesson.IsPublished),
                enrollmentsThisMonth = course.Enrollments.Count(enrollment => enrollment.EnrollmentDate >= monthStart),
                avgScore = db.QuizAttempts.Where(attempt => attempt.Quiz.CourseId == course.Id)
                    .Average(attempt => (double?)attempt.Score),
            }).ToListAsync(cancellationToken);

        return Ok(courses.Select(course => new
        {
            course.courseId, course.courseTitle, course.totalStudents, course.completedStudents,
            course.totalLessons, course.enrollmentsThisMonth, course.avgScore,
            completionRate = Percentage(course.completedStudents, course.totalStudents),
        }));
    }

    [HttpGet("enrollments")]
    public async Task<IActionResult> MonthlyEnrollments(CancellationToken cancellationToken)
    {
        var start = MonthStart().AddMonths(-5);
        var end = start.AddMonths(6);
        var rows = await Enrollments
            .Where(enrollment => enrollment.EnrollmentDate >= start && enrollment.EnrollmentDate < end)
            .GroupBy(enrollment => new { enrollment.EnrollmentDate.Year, enrollment.EnrollmentDate.Month })
            .Select(group => new { group.Key.Year, group.Key.Month, Total = group.Count() })
            .ToListAsync(cancellationToken);
        var counts = rows.ToDictionary(row => (row.Year, row.Month), row => row.Total);
        return Ok(Enumerable.Range(0, 6).Select(offset =>
        {
            var month = start.AddMonths(offset);
            return new { month = month.ToString("MMM yyyy", CultureInfo.InvariantCulture), count = counts.GetValueOrDefault((month.Year, month.Month)) };
        }));
    }

    [HttpGet("/api/instructor/courses/{courseId:int}/students")]
    public async Task<IActionResult> Students(int courseId, CancellationToken cancellationToken)
    {
        if (!await Courses.AnyAsync(course => course.Id == courseId, cancellationToken))
            return NotFound();

        var rows = await Enrollments.Where(enrollment => enrollment.CourseId == courseId)
            .OrderByDescending(enrollment => enrollment.EnrollmentDate).ThenBy(enrollment => enrollment.Id)
            .Take(100)
            .Select(enrollment => new
            {
                enrollment.UserId,
                fullName = (enrollment.User.FirstName + " " + enrollment.User.LastName).Trim(),
                email = enrollment.User.Email,
                enrollment.EnrollmentDate,
                enrollment.ProgressPercentage,
                completedLessons = db.LessonCompletions.Count(completion =>
                    completion.EnrollmentId == enrollment.Id && completion.Lesson.IsPublished),
                lastAccessedAt = db.LessonCompletions.Where(completion => completion.EnrollmentId == enrollment.Id)
                    .Max(completion => (DateTime?)completion.CompletedAt),
                avgQuizScore = db.QuizAttempts.Where(attempt =>
                    attempt.UserId == enrollment.UserId && attempt.Quiz.CourseId == courseId)
                    .Average(attempt => (double?)attempt.Score),
            }).ToListAsync(cancellationToken);
        return Ok(rows);
    }

    [HttpGet("/api/instructor/courses/{courseId:int}/question-insights")]
    public async Task<IActionResult> QuestionInsights(int courseId, [FromQuery] int? batchId, CancellationToken cancellationToken)
    {
        if (!await Courses.AnyAsync(course => course.Id == courseId, cancellationToken))
            return NotFound();

        if (batchId is int selectedBatch && !await db.CourseBatches.AnyAsync(batch =>
            batch.Id == selectedBatch && batch.CourseId == courseId, cancellationToken))
            return NotFound();

        const int minimumLearners = 3;
        const int windowDays = 90;
        const int responseLimit = 5000;
        const double accuracyThreshold = 60;
        var since = DateTime.UtcNow.AddDays(-windowDays);
        var responses = db.QuizSessions.AsNoTracking()
            .Where(session => session.Quiz.CourseId == courseId && session.Result != null &&
                session.Result.AttemptDate >= since && session.Responses != null &&
                session.Quiz.Course.Enrollments.Any(enrollment => enrollment.UserId == session.UserId));

        if (batchId is int groupId)
            responses = responses.Where(session => db.CourseBatchMembers.Any(member =>
                member.BatchId == groupId && member.Enrollment.UserId == session.UserId));

        // Count just the latest submission from each learner for each assessment.
        var latest = await responses
            .Where(session => !responses.Any(other =>
                other.QuizId == session.QuizId && other.UserId == session.UserId &&
                (other.Result!.AttemptDate > session.Result!.AttemptDate ||
                 (other.Result.AttemptDate == session.Result.AttemptDate && other.ResultId > session.ResultId))))
            .OrderByDescending(session => session.Result!.AttemptDate).ThenByDescending(session => session.ResultId)
            .Select(session => new { session.QuizId, session.Quiz.Title, session.Snapshot, session.Responses })
            .Take(responseLimit + 1).ToListAsync(cancellationToken);

        if (latest.Count > responseLimit)
            return Ok(new { minimumLearners, windowDays, accuracyThreshold, status = "capacity", questions = Array.Empty<object>() });

        var results = latest.GroupBy(session => new { session.QuizId, session.Title, session.Snapshot })
            .Where(group => group.Count() >= minimumLearners)
            .SelectMany(group =>
            {
                var questions = JsonSerializer.Deserialize<SnapshotQuestion[]>(group.Key.Snapshot, EvidenceJson)!;
                var counts = group.SelectMany(session =>
                        JsonSerializer.Deserialize<QuestionEvidence[]>(session.Responses!, EvidenceJson)!)
                    .GroupBy(answer => answer.QuestionId)
                    .ToDictionary(answers => answers.Key, answers => new
                    {
                        learners = answers.Count(),
                        correct = answers.Count(answer => answer.Correct),
                    });
                return questions.Where(question => counts.TryGetValue(question.Id, out var count) && count.learners >= minimumLearners)
                    .Select(question =>
                    {
                        var count = counts[question.Id];
                        return new
                        {
                            group.Key.QuizId, quizTitle = group.Key.Title, questionId = question.Id,
                            question = question.Text, count.learners, count.correct,
                            accuracy = Percentage(count.correct, count.learners),
                        };
                    });
            }).ToArray();

        return Ok(new
        {
            minimumLearners, windowDays, accuracyThreshold,
            status = results.Length == 0 ? "insufficient" : "ready",
            questions = results.Where(result => result.accuracy < accuracyThreshold)
                .OrderBy(result => result.accuracy).ThenByDescending(result => result.learners)
                .ThenBy(result => result.QuizId).ThenBy(result => result.questionId).Take(20),
        });
    }

    private static readonly JsonSerializerOptions EvidenceJson = new(JsonSerializerDefaults.Web);
    private sealed record SnapshotQuestion(int Id, string Text);
    private sealed record QuestionEvidence(int QuestionId, bool Correct);

    private static double Percentage(int completed, int total) => total == 0 ? 0 : 100.0 * completed / total;

    private static DateTime MonthStart()
    {
        var today = DateTime.UtcNow;
        return new DateTime(today.Year, today.Month, 1, 0, 0, 0, DateTimeKind.Utc);
    }
}

