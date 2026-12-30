using System.ComponentModel.DataAnnotations;
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SKILLabUs.Domain.Entities;
using SKILLabUs.Persistence;

namespace SKILLabUs.API.Controllers;

[ApiController]
[Authorize(Roles = "Student")]
[Route("api/courses/{courseId:int}/flashcards")]
public sealed class FlashcardsController(AppDbContext db) : ControllerBase
{
    private int StudentId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
    private static DateOnly Today => DateOnly.FromDateTime(DateTime.UtcNow);
    private Task<int?> EnrollmentId(int courseId, CancellationToken ct) =>
        db.Enrollments.Where(row => row.CourseId == courseId && row.UserId == StudentId &&
            row.Status == "Active" && row.Course.IsPublished).Select(row => (int?)row.Id).SingleOrDefaultAsync(ct);

    [HttpGet]
    public async Task<IActionResult> Get(int courseId, CancellationToken ct)
    {
        var enrollment = await EnrollmentId(courseId, ct);
        if (enrollment is null) return NotFound();
        return Ok(await db.Flashcards.Where(card => card.EnrollmentId == enrollment)
            .OrderBy(card => card.DueOn).ThenBy(card => card.Id).ToListAsync(ct));
    }

    [HttpPost]
    public async Task<IActionResult> Create(int courseId, CardInput input, CancellationToken ct)
    {
        await using var tx = await db.Database.BeginTransactionAsync(ct);
        var enrollment = await EnrollmentId(courseId, ct);
        if (enrollment is null) return NotFound();
        await db.Database.ExecuteSqlInterpolatedAsync($"SELECT pg_advisory_xact_lock(12833, {enrollment.Value})", ct);
        if (await db.Flashcards.CountAsync(row => row.EnrollmentId == enrollment, ct) >= 200)
            return Conflict(new { message = "This course already has 200 flashcards." });
        var card = new Flashcard { Id = Guid.NewGuid(), EnrollmentId = enrollment.Value,
            Front = input.Front.Trim(), Back = input.Back.Trim(), DueOn = Today };
        db.Flashcards.Add(card);
        await db.SaveChangesAsync(ct);
        await tx.CommitAsync(ct);
        return Ok(card);
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(int courseId, Guid id, CancellationToken ct)
    {
        var enrollment = await EnrollmentId(courseId, ct);
        if (enrollment is null) return NotFound();
        var removed = await db.Flashcards.Where(card => card.EnrollmentId == enrollment && card.Id == id)
            .ExecuteDeleteAsync(ct);
        return removed == 0 ? NotFound() : NoContent();
    }

    [HttpPost("{id:guid}/review")]
    public async Task<IActionResult> Review(int courseId, Guid id, CardReview review, CancellationToken ct)
    {
        var enrollment = await EnrollmentId(courseId, ct);
        if (enrollment is null) return NotFound();
        var cards = db.Flashcards.Where(card => card.EnrollmentId == enrollment && card.Id == id);
        var card = await cards.AsNoTracking().SingleOrDefaultAsync(ct);
        if (card is null) return NotFound();
        var today = Today;
        var interval = review.Recalled ? Math.Clamp(card.IntervalDays * 2, 3, 30) : 1;
        var updated = await cards.Where(item => item.DueOn <= today && item.Reviews == review.Reviews)
            .ExecuteUpdateAsync(row => row.SetProperty(item => item.IntervalDays, interval)
                .SetProperty(item => item.DueOn, today.AddDays(interval)).SetProperty(item => item.Reviews, item => item.Reviews + 1), ct);
        return updated == 0 ? Conflict(new { message = "Refresh this flashcard before reviewing it." }) : NoContent();
    }

    public sealed record CardInput([Required, StringLength(400)] string Front, [Required, StringLength(1600)] string Back);
    public sealed record CardReview(bool Recalled, [Range(0, int.MaxValue)] int Reviews);
}
