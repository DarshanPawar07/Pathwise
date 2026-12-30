using System.Security.Claims;
using SKILLabUs.API.Storage;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SKILLabUs.Application.Common.Interfaces;

namespace SKILLabUs.API.Controllers;

[ApiController]
[Authorize]
[Route("api/lessons/materials")]
public class LessonMaterialsController(IAppDbContext db, IWebHostEnvironment environment, PostgresUploads uploads) : ControllerBase
{
    [HttpGet("{id:int}")]
    public async Task<IActionResult> Download(int id, CancellationToken cancellationToken)
    {
        var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var isAdmin = User.IsInRole("Admin");
        var material = await db.LessonMaterials.AsNoTracking()
            .Where(item => item.Id == id)
            .Where(item => isAdmin || item.Lesson.Course.InstructorId == userId ||
                (item.Lesson.IsPublished && item.Lesson.Course.IsPublished &&
                 item.Lesson.Course.Enrollments.Any(enrollment => enrollment.UserId == userId)))
            .Select(item => new { item.MaterialUrl, item.OriginalFileName })
            .SingleOrDefaultAsync(cancellationToken);
        if (material is null)
            return NotFound();

        if (!PostgresUploads.TryGetLessonFile(material.MaterialUrl, out var fileName, out var legacy))
            return NotFound();

        Response.Headers.CacheControl = "private, no-store";
        Response.Headers.XContentTypeOptions = "nosniff";
        var stored = await uploads.Find(PostgresUploads.LessonKey(fileName), cancellationToken);
        if (stored is not null)
            return File(uploads.Open(stored), stored.ContentType, Path.GetFileName(material.OriginalFileName), enableRangeProcessing: true);

        var root = legacy
            ? Path.Combine(environment.WebRootPath ?? Path.Combine(environment.ContentRootPath, "wwwroot"), "uploads")
            : Path.Combine(environment.ContentRootPath, "private-uploads");
        var path = Path.Combine(root, fileName);
        if (!System.IO.File.Exists(path))
            return NotFound();

        return PhysicalFile(path, "application/octet-stream", Path.GetFileName(material.OriginalFileName), true);
    }
}

