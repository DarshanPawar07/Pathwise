using Microsoft.EntityFrameworkCore;
using SKILLabUs.Application.Common.Interfaces;
using SKILLabUs.Domain.Entities;

namespace SKILLabUs.Persistence;

public class AppDbContext : DbContext, IAppDbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    // ── Existing ──────────────────────────────────────────
    public DbSet<User> Users => Set<User>();
    public DbSet<Course> Courses => Set<Course>();
    public DbSet<Lesson> Lessons => Set<Lesson>();
    public DbSet<LessonMaterial> LessonMaterials => Set<LessonMaterial>();
    public DbSet<Enrollment> Enrollments => Set<Enrollment>();
    public DbSet<Quiz> Quizzes => Set<Quiz>();
    public DbSet<QuizQuestion> QuizQuestions => Set<QuizQuestion>();
    public DbSet<QuizAnswer> QuizAnswers => Set<QuizAnswer>();
    public DbSet<QuizAttempt> QuizAttempts => Set<QuizAttempt>();
    public DbSet<Notification> Notifications => Set<Notification>();

    // ── Phase 9: Skills ───────────────────────────────────
    public DbSet<SkillCategory> SkillCategories => Set<SkillCategory>();
    public DbSet<Skill> Skills => Set<Skill>();
    public DbSet<SkillDependency> SkillDependencies => Set<SkillDependency>();
    public DbSet<CourseSkill> CourseSkills => Set<CourseSkill>();
    public DbSet<LessonSkill> LessonSkills => Set<LessonSkill>();
    public DbSet<SkillProgress> SkillProgresses => Set<SkillProgress>();
    public DbSet<SkillMasteryEvent> SkillMasteryEvents => Set<SkillMasteryEvent>();
    public DbSet<SkillPath> SkillPaths => Set<SkillPath>();
    public DbSet<SkillPathItem> SkillPathItems => Set<SkillPathItem>();
    public DbSet<Roadmap> Roadmaps => Set<Roadmap>();
    public DbSet<RoadmapPhase> RoadmapPhases => Set<RoadmapPhase>();
    public DbSet<RoadmapMilestone> RoadmapMilestones => Set<RoadmapMilestone>();

    // ── Phase 10: Gamification ────────────────────────────
    public DbSet<Badge> Badges => Set<Badge>();
    public DbSet<UserBadge> UserBadges => Set<UserBadge>();
    public DbSet<Achievement> Achievements => Set<Achievement>();
    public DbSet<UserAchievement> UserAchievements => Set<UserAchievement>();
    public DbSet<Streak> Streaks => Set<Streak>();

    protected override void OnModelCreating(ModelBuilder mb)
    {
        base.OnModelCreating(mb);

        // Phase 9
        mb.Entity<SkillDependency>(e =>
        {
            e.HasOne(x => x.Skill).WithMany(x => x.Dependents)
             .HasForeignKey(x => x.SkillId).OnDelete(DeleteBehavior.Cascade);
            e.HasOne(x => x.Prerequisite).WithMany(x => x.Dependencies)
             .HasForeignKey(x => x.PrerequisiteId).OnDelete(DeleteBehavior.Restrict);
            e.HasIndex(x => new { x.SkillId, x.PrerequisiteId }).IsUnique();
        });
        mb.Entity<CourseSkill>().HasIndex(x => new { x.CourseId, x.SkillId }).IsUnique();
        mb.Entity<LessonSkill>().HasIndex(x => new { x.LessonId, x.SkillId }).IsUnique();
        mb.Entity<SkillProgress>().HasIndex(x => new { x.UserId, x.SkillId }).IsUnique();
        mb.Entity<SkillProgress>().Property(x => x.MasteryScore).HasPrecision(5, 2);
        mb.Entity<SkillPathItem>().HasIndex(x => new { x.PathId, x.SkillId }).IsUnique();

        // Phase 10
        mb.Entity<UserBadge>().HasIndex(x => new { x.UserId, x.BadgeId }).IsUnique();
        mb.Entity<UserAchievement>().HasIndex(x => new { x.UserId, x.AchievementId }).IsUnique();
        mb.Entity<Streak>().HasIndex(x => x.UserId).IsUnique();
    }
}