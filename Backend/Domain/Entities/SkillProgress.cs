namespace SKILLabUs.Domain.Entities;

public class SkillProgress
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public int SkillId { get; set; }
    public int CurrentXp { get; set; } = 0;
    public decimal MasteryScore { get; set; } = 0;
    public string SkillLevel { get; set; } = "Beginner";
    public DateTime LastUpdated { get; set; } = DateTime.UtcNow;

    public User User { get; set; } = null!;
    public Skill Skill { get; set; } = null!;
}

public class SkillMasteryEvent
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public int SkillId { get; set; }
    public int XpEarned { get; set; }
    public string Source { get; set; } = string.Empty;
    public int? SourceId { get; set; }
    public DateTime EarnedAt { get; set; } = DateTime.UtcNow;

    public User User { get; set; } = null!;
    public Skill Skill { get; set; } = null!;
}