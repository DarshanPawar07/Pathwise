using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SKILLabUs.Application.Common.Interfaces;
using SKILLabUs.Domain.Entities;
using System.Security.Claims;

namespace SKILLabUs.API.Controllers;

[Authorize(Roles = "Instructor")]
[ApiController]
[Route("api/instructor")]
public class InstructorQuizzesController : ControllerBase
{
    private readonly IAppDbContext _db;
    public InstructorQuizzesController(IAppDbContext db) => _db = db;

    private int InstructorId =>
        int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    private async Task<Course?> GetOwnedCourse(int courseId) =>
        await _db.Courses.FirstOrDefaultAsync(c => c.Id == courseId && c.InstructorId == InstructorId);

    private async Task<Quiz?> GetOwnedQuiz(int quizId) =>
        await _db.Quizzes
            .Include(q => q.Questions).ThenInclude(q => q.Answers)
            .Include(q => q.Attempts)
            .FirstOrDefaultAsync(q => q.Id == quizId && q.Course.InstructorId == InstructorId);

    // GET /api/instructor/courses/{courseId}/quizzes
    [HttpGet("courses/{courseId:int}/quizzes")]
    public async Task<IActionResult> GetQuizzes(int courseId)
    {
        var course = await GetOwnedCourse(courseId);
        if (course is null) return NotFound();

        var quizzes = await _db.Quizzes
            .Include(q => q.Questions).ThenInclude(q => q.Answers)
            .Include(q => q.Attempts)
            .Where(q => q.CourseId == courseId)
            .ToListAsync();

        return Ok(quizzes.Select(q => new InstructorQuizDto(q)));
    }

    // GET /api/instructor/quizzes/{quizId}
    [HttpGet("quizzes/{quizId:int}")]
    public async Task<IActionResult> GetById(int quizId)
    {
        var quiz = await GetOwnedQuiz(quizId);
        if (quiz is null) return NotFound();
        return Ok(new InstructorQuizDto(quiz));
    }

    // POST /api/instructor/courses/{courseId}/quizzes
    [HttpPost("courses/{courseId:int}/quizzes")]
    public async Task<IActionResult> Create(int courseId, [FromBody] SaveQuizRequest req)
    {
        var course = await GetOwnedCourse(courseId);
        if (course is null) return NotFound();

        var quiz = new Quiz
        {
            CourseId         = courseId,
            Title            = req.Title,
            Topic            = req.Topic?.Trim(),
            Description      = req.Description,
            PassingScore     = req.PassingScore,
            TimeLimitMinutes = req.TimeLimitMinutes,
            AttemptLimit     = req.AttemptLimit,
            IsPublished      = false,
            CreatedAt        = DateTime.UtcNow,
        };

        _db.Quizzes.Add(quiz);
        await _db.SaveChangesAsync();

        var created = await GetOwnedQuiz(quiz.Id);
        return CreatedAtAction(nameof(GetById), new { quizId = quiz.Id }, new InstructorQuizDto(created!));
    }

    // PUT /api/instructor/quizzes/{quizId}
    [HttpPut("quizzes/{quizId:int}")]
    public async Task<IActionResult> Update(int quizId, [FromBody] SaveQuizRequest req)
    {
        var quiz = await GetOwnedQuiz(quizId);
        if (quiz is null) return NotFound();

        quiz.Title            = req.Title;
        quiz.Topic            = req.Topic?.Trim();
        quiz.Description      = req.Description;
        quiz.PassingScore     = req.PassingScore;
        quiz.TimeLimitMinutes = req.TimeLimitMinutes;
        quiz.AttemptLimit     = req.AttemptLimit;

        await _db.SaveChangesAsync();
        return Ok(new InstructorQuizDto(quiz));
    }

    // DELETE /api/instructor/quizzes/{quizId}
    [HttpDelete("quizzes/{quizId:int}")]
    public async Task<IActionResult> Delete(int quizId)
    {
        var quiz = await GetOwnedQuiz(quizId);
        if (quiz is null) return NotFound();

        _db.Quizzes.Remove(quiz);
        await _db.SaveChangesAsync();
        return NoContent();
    }

    // PATCH /api/instructor/quizzes/{quizId}/publish
    [HttpPatch("quizzes/{quizId:int}/publish")]
    public async Task<IActionResult> Publish(int quizId)
    {
        var quiz = await GetOwnedQuiz(quizId);
        if (quiz is null) return NotFound();
        quiz.IsPublished = true;
        await _db.SaveChangesAsync();
        return NoContent();
    }

    // PATCH /api/instructor/quizzes/{quizId}/unpublish
    [HttpPatch("quizzes/{quizId:int}/unpublish")]
    public async Task<IActionResult> Unpublish(int quizId)
    {
        var quiz = await GetOwnedQuiz(quizId);
        if (quiz is null) return NotFound();
        quiz.IsPublished = false;
        await _db.SaveChangesAsync();
        return NoContent();
    }

