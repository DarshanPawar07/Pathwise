namespace SKILLabUs.Domain.Entities;

public class Lesson
{
    public int Id { get; set; }
    public int CourseId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public int LessonOrder { get; set; }
    public bool IsPublished { get; set; } = false;
    public int? Duration { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public Course Course { get; set; } = null!;
    public ICollection<LessonMaterial> Materials { get; set; } = new List<LessonMaterial>();
}

public class LessonMaterial
{
    public int Id { get; set; }
    public int LessonId { get; set; }
    public string MaterialType { get; set; } = "Document";
    public string MaterialUrl { get; set; } = string.Empty;
    public string OriginalFileName { get; set; } = string.Empty;
    public long? FileSizeBytes { get; set; }

    public Lesson Lesson { get; set; } = null!;
}
