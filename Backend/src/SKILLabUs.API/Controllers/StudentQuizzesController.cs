using System.Security.Claims;
using System.Text.Json;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SKILLabUs.Domain.Entities;
using SKILLabUs.Persistence;

namespace SKILLabUs.API.Controllers;

[ApiController]
[Authorize(Roles = "Student")]
[Route("api")]
public class StudentQuizzesController(AppDbContext db) : ControllerBase
{
    private int LearnerId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [HttpGet("courses/{courseId:int}/quizzes")]
    public async Task<IActionResult> List(int courseId, CancellationToken ct)
    {
        if (!await db.Enrollments.AnyAsync(e => e.UserId == LearnerId &&
            e.CourseId == courseId && e.Course.IsPublished, ct))
            return NotFound();

        return Ok(await Available().Where(q => q.CourseId == courseId).OrderBy(q => q.Id)
            .Select(q => new { q.Id, q.Title, q.Description, q.TimeLimitMinutes, q.AttemptLimit })
            .ToListAsync(ct));
    }

    [HttpGet("courses/{courseId:int}/quiz-insights")]
    public async Task<IActionResult> Insights(int courseId, CancellationToken ct)
    {
        if (!await db.Enrollments.AnyAsync(e => e.UserId == LearnerId &&
            e.CourseId == courseId && e.Course.IsPublished, ct))
            return NotFound();

        var evidence = await Available().Where(q => q.CourseId == courseId)
            .Select(q => new
            {
                quizId = q.Id,
                title = q.Title,
                latest = q.Attempts.Where(a => a.UserId == LearnerId)
                    .OrderByDescending(a => a.AttemptDate).ThenByDescending(a => a.Id)
                    .Select(a => new { a.Score, a.IsPassed, a.AttemptDate }).FirstOrDefault(),
            }).ToListAsync(ct);

        var review = evidence.Where(item => item.latest is { IsPassed: false })
            .OrderBy(item => item.latest!.Score).Select(item => new
            {
                item.quizId, item.title, score = item.latest!.Score, attemptDate = item.latest!.AttemptDate,
            }).ToArray();
        return Ok(new { submittedAssessments = evidence.Count(item => item.latest is not null), review });
    }

    [HttpPost("quizzes/{quizId:int}/start")]
    public async Task<IActionResult> Start(int quizId, CancellationToken ct)
    {
        await using var transaction = await db.Database.BeginTransactionAsync(ct);
        if (!await LockEnrollment(quizId, ct))
            return NotFound();

        var now = DateTime.UtcNow;
        var session = await Sessions(quizId).Where(s => s.ResultId == null &&
            (s.ExpiresAt == null || s.ExpiresAt > now)).OrderByDescending(s => s.StartedAt).FirstOrDefaultAsync(ct);
        if (session is null)
        {
            var quiz = await Available().Include(q => q.Questions).ThenInclude(q => q.Answers)
                .AsSingleQuery().SingleOrDefaultAsync(q => q.Id == quizId, ct);
            if (quiz is null)
                return NotFound();

            if (quiz.AttemptLimit is int limit)
            {
                var starts = await Sessions(quizId).CountAsync(ct);
                var legacy = await db.QuizAttempts.CountAsync(a => a.QuizId == quizId &&
                    a.UserId == LearnerId && !db.QuizSessions.Any(s => s.ResultId == a.Id), ct);
                if (starts + legacy >= limit)
                    return Conflict(new { message = "No attempts remain for this assessment." });
            }

            var questions = quiz.Questions.OrderBy(q => q.OrderIndex).ThenBy(q => q.Id)
                .Select(q => new Question(q.Id, q.QuestionText, q.QuestionType, q.Points,
                    q.Answers.OrderBy(a => a.Id).Select(a => new Option(a.Id, a.AnswerText, a.IsCorrect)).ToArray()))
                .ToArray();
            if (questions.Length == 0 || questions.Any(q => q.Points <= 0 || !q.Options.Any(o => o.Correct) ||
                (q.Type != "Identification" && q.Options.Count(o => o.Correct) != 1)))
                return Conflict(new { message = "This assessment is not ready for submissions." });

            session = new QuizSession
            {
                Id = Guid.NewGuid(), QuizId = quiz.Id, UserId = LearnerId, StartedAt = now,
                ExpiresAt = quiz.TimeLimitMinutes is int minutes ? now.AddMinutes(minutes) : null,
                PassingScore = quiz.PassingScore, Snapshot = JsonSerializer.Serialize(questions),
            };
            db.QuizSessions.Add(session);
            await db.SaveChangesAsync(ct);
        }

        await transaction.CommitAsync(ct);
        return Ok(new
        {
            session.Id, session.ExpiresAt,
            questions = Questions(session).Select(q => new {
                q.Id, q.Text, q.Type, q.Points,
                options = q.Type == "Identification" ? [] : q.Options.Select(o => new { o.Id, o.Text }).ToArray(),
            }),
        });
    }

