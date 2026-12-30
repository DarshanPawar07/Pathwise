namespace SKILLabUs.Domain.Entities;

public class SkillPath
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string Difficulty { get; set; } = "Beginner";
    public int EstimatedHours { get; set; } = 0;
    public string? IconUrl { get; set; }
    public bool IsPublished { get; set; } = false;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<SkillPathItem> Items { get; set; } = new List<SkillPathItem>();
    public ICollection<RoadmapPhase> RoadmapPhases { get; set; } = new List<RoadmapPhase>();
}

public class SkillPathItem
{
    public int Id { get; set; }
    public int PathId { get; set; }
    public int SkillId { get; set; }
    public int OrderIndex { get; set; } = 0;
    public SkillPath Path { get; set; } = null!;
    public Skill Skill { get; set; } = null!;
}