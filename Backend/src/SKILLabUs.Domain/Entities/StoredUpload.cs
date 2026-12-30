namespace SKILLabUs.Domain.Entities;

public sealed class StoredUpload
{
    public string Key { get; set; } = "";
    public long Length { get; set; }
    public string ContentType { get; set; } = "";
    public int? LessonMaterialId { get; set; }
    public LessonMaterial? LessonMaterial { get; set; }
}

public sealed class StoredUploadChunk
{
    public string UploadKey { get; set; } = "";
    public int Index { get; set; }
    public byte[] Content { get; set; } = [];
    public StoredUpload Upload { get; set; } = null!;
}