    // POST /api/instructor/quizzes/{quizId}/questions
    [HttpPost("quizzes/{quizId:int}/questions")]
    public async Task<IActionResult> AddQuestion(int quizId, [FromBody] SaveQuestionRequest req)
    {
        var quiz = await GetOwnedQuiz(quizId);
        if (quiz is null) return NotFound();

        var question = new QuizQuestion
        {
            QuizId       = quizId,
            QuestionText = req.QuestionText,
            QuestionType = req.QuestionType,
            OrderIndex   = req.OrderIndex,
            Points       = req.Points,
            Answers      = req.Answers.Select(a => new QuizAnswer
            {
                AnswerText = a.AnswerText,
                IsCorrect  = a.IsCorrect,
            }).ToList(),
        };

        _db.QuizQuestions.Add(question);
        await _db.SaveChangesAsync();

        return Ok(new InstructorQuestionDto(question));
    }

    // PUT /api/instructor/quizzes/{quizId}/questions/{questionId}
    [HttpPut("quizzes/{quizId:int}/questions/{questionId:int}")]
    public async Task<IActionResult> UpdateQuestion(int quizId, int questionId, [FromBody] SaveQuestionRequest req)
    {
        var quiz = await GetOwnedQuiz(quizId);
        if (quiz is null) return NotFound();

        var question = quiz.Questions.FirstOrDefault(q => q.Id == questionId);
        if (question is null) return NotFound();

        question.QuestionText = req.QuestionText;
        question.QuestionType = req.QuestionType;
        question.OrderIndex   = req.OrderIndex;
        question.Points       = req.Points;

        // Replace answers
        var existing = await _db.QuizAnswers.Where(a => a.QuestionId == questionId).ToListAsync();
        _db.QuizAnswers.RemoveRange(existing);
        question.Answers = req.Answers.Select(a => new QuizAnswer
        {
            AnswerText = a.AnswerText,
            IsCorrect  = a.IsCorrect,
        }).ToList();

        await _db.SaveChangesAsync();
        return Ok(new InstructorQuestionDto(question));
    }

    // DELETE /api/instructor/quizzes/{quizId}/questions/{questionId}
    [HttpDelete("quizzes/{quizId:int}/questions/{questionId:int}")]
    public async Task<IActionResult> DeleteQuestion(int quizId, int questionId)
    {
        var quiz = await GetOwnedQuiz(quizId);
        if (quiz is null) return NotFound();

        var question = quiz.Questions.FirstOrDefault(q => q.Id == questionId);
        if (question is null) return NotFound();

        _db.QuizQuestions.Remove(question);
        await _db.SaveChangesAsync();
        return NoContent();
    }
}

public record SaveQuizRequest(
    int CourseId, string Title, string? Description,
    int PassingScore, int? TimeLimitMinutes, int? AttemptLimit, [System.ComponentModel.DataAnnotations.StringLength(80)] string? Topic = null);

public record SaveQuestionRequest(
    string QuestionText, string QuestionType, int OrderIndex,
    int Points, List<SaveAnswerRequest> Answers);

public record SaveAnswerRequest(string AnswerText, bool IsCorrect);

public record InstructorAnswerDto(int Id, string AnswerText, bool IsCorrect)
{
    public InstructorAnswerDto(QuizAnswer a) : this(a.Id, a.AnswerText, a.IsCorrect) { }
}

public record InstructorQuestionDto(int Id, int QuizId, string QuestionText, string QuestionType, int OrderIndex, int Points, List<InstructorAnswerDto> Answers)
{
    public InstructorQuestionDto(QuizQuestion q) : this(
        q.Id, q.QuizId, q.QuestionText, q.QuestionType, q.OrderIndex, q.Points,
        q.Answers.Select(a => new InstructorAnswerDto(a)).ToList()) { }
}

public record InstructorQuizDto(int Id, int CourseId, string Title, string? Description, int PassingScore, int? TimeLimitMinutes, int? AttemptLimit, bool IsPublished, int TotalAttempts, double? AvgScore, List<InstructorQuestionDto> Questions, string? Topic)
{
    public InstructorQuizDto(Quiz q) : this(
        q.Id, q.CourseId, q.Title, q.Description, q.PassingScore,
        q.TimeLimitMinutes, q.AttemptLimit, q.IsPublished,
        q.Attempts.Count,
        q.Attempts.Any() ? Math.Round(q.Attempts.Average(a => a.Score), 1) : null,
        q.Questions.OrderBy(qq => qq.OrderIndex).Select(qq => new InstructorQuestionDto(qq)).ToList(), q.Topic) { }
}
