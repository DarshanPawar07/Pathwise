using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Npgsql;
using SKILLabUs.Domain.Entities;
using SKILLabUs.Persistence;

namespace SKILLabUs.API.Controllers;

[ApiController]
[Authorize(Roles = "Instructor")]
[Route("api/instructor/courses/{courseId:int}/batches")]
public class CourseBatchesController(AppDbContext db) : ControllerBase
{
    private int InstructorId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [HttpGet]
    public async Task<IActionResult> List(int courseId, CancellationToken ct)
    {
        if (!await OwnsCourse(courseId, ct)) return NotFound();

        var results = await Batches(courseId).OrderBy(batch => batch.Name).ThenBy(batch => batch.Id)
            .Select(batch => new
            {
                batch.Id, batch.Name,
                memberCount = batch.Members.Count,
                completedCount = batch.Members.Count(member => member.Enrollment.Status == "Completed"),
                averageProgress = batch.Members.Average(member => (double?)member.Enrollment.ProgressPercentage),
                averageQuizScore = db.QuizAttempts.Where(attempt => attempt.Quiz.CourseId == courseId &&
                    batch.Members.Any(member => member.Enrollment.UserId == attempt.UserId) &&
                    !db.QuizAttempts.Any(later => later.QuizId == attempt.QuizId && later.UserId == attempt.UserId &&
                        (later.AttemptDate > attempt.AttemptDate ||
                        (later.AttemptDate == attempt.AttemptDate && later.Id > attempt.Id))))
                    .Average(attempt => (double?)attempt.Score),
                memberUserIds = batch.Members.Select(member => member.Enrollment.UserId).OrderBy(id => id).ToList(),
            }).ToListAsync(ct);
        return Ok(results);
    }

    [HttpPost]
    public async Task<IActionResult> Create(int courseId, SaveBatch request, CancellationToken ct)
    {
        if (!await OwnsCourse(courseId, ct)) return NotFound();
        var name = request.Name.Trim();
        if (name.Length is < 1 or > 80) return BadRequest(new { message = "Use a batch name between 1 and 80 characters." });

        var batch = new CourseBatch { CourseId = courseId, Name = name, NameKey = name.ToUpperInvariant() };
        db.CourseBatches.Add(batch);
        try { await db.SaveChangesAsync(ct); }
        catch (DbUpdateException error) when (error.InnerException is PostgresException { SqlState: PostgresErrorCodes.UniqueViolation })
        {
            return Conflict(new { message = "A batch with this name already exists in this course." });
        }

        return StatusCode(201, new { batch.Id, batch.Name });
    }

    [HttpPut("{batchId:int}/members/{userId:int}")]
    public async Task<IActionResult> AddMember(int courseId, int batchId, int userId, CancellationToken ct)
    {
        if (!await Batches(courseId).AnyAsync(batch => batch.Id == batchId, ct)) return NotFound();
        var enrollmentId = await db.Enrollments.Where(enrollment => enrollment.CourseId == courseId &&
            enrollment.UserId == userId).Select(enrollment => (int?)enrollment.Id).SingleOrDefaultAsync(ct);
        if (enrollmentId is null) return NotFound();

        db.CourseBatchMembers.Add(new CourseBatchMember { BatchId = batchId, EnrollmentId = enrollmentId.Value });
        try { await db.SaveChangesAsync(ct); }
        catch (DbUpdateException error) when (error.InnerException is PostgresException { SqlState: PostgresErrorCodes.UniqueViolation })
        {
            return NoContent();
        }
        catch (DbUpdateException error) when (error.InnerException is PostgresException { SqlState: PostgresErrorCodes.ForeignKeyViolation })
        {
            return NotFound();
        }

        return NoContent();
    }

    [HttpDelete("{batchId:int}/members/{userId:int}")]
    public async Task<IActionResult> RemoveMember(int courseId, int batchId, int userId, CancellationToken ct)
    {
        if (!await Batches(courseId).AnyAsync(batch => batch.Id == batchId, ct)) return NotFound();
        await db.CourseBatchMembers.Where(member => member.BatchId == batchId &&
            member.Enrollment.CourseId == courseId && member.Enrollment.UserId == userId).ExecuteDeleteAsync(ct);
        return NoContent();
    }

    private IQueryable<CourseBatch> Batches(int courseId) => db.CourseBatches.AsNoTracking()
        .Where(batch => batch.CourseId == courseId && batch.Course.InstructorId == InstructorId);

    private Task<bool> OwnsCourse(int courseId, CancellationToken ct) =>
        db.Courses.AnyAsync(course => course.Id == courseId && course.InstructorId == InstructorId, ct);
}

public record SaveBatch(string Name);
