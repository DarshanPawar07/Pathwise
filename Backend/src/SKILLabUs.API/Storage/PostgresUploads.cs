using Microsoft.EntityFrameworkCore;
using Npgsql;
using NpgsqlTypes;
using SKILLabUs.Domain.Entities;
using SKILLabUs.Persistence;

namespace SKILLabUs.API.Storage;

public sealed class PostgresUploads(AppDbContext db)
{
    public const int ChunkSize = 4 * 1024 * 1024;
    public const long MaxLessonBytes = 500L * 1024 * 1024;
    public const int MaxImageBytes = 10 * 1024 * 1024;

    public static string ImageKey(string name) => "thumbnail/" + name;
    public static string LessonKey(string name) => "lesson/" + name;

    public static string? ImageContentType(string name) => Path.GetExtension(name).ToLowerInvariant() switch
    {
        ".jpeg" or ".jpg" => "image/jpeg",
        ".png" => "image/png",
        ".webp" => "image/webp",
        ".gif" => "image/gif",
        _ => null,
    };

    public static bool IsStorageName(string name) =>
        name == Path.GetFileName(name) &&
        Guid.TryParseExact(Path.GetFileNameWithoutExtension(name), "D", out _);

    public static bool TryGetLessonFile(string url, out string name, out bool legacy)
    {
        legacy = Uri.TryCreate(url, UriKind.Absolute, out var address) && address.Scheme is "http" or "https";
        name = legacy ? Path.GetFileName(address!.AbsolutePath) : url;
        return (!legacy || address!.AbsolutePath.StartsWith("/uploads/", StringComparison.Ordinal)) &&
            IsStorageName(name);
    }

    public static async Task<bool> HasImageSignature(Stream input, string contentType, CancellationToken ct)
    {
        byte[] header = new byte[12];
        var length = await input.ReadAtLeastAsync(header, header.Length, false, cancellationToken: ct);
        input.Position = 0;
        return contentType switch
        {
            "image/jpeg" => length >= 3 && header.AsSpan(0, 3).SequenceEqual(new byte[] { 255, 216, 255 }),
            "image/png" => length >= 8 && header.AsSpan(0, 8).SequenceEqual(new byte[] { 137, 80, 78, 71, 13, 10, 26, 10 }),
            "image/gif" => length >= 6 && (header.AsSpan(0, 6).SequenceEqual("GIF87a"u8) ||
                header.AsSpan(0, 6).SequenceEqual("GIF89a"u8)),
            "image/webp" => length == 12 && header.AsSpan(0, 4).SequenceEqual("RIFF"u8) &&
                header.AsSpan(8, 4).SequenceEqual("WEBP"u8),
            _ => false,
        };
    }

    public async Task<StoredUpload> Save(
        string key, Stream source, long length, string contentType, LessonMaterial? material, CancellationToken ct)
    {
        await using var transaction = await db.Database.BeginTransactionAsync(ct);
        var upload = new StoredUpload { Key = key, Length = length, ContentType = contentType, LessonMaterial = material };
        if (material is { Id: > 0 })
            db.Entry(material).State = EntityState.Unchanged;
        db.StoredUploads.Add(upload);
        await db.SaveChangesAsync(ct);

        var buffer = new byte[(int)Math.Min(length, ChunkSize)];
        var connection = (NpgsqlConnection)db.Database.GetDbConnection();
        await using (var copy = await connection.BeginBinaryImportAsync(
            "COPY \"StoredUploadChunks\" (\"UploadKey\", \"Index\", \"Content\") FROM STDIN (FORMAT BINARY)", ct))
        {
            for (long remaining = length; remaining > 0;)
            {
                var bytes = (int)Math.Min(remaining, buffer.Length);
                await source.ReadExactlyAsync(buffer.AsMemory(0, bytes), ct);
                await copy.StartRowAsync(ct);
                await copy.WriteAsync(key, NpgsqlDbType.Varchar, ct);
                await copy.WriteAsync((int)((length - remaining) / ChunkSize), NpgsqlDbType.Integer, ct);
                await copy.WriteAsync(bytes == buffer.Length ? buffer : buffer[..bytes], NpgsqlDbType.Bytea, ct);
                remaining -= bytes;
            }
            await copy.CompleteAsync(ct);
        }

        await transaction.CommitAsync(ct);
        return upload;
    }

    public Task<StoredUpload?> Find(string key, CancellationToken ct) => db.StoredUploads.AsNoTracking()
        .SingleOrDefaultAsync(upload => upload.Key == key, ct);

    public Stream Open(StoredUpload upload) => new ChunkStream(db, upload);

    private sealed class ChunkStream(AppDbContext db, StoredUpload upload) : Stream
    {
        private byte[]? chunk;
        private int chunkIndex = -1;
        public override bool CanRead => true;
        public override bool CanSeek => true;
        public override bool CanWrite => false;
        public override long Length => upload.Length;
        public override long Position { get; set; }

        public override async ValueTask<int> ReadAsync(Memory<byte> buffer, CancellationToken cancellationToken = default)
        {
            if (buffer.Length == 0 || Position >= Length)
                return 0;
            var index = (int)(Position / ChunkSize);
            if (index != chunkIndex)
            {
                chunk = await db.StoredUploadChunks.AsNoTracking()
                    .Where(item => item.UploadKey == upload.Key && item.Index == index)
                    .Select(item => item.Content).SingleOrDefaultAsync(cancellationToken)
                    ?? throw new IOException("An upload chunk is missing.");
                chunkIndex = index;
            }
            var offset = (int)(Position % ChunkSize);
            var bytes = (int)Math.Min(Math.Min(chunk!.Length - offset, buffer.Length), Length - Position);
            if (bytes <= 0) throw new IOException("An upload chunk is incomplete.");
            chunk.AsMemory(offset, bytes).CopyTo(buffer);
            Position += bytes;
            return bytes;
        }

        public override Task<int> ReadAsync(byte[] buffer, int offset, int count, CancellationToken cancellationToken) =>
            ReadAsync(buffer.AsMemory(offset, count), cancellationToken).AsTask();

        public override int Read(byte[] buffer, int offset, int count) =>
            ReadAsync(buffer.AsMemory(offset, count)).AsTask().GetAwaiter().GetResult();

        public override long Seek(long offset, SeekOrigin origin)
        {
            var position = origin switch
            {
                SeekOrigin.Begin => offset,
                SeekOrigin.Current => checked(Position + offset),
                SeekOrigin.End => checked(Length + offset),
                _ => throw new ArgumentOutOfRangeException(nameof(origin)),
            };
            if (position < 0) throw new IOException("Cannot seek before the beginning of the upload.");
            return Position = position;
        }

        public override void Flush() { }
        public override void SetLength(long value) => throw new NotSupportedException();
        public override void Write(byte[] buffer, int offset, int count) => throw new NotSupportedException();
    }
}
