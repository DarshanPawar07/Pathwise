using System.ComponentModel.DataAnnotations;
using System.Security.Claims;
using System.Text.Json;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using SKILLabUs.API.Learning;
using SKILLabUs.Domain.Entities;
using SKILLabUs.Persistence;

namespace SKILLabUs.API.Controllers;

[ApiController]
[Authorize(Roles = "Student")]
[Route("api/practice")]
public sealed class PracticeController(AppDbContext db, PracticeJudge judge) : ControllerBase
{
    private int StudentId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
    private static readonly Dictionary<string, int> Languages = new() { ["python"] = 71, ["javascript"] = 63 };
    private static readonly CodingProblem[] Problems =
    [
        new("sum-two", "Sum two integers", "Math", "Read two space-separated integers and print their sum.",
            new("2 5", "7"), [new("-9 4", "-5"), new("0 0", "0")]),
        new("count-vowels", "Count vowels", "Strings", "Read one line and print the number of English vowels (a, e, i, o, u), ignoring case.",
            new("Pathwise", "3"), [new("rhythm", "0"), new("AEiou", "5")])
    ];

    [HttpGet]
    public IActionResult Catalog() => Ok(new
    {
        executionAvailable = judge.IsConfigured,
        languages = Languages.Keys,
        problems = Problems.Select(p => new { p.Id, p.Title, p.Topic, p.Description, p.Example })
    });

    [HttpGet("submissions")]
    public async Task<IActionResult> History(CancellationToken ct) => Ok(await db.PracticeSubmissions.AsNoTracking()
        .Where(row => row.UserId == StudentId).OrderByDescending(row => row.CreatedAt).Take(30)
        .Select(row => new { row.Id, row.ProblemId, row.Language, row.Status, row.CreatedAt, row.PassedCount, row.CaseCount })
        .ToListAsync(ct));

    [HttpPost("submissions")]
    [EnableRateLimiting("practice-submit")]
    [RequestSizeLimit(65536)]
    public async Task<IActionResult> Submit(PracticeInput input, CancellationToken ct)
    {
        var problem = Problems.SingleOrDefault(p => p.Id == input.ProblemId);
        if (problem is null || !Languages.TryGetValue(input.Language, out var language)) return BadRequest();
        if (!judge.IsConfigured) return StatusCode(503, new { message = "The practice judge is not configured." });

        var cases = new[] { problem.Example }.Concat(problem.HiddenCases).ToArray();
        var row = new PracticeSubmission
        {
            Id = Guid.NewGuid(), UserId = StudentId, ProblemId = problem.Id, Language = input.Language,
            SourceCode = input.SourceCode, CaseCount = cases.Length, CreatedAt = DateTime.UtcNow
        };
        db.PracticeSubmissions.Add(row);
        await db.SaveChangesAsync(ct);
        using var deadline = new CancellationTokenSource(TimeSpan.FromSeconds(20));
        try
        {
            var tokens = new List<string>();
            foreach (var test in cases)
                tokens.Add(await judge.Queue(language, input.SourceCode, test.Input, test.Output, deadline.Token));
            row.JudgeTokens = JsonSerializer.Serialize(tokens);
            row.Status = "Queued";
        }
        catch (Exception error) when (JudgeFailed(error))
        {
            row.Status = "Judge unavailable";
        }
        await db.SaveChangesAsync(CancellationToken.None);
        return Accepted(Result(row));
    }

    [HttpGet("submissions/{id:guid}")]
    [EnableRateLimiting("practice-poll")]
    public async Task<IActionResult> Status(Guid id, CancellationToken ct)
    {
        var row = await db.PracticeSubmissions.SingleOrDefaultAsync(item => item.Id == id && item.UserId == StudentId, ct);
        if (row is null) return NotFound();
        if ((row.Status is "Queuing" or "Queued") && row.CreatedAt < DateTime.UtcNow.AddMinutes(-15))
        {
            row.Status = "Judge unavailable";
            await db.SaveChangesAsync(ct);
        }
        if (row.Status != "Queued" || row.JudgeTokens is null) return Ok(Result(row));
        if (!judge.IsConfigured) return StatusCode(503);
        try
        {
            var tokens = JsonSerializer.Deserialize<string[]>(row.JudgeTokens)!;
            var verdicts = await Task.WhenAll(tokens.Select(token => judge.Status(token, ct)));
            if (verdicts.Any(verdict => verdict is 1 or 2)) return Ok(Result(row));
            row.PassedCount = verdicts.Count(verdict => verdict == 3);
            row.Status = verdicts.All(verdict => verdict == 3) ? "Accepted"
                : verdicts.Contains(13) ? "Judge unavailable" : verdicts.Contains(6) ? "Compilation error"
                : verdicts.Contains(5) ? "Time limit exceeded" : verdicts.Contains(4) ? "Wrong answer" : "Runtime error";
            await db.SaveChangesAsync(ct);
            return Ok(Result(row));
        }
        catch (Exception error) when (!ct.IsCancellationRequested && JudgeFailed(error))
        {
            return StatusCode(503, new { message = "The judge could not return a result. Try refreshing." });
        }
    }

    private static bool JudgeFailed(Exception error) =>
        error is HttpRequestException or JsonException or OperationCanceledException or KeyNotFoundException;
    private static object Result(PracticeSubmission row) =>
        new { row.Id, row.ProblemId, row.Language, row.Status, row.CreatedAt, row.PassedCount, row.CaseCount, row.SourceCode };

    private sealed record CodingProblem(string Id, string Title, string Topic, string Description, Case Example, Case[] HiddenCases);
    private sealed record Case(string Input, string Output);
    public sealed record PracticeInput([Required, StringLength(40)] string ProblemId,
        [Required, StringLength(16)] string Language, [Required, StringLength(12000)] string SourceCode);
}
