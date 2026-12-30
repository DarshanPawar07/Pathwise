using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SKILLabUs.Domain.Entities;
using SKILLabUs.Persistence;
using System.Security.Claims;

namespace SKILLabUs.API.Controllers;

[Authorize]
[ApiController]
[Route("api/progress")]
public class ProgressController : ControllerBase
{
    private readonly AppDbContext _db;

    public ProgressController(AppDbContext db) => _db = db;

    private int CurrentUserId =>
        int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    // ── GET /api/progress/summary ─────────────────────────────────────────────
    // Replaces the insecure GET /api/progress/{userId}/summary
    [HttpGet("summary")]
    public async Task<IActionResult> GetSummary()
    {
        var userId = CurrentUserId;

        // Enrollments + courses + lessons
        var enrollments = await _db.Enrollments
            .Include(e => e.Course)
                .ThenInclude(c => c.Lessons.Where(lesson => lesson.IsPublished))
            .Where(e => e.UserId == userId)
            .ToListAsync();

        var completions = await ReadCompletions(userId);
        var coursesEnrolled  = enrollments.Count;
        var coursesCompleted = enrollments.Count(e => e.Status == "Completed");

        // Per-course progress
        var courseProgress = enrollments.Select(e => new
        {
            courseId           = e.CourseId,
            courseTitle        = e.Course.CourseTitle,
            totalLessons       = e.Course.Lessons.Count,
            completedLessons   = completions[e.Id].Count(),
            progressPercentage = (int)e.ProgressPercentage,
            lastAccessedAt     = completions[e.Id].Max() ?? e.EnrollmentDate,
        }).ToList();

        // Quiz attempts → avg score, study hours estimate
        var attempts = await _db.QuizAttempts
            .Where(a => a.UserId == userId)
            .ToListAsync();

        // Estimate study hours: sum of completed lessons * avg 0.5h + quiz time
        var completedLessonCount = courseProgress.Sum(cp => cp.completedLessons);
        var quizHours = attempts.Sum(a => a.TimeSpentSeconds) / 3600.0;
        var totalStudyHours = Math.Round(completedLessonCount * 0.5 + quizHours, 1);

        // Streak: consecutive days with quiz attempt activity (simple proxy)
        var activityDates = attempts.Select(attempt => attempt.AttemptDate.Date)
            .Concat(completions.SelectMany(group => group).Select(completed => completed!.Value.Date))
            .Distinct()
            .OrderByDescending(d => d)
            .ToList();

        var streak = 0;
        var today = DateTime.UtcNow.Date;
        var checkDate = activityDates.FirstOrDefault() == today ? today : today.AddDays(-1);
        foreach (var date in activityDates)
        {
            if (date != checkDate)
                break;
            streak++;
            checkDate = checkDate.AddDays(-1);
        }

        // Weekly activity: hours studied per day this week (Mon–Sun)
        var weekStart = today.AddDays(-((int)today.DayOfWeek + 6) % 7);
        var weekDays = Enumerable.Range(0, 7)
            .Select(i => weekStart.AddDays(i))
            .ToList();

        var weeklyAttempts = attempts
            .Where(a => a.AttemptDate.Date >= weekStart)
            .GroupBy(a => a.AttemptDate.Date)
            .ToDictionary(g => g.Key, g => Math.Round(g.Sum(a => a.TimeSpentSeconds) / 3600.0, 2));

        var weeklyActivity = weekDays.Select(d => new
        {
            day   = d.ToString("ddd"),
            hours = weeklyAttempts.TryGetValue(d, out var h) ? h : 0.0,
        }).ToList();

        return Ok(new
        {
            totalStudyHours,
            coursesEnrolled,
            coursesCompleted,
            currentStreak  = streak,
            skillsMastered = await _db.SkillProgresses.CountAsync(progress => progress.UserId == userId && progress.MasteryScore == 100),
            weeklyActivity,
            courseProgress,
        });
    }

    // ── GET /api/progress/courses ─────────────────────────────────────────────
    // Replaces the insecure GET /api/progress/{userId}/courses
    [HttpGet("courses")]
    public async Task<IActionResult> GetCourseProgress()
    {
        var userId = CurrentUserId;

        var enrollments = await _db.Enrollments
            .Include(e => e.Course)
                .ThenInclude(c => c.Lessons.Where(lesson => lesson.IsPublished))
            .Where(e => e.UserId == userId)
            .OrderByDescending(e => e.EnrollmentDate)
            .ToListAsync();

        var completions = await ReadCompletions(userId);
        var result = enrollments.Select(e => new
        {
            courseId           = e.CourseId,
            courseTitle        = e.Course.CourseTitle,
            totalLessons       = e.Course.Lessons.Count,
            completedLessons   = completions[e.Id].Count(),
            progressPercentage = (int)e.ProgressPercentage,
            lastAccessedAt     = completions[e.Id].Max() ?? e.EnrollmentDate,
        });

        return Ok(result);
    }

    // ── GET /api/progress/lessons/{lessonId} ──────────────────────────────────
    // Read lesson-level completion percentage (stored on Enrollment as proxy)
    [HttpGet("lessons/{lessonId:int}")]
    public async Task<IActionResult> GetLessonProgress(int lessonId, CancellationToken cancellationToken)
    {
        var enrollment = await EnrollmentForLesson(lessonId).AsNoTracking()
            .SingleOrDefaultAsync(cancellationToken);
        if (enrollment is null)
            return NotFound();

        var completedAt = await _db.LessonCompletions.AsNoTracking()
            .Where(completion => completion.EnrollmentId == enrollment.Id && completion.LessonId == lessonId)
            .Select(completion => (DateTime?)completion.CompletedAt)
            .SingleOrDefaultAsync(cancellationToken);
        return Ok(new
        {
            userId = CurrentUserId, lessonId,
            completionPercentage = completedAt.HasValue ? 100 : 0,
            lastAccessed = completedAt,
        });
    }

