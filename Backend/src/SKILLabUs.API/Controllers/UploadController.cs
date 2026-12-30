using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SKILLabUs.API.Storage;
using SKILLabUs.Persistence;

namespace SKILLabUs.API.Controllers;

[Authorize]
[ApiController]
[Route("api/upload")]
public class UploadController(PostgresUploads uploads, AppDbContext db, IWebHostEnvironment environment) : ControllerBase
{
    [HttpPost("image")]
    [RequestSizeLimit(11 * 1024 * 1024)]
    public async Task<IActionResult> UploadImage(IFormFile file, CancellationToken ct)
    {
        if (file is null || file.Length == 0)
            return BadRequest(new { message = "No file provided." });

        if (file.Length > PostgresUploads.MaxImageBytes)
            return BadRequest(new { message = "File size must be at most 10 MiB." });

        var extension = file.ContentType.ToLowerInvariant() switch
        {
            "image/jpeg" => ".jpg",
            "image/png" => ".png",
            "image/webp" => ".webp",
            "image/gif" => ".gif",
            _ => null,
        };
        if (extension is null)
            return BadRequest(new { message = "Only JPEG, PNG, WebP, and GIF images are allowed." });

        var name = $"{Guid.NewGuid():D}{extension}";
        var contentType = PostgresUploads.ImageContentType(name)!;
        await using var stream = file.OpenReadStream();
        if (!await PostgresUploads.HasImageSignature(stream, contentType, ct))
            return BadRequest(new { message = "The image content does not match its type." });

        await uploads.Save(PostgresUploads.ImageKey(name), stream, file.Length, contentType, null, ct);
        return Ok(new { url = $"/uploads/{name}" });
    }

    [AllowAnonymous]
    [HttpGet("/uploads/{name}")]
    public async Task<IActionResult> GetImage(string name, CancellationToken ct)
    {
        var contentType = PostgresUploads.ImageContentType(name);
        if (contentType is null || !PostgresUploads.IsStorageName(name))
            return NotFound();

        Response.Headers.XContentTypeOptions = "nosniff";
        var stored = await uploads.Find(PostgresUploads.ImageKey(name), ct);
        if (stored is not null)
            return File(uploads.Open(stored), stored.ContentType);

        var suffix = "/" + name.ToLowerInvariant();
        if (await db.LessonMaterials.AnyAsync(material => material.MaterialUrl.ToLower().EndsWith(suffix), ct))
            return NotFound();

        var root = environment.WebRootPath ?? Path.Combine(environment.ContentRootPath, "wwwroot");
        var path = Path.Combine(root, "uploads", name);
        if (!System.IO.File.Exists(path))
            return NotFound();

        var file = System.IO.File.OpenRead(path);
        if (await PostgresUploads.HasImageSignature(file, contentType, ct))
            return File(file, contentType);
        await file.DisposeAsync();
        return NotFound();
    }
}