    [HttpPost("quizzes/{quizId:int}/submit")]
    public async Task<IActionResult> Submit(int quizId, Submission submission, CancellationToken ct)
    {
        await using var transaction = await db.Database.BeginTransactionAsync(ct);
        if (!await LockEnrollment(quizId, ct))
            return NotFound();

        var session = await Sessions(quizId).Include(s => s.Result)
            .SingleOrDefaultAsync(s => s.Id == submission.SessionId, ct);
        if (session is null)
            return NotFound();
        if (session.Result is not null)
            return Ok(Result(session.Result));

        var now = DateTime.UtcNow;
        if (session.ExpiresAt <= now)
            return Conflict(new { message = "This attempt has expired." });

        var questions = Questions(session);
        var answers = submission.Answers;
        if (answers is null || answers.Length > questions.Length ||
            answers.Any(a => a is null || a.Text?.Length > 1000) ||
            answers.Select(a => a.QuestionId).Distinct().Count() != answers.Length)
            return BadRequest(new { message = "Invalid answers." });

        var questionsById = questions.ToDictionary(q => q.Id);
        foreach (var answer in answers)
        {
            if (!questionsById.TryGetValue(answer.QuestionId, out var question) ||
                (question.Type == "Identification" ? answer.OptionId != null :
                    answer.Text != null || (answer.OptionId != null && !question.Options.Any(o => o.Id == answer.OptionId))))
                return BadRequest(new { message = "An answer does not match this assessment." });
        }

        var byQuestion = answers.ToDictionary(a => a.QuestionId);
        var evidence = questions.Select(q =>
        {
            var answer = byQuestion.GetValueOrDefault(q.Id);
            var correct = answer is not null && q.Options.Any(o => o.Correct &&
                (q.Type == "Identification"
                    ? string.Equals(o.Text.Trim(), answer.Text?.Trim(), StringComparison.OrdinalIgnoreCase)
                    : o.Id == answer.OptionId));
            return new { questionId = q.Id, optionId = answer?.OptionId, text = answer?.Text, correct, earned = correct ? q.Points : 0 };
        }).ToArray();
        var score = 100.0 * evidence.Sum(e => (long)e.earned) / questions.Sum(q => (long)q.Points);
        var result = new QuizAttempt
        {
            QuizId = quizId, UserId = LearnerId, Score = score, IsPassed = score >= session.PassingScore,
            AttemptDate = now, TimeSpentSeconds = (int)Math.Clamp((now - session.StartedAt).TotalSeconds, 0, int.MaxValue),
        };

        session.Responses = JsonSerializer.Serialize(evidence);
        session.Result = result;
        await db.SaveChangesAsync(ct);
        await transaction.CommitAsync(ct);
        return Ok(Result(result));
    }

    [HttpGet("quizzes/{quizId:int}/attempts")]
    public async Task<IActionResult> History(int quizId, CancellationToken ct)
    {
        if (!await Available().AnyAsync(q => q.Id == quizId, ct))
            return NotFound();

        var attempts = await db.QuizAttempts.AsNoTracking().Where(a => a.QuizId == quizId && a.UserId == LearnerId)
            .OrderByDescending(a => a.AttemptDate).ThenByDescending(a => a.Id).Take(50).ToListAsync(ct);
        return Ok(attempts.Select(Result));
    }

    private IQueryable<Quiz> Available() => db.Quizzes.AsNoTracking()
        .Where(q => q.IsPublished && q.Course.IsPublished && q.Course.Enrollments.Any(e => e.UserId == LearnerId));

    private IQueryable<QuizSession> Sessions(int quizId) =>
        db.QuizSessions.Where(s => s.QuizId == quizId && s.UserId == LearnerId);

    private async Task<bool> LockEnrollment(int quizId, CancellationToken ct)
    {
        var courseId = await Available().Where(q => q.Id == quizId).Select(q => (int?)q.CourseId).SingleOrDefaultAsync(ct);
        if (courseId is null)
            return false;
        var learnerId = LearnerId;
        var enrollment = await db.Enrollments.FromSqlInterpolated(
            $"SELECT * FROM \"Enrollments\" WHERE \"UserId\" = {learnerId} AND \"CourseId\" = {courseId.Value} FOR UPDATE").SingleOrDefaultAsync(ct);
        return enrollment is not null && await Available().AnyAsync(q => q.Id == quizId, ct);
    }

    private static Question[] Questions(QuizSession session) => JsonSerializer.Deserialize<Question[]>(session.Snapshot)!;

    private static object Result(QuizAttempt a) => new { a.Id, a.QuizId, a.Score, a.IsPassed, a.AttemptDate, a.TimeSpentSeconds };

    private sealed record Question(int Id, string Text, string Type, int Points, Option[] Options);
    private sealed record Option(int Id, string Text, bool Correct);
}

public record SubmittedAnswer(int QuestionId, int? OptionId, string? Text);
public record Submission(Guid SessionId, SubmittedAnswer[] Answers);
