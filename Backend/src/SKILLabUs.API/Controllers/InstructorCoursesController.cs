using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SKILLabUs.Application.Common.Interfaces;
using SKILLabUs.Domain.Entities;
using System.Security.Claims;

namespace SKILLabUs.API.Controllers;

[Authorize(Roles = "Instructor")]
[ApiController]
[Route("api/instructor/courses")]
public class InstructorCoursesController : ControllerBase
{
    private readonly IAppDbContext _db;

    public InstructorCoursesController(IAppDbContext db) => _db = db;

    private int InstructorId =>
        int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [HttpGet]
    public async Task<IActionResult> GetMyCourses(
        [FromQuery] int pageNumber = 1,
        [FromQuery] int pageSize = 20,
        [FromQuery] string? search = null)
    {
        if (pageNumber < 1 || pageNumber > 100_000 || pageSize is < 1 or > 100)
            return BadRequest(new { message = "Invalid pagination." });

        var query = _db.Courses
            .Include(c => c.Lessons)
            .Include(c => c.Enrollments)
            .Include(c => c.Instructor)
            .Where(c => c.InstructorId == InstructorId);

        if (!string.IsNullOrWhiteSpace(search))
            query = query.Where(c => c.CourseTitle.Contains(search));

        var total = await query.CountAsync();
        var items = await query
            .OrderByDescending(c => c.CreatedAt)
            .Skip((pageNumber - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        return Ok(new PagedResult<CourseDto>
        {
            Items = items.Select(c => new CourseDto(c)).ToList(),
            TotalCount = total,
            Page = pageNumber,
            PageSize = pageSize,
            TotalPages = (int)Math.Ceiling(total / (double)pageSize),
            HasNext = pageNumber * pageSize < total,
            HasPrev = pageNumber > 1,
        });
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var c = await _db.Courses
            .Include(x => x.Lessons)
            .Include(x => x.Enrollments)
            .Include(x => x.Instructor)
            .FirstOrDefaultAsync(x => x.Id == id);

        if (c is null || c.InstructorId != InstructorId) return NotFound();

        return Ok(new CourseDto(c));
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] SaveCourseRequest req)
    {
        var course = new Course
        {
            CourseTitle       = req.CourseTitle,
            Description       = req.Description,
            Category          = req.Category,
            DifficultyLevel   = req.DifficultyLevel,
            Price             = req.Price,
            ThumbnailUrl      = req.ThumbnailUrl,
            EstimatedDuration = req.EstimatedDuration,
            InstructorId      = InstructorId,
            IsPublished       = false,
            CreatedAt         = DateTime.UtcNow,
            UpdatedAt         = DateTime.UtcNow,
        };
        _db.Courses.Add(course);
        await _db.SaveChangesAsync();
        return CreatedAtAction(nameof(GetById), new { id = course.Id }, new CourseDto(course));
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, [FromBody] SaveCourseRequest req)
    {
        var course = await _db.Courses.FindAsync(id);
        if (course is null || course.InstructorId != InstructorId) return NotFound();

        course.CourseTitle       = req.CourseTitle;
        course.Description       = req.Description;
        course.Category          = req.Category;
        course.DifficultyLevel   = req.DifficultyLevel;
        course.Price             = req.Price;
        course.ThumbnailUrl      = req.ThumbnailUrl;
        course.EstimatedDuration = req.EstimatedDuration;
        course.UpdatedAt         = DateTime.UtcNow;

        await _db.SaveChangesAsync();
        return Ok(new CourseDto(course));
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var course = await _db.Courses.FindAsync(id);
        if (course is null || course.InstructorId != InstructorId) return NotFound();

        _db.Courses.Remove(course);
        await _db.SaveChangesAsync();
        return NoContent();
    }

    [HttpPatch("{id:int}/publish")]
    public Task<IActionResult> Publish(int id) => SetPublication(id, true);

    [HttpPatch("{id:int}/unpublish")]
    public Task<IActionResult> Unpublish(int id) => SetPublication(id, false);

    private async Task<IActionResult> SetPublication(int id, bool published)
    {
        var course = await _db.Courses.FindAsync(id);
        if (course is null || course.InstructorId != InstructorId) return NotFound();

        course.IsPublished = published;
        course.UpdatedAt   = DateTime.UtcNow;
        await _db.SaveChangesAsync();
        return NoContent();
    }
}

public record SaveCourseRequest(
    string CourseTitle,
    string? Description,
    string Category,
    string DifficultyLevel,
    decimal? Price,
    string? ThumbnailUrl,
    string? EstimatedDuration);
