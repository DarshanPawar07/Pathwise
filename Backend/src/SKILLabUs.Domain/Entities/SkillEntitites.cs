namespace SKILLabUs.Domain.Entities;

// ── SkillCategory ─────────────────────────────────────────────────────────────
public class SkillCategory
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public string? Color { get; set; }
    public string? IconUrl { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<Skill> Skills { get; set; } = new List<Skill>();
}

// ── Skill ─────────────────────────────────────────────────────────────────────
public class Skill
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public string? Description { get; set; }
    public int SkillCategoryId { get; set; }
    public string? IconUrl { get; set; }
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public SkillCategory Category { get; set; } = null!;
    public ICollection<SkillDependency> Dependencies { get; set; } = new List<SkillDependency>();
    public ICollection<SkillDependency> Dependents { get; set; } = new List<SkillDependency>();
    public ICollection<CourseSkill> CourseSkills { get; set; } = new List<CourseSkill>();
    public ICollection<LessonSkill> LessonSkills { get; set; } = new List<LessonSkill>();
    public ICollection<SkillProgress> UserProgresses { get; set; } = new List<SkillProgress>();
}

// ── SkillDependency ───────────────────────────────────────────────────────────
public class SkillDependency
{
    public int Id { get; set; }
    public int SkillId { get; set; }           // The skill that REQUIRES a prerequisite
    public int PrerequisiteId { get; set; }    // The prerequisite skill
    public bool IsRequired { get; set; } = true;

    public Skill Skill { get; set; } = null!;
    public Skill Prerequisite { get; set; } = null!;
}

// ── CourseSkill ───────────────────────────────────────────────────────────────
public class CourseSkill
{
    public int Id { get; set; }
    public int CourseId { get; set; }
    public int SkillId { get; set; }
    public int XpReward { get; set; } = 500;
    public bool IsPrimary { get; set; } = false;

    public Course Course { get; set; } = null!;
    public Skill Skill { get; set; } = null!;
}

// ── LessonSkill ───────────────────────────────────────────────────────────────
public class LessonSkill
{
    public int Id { get; set; }
    public int LessonId { get; set; }
    public int SkillId { get; set; }
    public int XpReward { get; set; } = 50;

    public Lesson Lesson { get; set; } = null!;
    public Skill Skill { get; set; } = null!;
}

// ── SkillProgress ─────────────────────────────────────────────────────────────
public class SkillProgress
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public int SkillId { get; set; }
    public int TotalXp { get; set; } = 0;
    public decimal MasteryScore { get; set; } = 0;   // 0.00 – 100.00
    public int CurrentLevel { get; set; } = 1;        // 1=Beginner 2=Intermediate 3=Advanced 4=Expert
    public int ProgressPercent { get; set; } = 0;
    public DateTime FirstEarnedAt { get; set; } = DateTime.UtcNow;
    public DateTime LastUpdatedAt { get; set; } = DateTime.UtcNow;

    public User User { get; set; } = null!;
    public Skill Skill { get; set; } = null!;
    public ICollection<SkillMasteryEvent> MasteryEvents { get; set; } = new List<SkillMasteryEvent>();
}

// ── SkillMasteryEvent ─────────────────────────────────────────────────────────
public class SkillMasteryEvent
{
    public int Id { get; set; }
    public int SkillProgressId { get; set; }
    public int XpEarned { get; set; }
    public string Source { get; set; } = string.Empty; // "Lesson" | "Quiz" | "AI" | "Milestone"
    public string? SourceEntityId { get; set; }
    public string? Notes { get; set; }
    public DateTime EarnedAt { get; set; } = DateTime.UtcNow;

    public SkillProgress SkillProgress { get; set; } = null!;
}

// ── SkillPath ─────────────────────────────────────────────────────────────────
public class SkillPath
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string? ThumbnailUrl { get; set; }
    public int EstimatedHours { get; set; } = 0;
    public bool IsPublished { get; set; } = false;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<SkillPathItem> Items { get; set; } = new List<SkillPathItem>();
}

// ── SkillPathItem ─────────────────────────────────────────────────────────────
public class SkillPathItem
{
    public int Id { get; set; }
    public int PathId { get; set; }
    public int SkillId { get; set; }
    public int Order { get; set; }
    public bool IsOptional { get; set; } = false;

    public SkillPath Path { get; set; } = null!;
    public Skill Skill { get; set; } = null!;
}

// ── Roadmap ───────────────────────────────────────────────────────────────────
public class Roadmap
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string? ThumbnailUrl { get; set; }
    public int EstimatedWeeks { get; set; } = 0;
    public bool IsPublished { get; set; } = false;
    public bool IsFeatured { get; set; } = false;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<RoadmapPhase> Phases { get; set; } = new List<RoadmapPhase>();
}

// ── RoadmapPhase ──────────────────────────────────────────────────────────────
public class RoadmapPhase
{
    public int Id { get; set; }
    public int RoadmapId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public int Order { get; set; }
    public int EstimatedWeeks { get; set; } = 1;

    public Roadmap Roadmap { get; set; } = null!;
    public ICollection<RoadmapMilestone> Milestones { get; set; } = new List<RoadmapMilestone>();
}

// ── RoadmapMilestone ──────────────────────────────────────────────────────────
public class RoadmapMilestone
{
    public int Id { get; set; }
    public int PhaseId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string? BadgeUrl { get; set; }
    public int XpReward { get; set; } = 250;
    public int Order { get; set; }

    public RoadmapPhase Phase { get; set; } = null!;
}