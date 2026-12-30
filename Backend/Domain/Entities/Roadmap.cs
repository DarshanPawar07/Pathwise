namespace SKILLabUs.Domain.Entities;

public class Roadmap
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string? Goal { get; set; }
    public bool IsPublished { get; set; } = false;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<RoadmapPhase> Phases { get; set; } = new List<RoadmapPhase>();
    public ICollection<RoadmapMilestone> Milestones { get; set; } = new List<RoadmapMilestone>();
}

public class RoadmapPhase
{
    public int Id { get; set; }
    public int RoadmapId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public int PhaseOrder { get; set; } = 0;
    public int? PathId { get; set; }

    public Roadmap Roadmap { get; set; } = null!;
    public SkillPath? Path { get; set; }
    public ICollection<RoadmapMilestone> Milestones { get; set; } = new List<RoadmapMilestone>();
}

public class RoadmapMilestone
{
    public int Id { get; set; }
    public int RoadmapId { get; set; }
    public int? PhaseId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public int OrderIndex { get; set; } = 0;

    public Roadmap Roadmap { get; set; } = null!;
    public RoadmapPhase? Phase { get; set; }
}