    [HttpPost("lessons/{lessonId:int}/complete")]
    public async Task<IActionResult> CompleteLesson(int lessonId, CancellationToken cancellationToken)
    {
        var enrollmentId = await EnrollmentForLesson(lessonId)
            .Select(enrollment => (int?)enrollment.Id)
            .SingleOrDefaultAsync(cancellationToken);
        if (enrollmentId is null)
            return NotFound();

        await using var transaction = await _db.Database.BeginTransactionAsync(cancellationToken);
        var enrollment = await _db.Enrollments
            .FromSqlInterpolated($"SELECT * FROM \"Enrollments\" WHERE \"Id\" = {enrollmentId.Value} FOR UPDATE")
            .SingleOrDefaultAsync(cancellationToken);
        if (enrollment is null || !await EnrollmentForLesson(lessonId).AnyAsync(cancellationToken))
            return NotFound();

        var existing = await _db.LessonCompletions.FindAsync([enrollment.Id, lessonId], cancellationToken);
        if (existing is null)
        {
            _db.LessonCompletions.Add(new LessonCompletion
            {
                EnrollmentId = enrollment.Id, LessonId = lessonId, CompletedAt = DateTime.UtcNow,
            });
            await _db.SaveChangesAsync(cancellationToken);
        }

        var total = await _db.Lessons.CountAsync(
            lesson => lesson.CourseId == enrollment.CourseId && lesson.IsPublished, cancellationToken);
        var completed = await _db.LessonCompletions.CountAsync(
            completion => completion.EnrollmentId == enrollment.Id && completion.Lesson.IsPublished, cancellationToken);
        // Existing aggregate progress remains intact during the transition to verified lesson records.
        var measuredProgress = total == 0 ? 0 : 100.0 * completed / total;
        enrollment.ProgressPercentage = Math.Max(enrollment.ProgressPercentage, measuredProgress);
        if (measuredProgress == 100)
        {
            enrollment.Status = "Completed";
            enrollment.CompletionDate ??= DateTime.UtcNow;
        }

        await _db.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);
        return Ok(new { message = "Lesson marked complete.", progress = enrollment.ProgressPercentage });
    }

    [HttpPatch("lessons/{lessonId:int}")]
    public Task<IActionResult> UpdateLessonProgress(
        int lessonId, [FromBody] UpdateProgressRequest request, CancellationToken cancellationToken) =>
        request.CompletionPercentage == 100
            ? CompleteLesson(lessonId, cancellationToken)
            : Task.FromResult<IActionResult>(BadRequest(new { message = "Only explicit lesson completion is supported." }));

    private async Task<ILookup<int, DateTime?>> ReadCompletions(int userId)
    {
        var rows = await _db.LessonCompletions.AsNoTracking()
            .Where(completion => completion.Enrollment.UserId == userId && completion.Lesson.IsPublished)
            .Select(completion => new { completion.EnrollmentId, completion.CompletedAt })
            .ToListAsync();
        return rows.ToLookup(row => row.EnrollmentId, row => (DateTime?)row.CompletedAt);
    }

    private IQueryable<Enrollment> EnrollmentForLesson(int lessonId) =>
        _db.Enrollments.Where(enrollment => enrollment.UserId == CurrentUserId &&
            enrollment.Course.IsPublished &&
            enrollment.Course.Lessons.Any(lesson => lesson.Id == lessonId && lesson.IsPublished));
 
    [HttpGet("quizzes")]
    public async Task<IActionResult> GetQuizHistory()
    {
        var userId = CurrentUserId;

        var attempts = await _db.QuizAttempts
            .Include(a => a.Quiz)
            .Where(a => a.UserId == userId)
            .OrderByDescending(a => a.AttemptDate)
            .ToListAsync();

        var result = attempts.Select(a => new
        {
            id               = a.Id,
            quizId           = a.QuizId,
            quizTitle        = a.Quiz.Title,
            score            = a.Score,
            isPassed         = a.IsPassed,
            attemptDate      = a.AttemptDate,
            timeSpentSeconds = a.TimeSpentSeconds,
            passingScore     = a.Quiz.PassingScore,
        });

        return Ok(result);
    }

    // ── GET /api/progress/quizzes/summary ────────────────────────────────────
    // Aggregate quiz stats for the student
    [HttpGet("quizzes/summary")]
    public async Task<IActionResult> GetQuizSummary()
    {
        var userId = CurrentUserId;

        var attempts = await _db.QuizAttempts
            .Where(a => a.UserId == userId)
            .ToListAsync();

        if (!attempts.Any())
            return Ok(new { totalAttempts = 0, avgScore = 0.0, passRate = 0.0, bestScore = 0.0 });

        return Ok(new
        {
            totalAttempts = attempts.Count,
            avgScore      = Math.Round(attempts.Average(a => a.Score), 1),
            passRate      = Math.Round(attempts.Count(a => a.IsPassed) * 100.0 / attempts.Count, 1),
            bestScore     = attempts.Max(a => a.Score),
        });
    }
}

public record UpdateProgressRequest(double CompletionPercentage);