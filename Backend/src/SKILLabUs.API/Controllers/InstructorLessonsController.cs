using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SKILLabUs.API.Storage;
using SKILLabUs.Application.Common.Interfaces;
using SKILLabUs.Domain.Entities;
using System.Security.Claims;

namespace SKILLabUs.API.Controllers;

[Authorize(Roles = "Instructor")]
[ApiController]
[Route("api/instructor/courses/{courseId:int}/lessons")]
public class InstructorLessonsController : ControllerBase
{
    private readonly IAppDbContext _db;
    private readonly PostgresUploads _uploads;

    public InstructorLessonsController(IAppDbContext db, PostgresUploads uploads)
    {
        _db = db;
        _uploads = uploads;
    }

    private int InstructorId =>
        int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    private async Task<Course?> GetOwnedCourse(int courseId) =>
        await _db.Courses.FirstOrDefaultAsync(c => c.Id == courseId && c.InstructorId == InstructorId);

    [HttpGet]
    public async Task<IActionResult> GetLessons(int courseId)
    {
        var course = await GetOwnedCourse(courseId);
        if (course is null) return NotFound();

        var lessons = await _db.Lessons
            .Include(l => l.Materials)
            .Where(l => l.CourseId == courseId)
            .OrderBy(l => l.LessonOrder)
            .ToListAsync();

        return Ok(lessons.Select(l => new LessonDto(l)));
    }

    [HttpPost]
    public async Task<IActionResult> Create(int courseId, [FromBody] SaveLessonRequest req)
    {
        var course = await GetOwnedCourse(courseId);
        if (course is null) return NotFound();

        var lesson = new Lesson
        {
            CourseId    = courseId,
            Title       = req.Title,
            Description = req.Description,
            LessonOrder = req.LessonOrder,
            CreatedAt   = DateTime.UtcNow,
        };

        _db.Lessons.Add(lesson);
        await _db.SaveChangesAsync();

        var created = await _db.Lessons
            .Include(l => l.Materials)
            .FirstAsync(l => l.Id == lesson.Id);

        return CreatedAtAction(nameof(GetLessons), new { courseId }, new LessonDto(created));
    }

    [HttpPut("/api/instructor/lessons/{lessonId:int}")]
    public async Task<IActionResult> Update(int lessonId, [FromBody] SaveLessonRequest req)
    {
        var lesson = await _db.Lessons
            .Include(l => l.Materials)
            .FirstOrDefaultAsync(l => l.Id == lessonId);
        if (lesson is null) return NotFound();

        var course = await GetOwnedCourse(lesson.CourseId);
        if (course is null) return Forbid();

        lesson.Title       = req.Title;
        lesson.Description = req.Description;
        lesson.LessonOrder = req.LessonOrder;

        await _db.SaveChangesAsync();
        return Ok(new LessonDto(lesson));
    }

    [HttpDelete("/api/instructor/lessons/{lessonId:int}")]
    public async Task<IActionResult> Delete(int lessonId)
    {
        var lesson = await _db.Lessons.FindAsync(lessonId);
        if (lesson is null) return NotFound();

        var course = await GetOwnedCourse(lesson.CourseId);
        if (course is null) return Forbid();

        _db.Lessons.Remove(lesson);
        await _db.SaveChangesAsync();
        return NoContent();
    }

    [HttpPost("/api/instructor/courses/{courseId:int}/lessons/reorder")]
    public async Task<IActionResult> Reorder(int courseId, [FromBody] ReorderRequest req)
    {
        var course = await GetOwnedCourse(courseId);
        if (course is null) return NotFound();

        var lessons = await _db.Lessons
            .Where(l => l.CourseId == courseId)
            .ToListAsync();

        for (int i = 0; i < req.OrderedIds.Count; i++)
        {
            var lesson = lessons.FirstOrDefault(l => l.Id == req.OrderedIds[i]);
            if (lesson is not null) lesson.LessonOrder = i + 1;
        }

        await _db.SaveChangesAsync();
        return NoContent();
    }

    
    [HttpPatch("/api/instructor/lessons/{lessonId:int}/publish")]
    public async Task<IActionResult> PublishLesson(int lessonId)
    {
        var lesson = await _db.Lessons.FindAsync(lessonId);
        if (lesson is null) return NotFound();
        var course = await GetOwnedCourse(lesson.CourseId);
        if (course is null) return Forbid();
        lesson.IsPublished = true;
        await _db.SaveChangesAsync();
        return NoContent();
    }

    [HttpPatch("/api/instructor/lessons/{lessonId:int}/unpublish")]
    public async Task<IActionResult> UnpublishLesson(int lessonId)
    {
        var lesson = await _db.Lessons.FindAsync(lessonId);
        if (lesson is null) return NotFound();
        var course = await GetOwnedCourse(lesson.CourseId);
        if (course is null) return Forbid();
        lesson.IsPublished = false;
        await _db.SaveChangesAsync();
        return NoContent();
    }

    [HttpPost("/api/lessons/{lessonId:int}/materials")]
    public async Task<IActionResult> UploadMaterial(int lessonId, [FromForm] IFormFile file, [FromForm] string materialType, CancellationToken ct)
    {
        var lesson = await _db.Lessons
            .Include(l => l.Materials)
            .FirstOrDefaultAsync(l => l.Id == lessonId);
        if (lesson is null) return NotFound();

        var course = await GetOwnedCourse(lesson.CourseId);
        if (course is null) return Forbid();

        if (file is null || file.Length == 0)
            return BadRequest(new { message = "No file provided." });

        if (file.Length > PostgresUploads.MaxLessonBytes)
            return BadRequest(new { message = "File size must be under 500MB." });

        var ext = Path.GetExtension(file.FileName).ToLowerInvariant();
        if ((materialType, ext) is not (("PDF", ".pdf") or ("Video", ".mp4") or ("Video", ".webm")))
            return BadRequest(new { message = "Upload a PDF, MP4, or WebM file." });

        var fileName = Guid.NewGuid().ToString("D") + ext;
        var material = new LessonMaterial
        {
            LessonId         = lessonId,
            MaterialType     = materialType,
            MaterialUrl      = fileName,
            OriginalFileName = Path.GetFileName(file.FileName),
            FileSizeBytes    = file.Length,
        };

        var contentType = ext switch { ".mp4" => "video/mp4", ".webm" => "video/webm", _ => "application/pdf" };
        await using var stream = file.OpenReadStream();
        await _uploads.Save(PostgresUploads.LessonKey(fileName), stream, file.Length, contentType, material, ct);

        return Ok(new LessonMaterialDto(material.Id, material.MaterialType, $"/api/lessons/materials/{material.Id}", material.OriginalFileName));
    }
}

public record SaveLessonRequest(string Title, string? Description, int LessonOrder);
public record ReorderRequest(List<int> OrderedIds);
public record LessonDto(int Id, int CourseId, string Title, string? Description, int LessonOrder, bool IsPublished, int? Duration, List<LessonMaterialDto> Materials)
{
    public LessonDto(Lesson l) : this(
        l.Id, l.CourseId, l.Title, l.Description,
        l.LessonOrder, l.IsPublished, l.Duration,
        l.Materials.Select(m => new LessonMaterialDto(m.Id, m.MaterialType, $"/api/lessons/materials/{m.Id}", m.OriginalFileName)).ToList())
    { }
}
public record LessonMaterialDto(int Id, string MaterialType, string MaterialUrl, string OriginalFileName);

