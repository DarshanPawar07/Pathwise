using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SKILLabUs.Persistence;

namespace SKILLabUs.API.Controllers;

[ApiController]
[Authorize(Roles = "Student")]
[Route("api/learning-insights")]
public sealed class LearningInsightsController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> Get(CancellationToken ct)
    {
        var student = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var attempts = db.QuizAttempts.AsNoTracking().Where(a => a.UserId == student &&
            a.Quiz.IsPublished && a.Quiz.Course.IsPublished &&
            a.Quiz.Course.Enrollments.Any(e => e.UserId == student && e.Status == "Active"));
        var latest = await attempts.Where(a => !attempts.Any(b => b.QuizId == a.QuizId &&
                (b.AttemptDate > a.AttemptDate || (b.AttemptDate == a.AttemptDate && b.Id > a.Id))))
            .Select(a => new
            {
                a.QuizId, a.Quiz.CourseId, course = a.Quiz.Course.CourseTitle,
                a.Quiz.Topic, a.Quiz.Title, a.Score, a.IsPassed
            }).ToListAsync(ct);

        var courseIds = latest.Select(result => result.CourseId).Distinct().ToArray();
        var nextLessons = await db.Enrollments.AsNoTracking()
            .Where(enrollment => enrollment.UserId == student && enrollment.Status == "Active" &&
                courseIds.Contains(enrollment.CourseId))
            .Select(enrollment => new
            {
                enrollment.CourseId,
                Title = db.Lessons.Where(lesson => lesson.CourseId == enrollment.CourseId && lesson.IsPublished &&
                    !db.LessonCompletions.Any(completion => completion.EnrollmentId == enrollment.Id &&
                        completion.LessonId == lesson.Id))
                    .OrderBy(lesson => lesson.LessonOrder).ThenBy(lesson => lesson.Id)
                    .Select(lesson => lesson.Title).FirstOrDefault()
            }).ToDictionaryAsync(lesson => lesson.CourseId, lesson => lesson.Title, ct);

        var topics = latest.GroupBy(a => new { a.CourseId, topic = string.IsNullOrWhiteSpace(a.Topic)
                ? "quiz:" + a.QuizId : "topic:" + a.Topic.Trim().ToUpperInvariant() })
            .Select(group =>
            {
                var weakest = group.OrderBy(a => a.IsPassed).ThenBy(a => a.Score).ThenBy(a => a.QuizId).First();
                return new
                {
                    key = group.Key.topic, weakest.CourseId, weakest.course, topic = string.IsNullOrWhiteSpace(weakest.Topic) ? weakest.Title : weakest.Topic,
                    mastery = Math.Round(group.Average(a => a.Score), 1), assessmentCount = group.Count(),
                    nextAction = !weakest.IsPassed ? "review" : "continue", assessment = weakest.Title, nextLesson = nextLessons.GetValueOrDefault(weakest.CourseId)
                };
            })
            .OrderBy(topic => topic.mastery).ThenBy(topic => topic.course).ThenBy(topic => topic.topic)
            .ToArray();
        return Ok(topics);
    }
}
