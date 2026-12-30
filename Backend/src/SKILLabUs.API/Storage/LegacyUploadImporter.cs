using Microsoft.EntityFrameworkCore;
using SKILLabUs.Persistence;

namespace SKILLabUs.API.Storage;

public sealed class LegacyUploadImporter(AppDbContext db, PostgresUploads uploads, IWebHostEnvironment env, ILogger<LegacyUploadImporter> logger)
{
    public async Task Import(CancellationToken ct)
    {
        var contentRoot = env.ContentRootPath;
        var publicRoot = Path.Combine(env.WebRootPath ?? Path.Combine(contentRoot, "wwwroot"), "uploads");
        var privateRoot = Path.Combine(contentRoot, "private-uploads");
        var materials = await db.LessonMaterials.AsNoTracking().OrderBy(material => material.Id).ToListAsync(ct);
        var privateNames = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        var stored = (await db.StoredUploads.AsNoTracking().Select(upload => upload.Key).ToListAsync(ct)).ToHashSet();
        var copied = 0;
        var unavailable = 0;

        foreach (var material in materials)
        {
            if (!PostgresUploads.TryGetLessonFile(material.MaterialUrl, out var name, out var legacy))
                continue;

            privateNames.Add(name);
            var key = PostgresUploads.LessonKey(name);
            if (stored.Contains(key))
                continue;

            var path = Path.Combine(legacy ? publicRoot : privateRoot, name);
            var info = new FileInfo(path);
            if (!Usable(info, PostgresUploads.MaxLessonBytes))
            {
                unavailable++;
                continue;
            }

            await using var file = info.OpenRead();
            var contentType = Path.GetExtension(name).ToLowerInvariant() switch
            {
                ".mp4" => "video/mp4",
                ".webm" => "video/webm",
                ".pdf" => "application/pdf",
                _ => "application/octet-stream",
            };
            await uploads.Save(key, file, file.Length, contentType, material, ct);
            // Keep tracking bounded when processing a larger library.
            db.ChangeTracker.Clear();
            stored.Add(key);
            copied++;
        }

        if (Directory.Exists(publicRoot))
        {
            foreach (var path in Directory.EnumerateFiles(publicRoot))
            {
                var info = new FileInfo(path);
                var contentType = PostgresUploads.ImageContentType(info.Name);
                if (contentType is null || !PostgresUploads.IsStorageName(info.Name) ||
                    privateNames.Contains(info.Name) || !Usable(info, PostgresUploads.MaxImageBytes))
                    continue;

                var key = PostgresUploads.ImageKey(info.Name);
                if (stored.Contains(key))
                    continue;

                await using var file = info.OpenRead();
                if (!await PostgresUploads.HasImageSignature(file, contentType, ct))
                    continue;
                await uploads.Save(key, file, file.Length, contentType, null, ct);
                db.ChangeTracker.Clear();
                copied++;
            }
        }

        logger.LogInformation(
            "Legacy upload import finished. Copied {Copied} files. {Unavailable} referenced lesson files were unavailable or outside the supported size.",
            copied, unavailable);
    }

    private static bool Usable(FileInfo file, long maxLength) =>
        file.Exists && (file.Attributes & FileAttributes.ReparsePoint) == 0 && file.Length > 0 && file.Length <= maxLength;
}
