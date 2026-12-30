namespace SKILLabUs.Domain.Entities;

public class SkillCategory
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string? IconUrl { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public ICollection<Skill> Skills { get; set; } = new List<Skill>();
}

public class Skill
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public int CategoryId { get; set; }
    public string? IconUrl { get; set; }
    public int MaxXp { get; set; } = 100;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public SkillCategory Category { get; set; } = null!;
    public ICollection<SkillDependency> Dependencies { get; set; } = new List<SkillDependency>();
    public ICollection<SkillDependency> Dependents { get; set; } = new List<SkillDependency>();
    public ICollection<CourseSkill> CourseSkills { get; set; } = new List<CourseSkill>();
    public ICollection<LessonSkill> LessonSkills { get; set; } = new List<LessonSkill>();
    public ICollection<SkillProgress> SkillProgresses { get; set; } = new List<SkillProgress>();
    public ICollection<SkillPathItem> SkillPathItems { get; set; } = new List<SkillPathItem>();
}

public class SkillDependency
{
    public int Id { get; set; }
    public int SkillId { get; set; }
    public int PrerequisiteId { get; set; }
    public Skill Skill { get; set; } = null!;
    public Skill Prerequisite { get; set; } = null!;
}

public class CourseSkill
{
    public int Id { get; set; }
    public int CourseId { get; set; }
    public int SkillId { get; set; }
    public int XpWeight { get; set; } = 1;
    public Course Course { get; set; } = null!;
    public Skill Skill { get; set; } = null!;
}

public class LessonSkill
{
    public int Id { get; set; }
    public int LessonId { get; set; }
    public int SkillId { get; set; }
    public Lesson Lesson { get; set; } = null!;
    public Skill Skill { get; set; } = null!;
}