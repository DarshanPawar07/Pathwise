using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Npgsql;
using SKILLabUs.Application.Common.Interfaces;
using SKILLabUs.Domain.Entities;
using System.Security.Claims;

namespace SKILLabUs.API.Controllers;

[ApiController]
[Route("api/courses")]
public class CoursesController : ControllerBase
{
    private readonly IAppDbContext _db;
    public CoursesController(IAppDbContext db) => _db = db;

    private int? UserId =>
        User.Identity?.IsAuthenticated == true
            ? int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!)
            : null;

    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery] bool? isPublished = null,
        [FromQuery] string? search = null,
        [FromQuery] string? category = null,
        [FromQuery] int pageNumber = 1,
        [FromQuery] int pageSize = 20)
    {
        if (pageNumber < 1 || pageNumber > 100_000 || pageSize is < 1 or > 100)
            return BadRequest(new { message = "Invalid pagination." });

        var query = _db.Courses
            .Where(c => c.IsPublished)
            .Include(c => c.Lessons.Where(l => l.IsPublished))
            .Include(c => c.Enrollments)
            .Include(c => c.Instructor)
            .AsQueryable();

        if (isPublished.HasValue)
            query = query.Where(c => c.IsPublished == isPublished.Value);
        if (!string.IsNullOrWhiteSpace(search))
            query = query.Where(c => c.CourseTitle.Contains(search));
        if (!string.IsNullOrWhiteSpace(category))
            query = query.Where(c => c.Category == category);

        var total = await query.CountAsync();
        var items = await query
            .OrderByDescending(c => c.CreatedAt)
            .Skip((pageNumber - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        return Ok(new {
            items = items.Select(c => new CourseDto(c)).ToList(),
            totalCount = total, page = pageNumber, pageSize,
            totalPages = (int)Math.Ceiling(total / (double)pageSize),
            hasNext = pageNumber * pageSize < total,
            hasPrev = pageNumber > 1,
        });
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var c = await _db.Courses
            .Include(x => x.Lessons.Where(l => l.IsPublished).OrderBy(l => l.LessonOrder))
                .ThenInclude(l => l.Materials)
            .Include(x => x.Enrollments)
            .Include(x => x.Instructor)
            .FirstOrDefaultAsync(x => x.Id == id && x.IsPublished);

        if (c is null) return NotFound();
        var canViewMaterials = UserId is int userId &&
            (c.InstructorId == userId || User.IsInRole("Admin") ||
             c.Enrollments.Any(e => e.UserId == userId));
        return Ok(new CourseDetailDto(c, canViewMaterials));
    }

    [Authorize]
    [HttpGet("enrolled")]
    public async Task<IActionResult> GetEnrolled()
    {
        var userId = UserId;
        if (userId is null) return Unauthorized();

        var enrolled = await _db.Enrollments
            .Include(e => e.Course).ThenInclude(c => c.Lessons)
            .Include(e => e.Course).ThenInclude(c => c.Enrollments)
            .Include(e => e.Course).ThenInclude(c => c.Instructor)
            .Where(e => e.UserId == userId)
            .Select(e => e.Course)
            .ToListAsync();

        return Ok(enrolled.Select(c => new CourseDto(c)));
    }

    [Authorize(Roles = "Student")]
    [HttpPost("{id:int}/enroll")]
    public async Task<IActionResult> Enroll(int id)
    {
        var userId = UserId;
        if (userId is null) return Unauthorized();

        var course = await _db.Courses.FindAsync(id);
        if (course is null || !course.IsPublished) return NotFound();

        var already = await _db.Enrollments.AnyAsync(e => e.CourseId == id && e.UserId == userId);
        if (already) return Conflict(new { message = "Already enrolled." });
        if (course.Price > 0) return StatusCode(402, new { message = "Purchase this course to enroll." });

        var previous = await _db.Enrollments.IgnoreQueryFilters().SingleOrDefaultAsync(e => e.CourseId == id && e.UserId == userId);
        if (previous is not null)
        {
            previous.Status = "Active";
            await _db.SaveChangesAsync();
            return Ok(new { message = "Enrolled successfully." });
        }

        _db.Enrollments.Add(new Enrollment { CourseId = id, UserId = userId.Value, EnrollmentDate = DateTime.UtcNow });
        try
        {
            await _db.SaveChangesAsync();
        }
        catch (DbUpdateException exception) when (
            exception.InnerException is PostgresException { SqlState: PostgresErrorCodes.UniqueViolation })
        {
            return Conflict(new { message = "Already enrolled." });
        }
        return Ok(new { message = "Enrolled successfully." });
    }

    [Authorize(Roles = "Student")]
    [HttpDelete("{id:int}/enroll")]
    public async Task<IActionResult> Unenroll(int id)
    {
        var userId = UserId;
        if (userId is null) return Unauthorized();

        var enrollment = await _db.Enrollments.FirstOrDefaultAsync(e => e.CourseId == id && e.UserId == userId);
        if (enrollment is null) return NotFound();

        var course = await _db.Courses.FindAsync(id);
        if (course?.Price > 0)
            return Conflict(new { message = "Purchased course access is managed by billing." });
        _db.Enrollments.Remove(enrollment);
        await _db.SaveChangesAsync();
        return NoContent();
    }
}

public record LessonMaterialPublicDto(int Id, string MaterialType, string MaterialUrl, string OriginalFileName);

public record LessonPublicDto(int Id, string Title, string? Description, int LessonOrder, int? Duration, bool IsPublished, List<LessonMaterialPublicDto> Materials)
{
    public LessonPublicDto(Lesson l, bool canViewMaterials) : this(
        l.Id, l.Title, l.Description, l.LessonOrder, l.Duration, l.IsPublished,
        canViewMaterials
            ? l.Materials.Select(m => new LessonMaterialPublicDto(m.Id, m.MaterialType, $"/api/lessons/materials/{m.Id}", m.OriginalFileName)).ToList()
            : []) { }
}

public record CourseDetailDto(int Id, string CourseTitle, string? Description, string Category, string DifficultyLevel, bool IsPublished, string? InstructorName, int InstructorId, int TotalLessons, int TotalStudents, string? ThumbnailUrl, decimal? Price, string? EstimatedDuration, DateTime CreatedAt, List<LessonPublicDto> Lessons)
{
    public CourseDetailDto(Course c, bool canViewMaterials) : this(
        c.Id, c.CourseTitle, c.Description, c.Category, c.DifficultyLevel, c.IsPublished,
        c.Instructor?.FullName ?? c.Instructor?.Email,
        c.InstructorId,
        c.Lessons.Count, c.Enrollments.Count,
        c.ThumbnailUrl, c.Price, c.EstimatedDuration, c.CreatedAt,
        c.Lessons.Select(l => new LessonPublicDto(l, canViewMaterials)).ToList()) { }
}
