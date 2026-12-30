// ============================================================
// FILE: Backend/SKILLabUs.Persistence/AppDbContext.cs
// MODIFIED: Add Phase 9 DbSets + EF fluent config
// ============================================================
using Microsoft.EntityFrameworkCore;
using SKILLabUs.Application.Common.Interfaces;
using SKILLabUs.Domain.Entities;

namespace SKILLabUs.Persistence;

public class AppDbContext : DbContext, IAppDbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    // ── Existing ──────────────────────────────────────────
    public DbSet<Flashcard> Flashcards => Set<Flashcard>();
    public DbSet<PracticeSubmission> PracticeSubmissions => Set<PracticeSubmission>();
    public DbSet<PlusSubscription> PlusSubscriptions => Set<PlusSubscription>();
    public DbSet<PlusOrder> PlusOrders => Set<PlusOrder>();
    public DbSet<User> Users => Set<User>();
    public DbSet<CourseBatch> CourseBatches => Set<CourseBatch>();
    public DbSet<CourseBatchMember> CourseBatchMembers => Set<CourseBatchMember>();
    public DbSet<Course> Courses => Set<Course>();
    public DbSet<Lesson> Lessons => Set<Lesson>();
    public DbSet<LessonCompletion> LessonCompletions => Set<LessonCompletion>();
    public DbSet<StoredUpload> StoredUploads => Set<StoredUpload>();
    public DbSet<StoredUploadChunk> StoredUploadChunks => Set<StoredUploadChunk>();
    public DbSet<LessonMaterial> LessonMaterials => Set<LessonMaterial>();
    public DbSet<CourseStudyPlan> CourseStudyPlans => Set<CourseStudyPlan>();
    public DbSet<QuizRevision> QuizRevisions => Set<QuizRevision>();
    public DbSet<Enrollment> Enrollments => Set<Enrollment>();
    public DbSet<Quiz> Quizzes => Set<Quiz>();
    public DbSet<QuizQuestion> QuizQuestions => Set<QuizQuestion>();
    public DbSet<QuizAnswer> QuizAnswers => Set<QuizAnswer>();
    public DbSet<QuizSession> QuizSessions => Set<QuizSession>();
    public DbSet<QuizAttempt> QuizAttempts => Set<QuizAttempt>();
    public DbSet<Notification> Notifications => Set<Notification>();

    // ── Phase 9: Skill-Based Learning ─────────────────────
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

    protected override void OnModelCreating(ModelBuilder mb)
    {
        base.OnModelCreating(mb);
        mb.Entity<Flashcard>(flashcard =>
        {
            flashcard.Property(row => row.Front).HasMaxLength(400);
            flashcard.Property(row => row.Back).HasMaxLength(1600);
            flashcard.HasOne<Enrollment>().WithMany().HasForeignKey(row => row.EnrollmentId);
            flashcard.HasIndex(row => new { row.EnrollmentId, row.DueOn });
        });
        mb.Entity<PracticeSubmission>(submission =>
        {
            submission.HasOne<User>().WithMany().HasForeignKey(row => row.UserId);
            submission.HasIndex(row => new { row.UserId, row.CreatedAt });
        });
        mb.Entity<Quiz>().Property(quiz => quiz.Topic).HasMaxLength(80);
        mb.Entity<PlusSubscription>(subscription =>
        {
            subscription.HasOne<User>().WithMany().HasForeignKey(row => row.UserId);
            subscription.HasIndex(row => row.ProviderId).IsUnique();
            subscription.HasIndex(row => new { row.UserId, row.CreatedAt });
        });
        mb.Entity<PlusOrder>(order =>
        {
            order.Property(row => row.GatewayKeyId).HasMaxLength(80);
            order.Property(row => row.GatewayOrderId).HasMaxLength(80);
            order.Property(row => row.GatewayPaymentId).HasMaxLength(80);
            order.HasIndex(row => row.GatewayOrderId).IsUnique();
            order.HasIndex(row => row.GatewayPaymentId).IsUnique();
            order.HasIndex(row => new { row.UserId, row.AccessUntil });
            order.HasOne<User>().WithMany().HasForeignKey(row => row.UserId);
        });
        mb.Entity<StoredUpload>().HasKey(upload => upload.Key);
        mb.Entity<StoredUpload>().Property(upload => upload.Key).HasMaxLength(100);
        mb.Entity<StoredUpload>().Property(upload => upload.ContentType).HasMaxLength(100);
        mb.Entity<StoredUpload>().HasOne(upload => upload.LessonMaterial).WithOne()
            .HasForeignKey<StoredUpload>(upload => upload.LessonMaterialId).OnDelete(DeleteBehavior.Cascade);
        mb.Entity<StoredUploadChunk>().HasKey(chunk => new { chunk.UploadKey, chunk.Index });
        mb.Entity<StoredUploadChunk>().HasOne(chunk => chunk.Upload).WithMany()
            .HasForeignKey(chunk => chunk.UploadKey);
        mb.Entity<CourseStudyPlan>().HasKey(plan => plan.EnrollmentId);
        mb.Entity<CourseStudyPlan>().HasOne(plan => plan.Enrollment).WithOne()
            .HasForeignKey<CourseStudyPlan>(plan => plan.EnrollmentId);
        mb.Entity<QuizRevision>().HasKey(revision => new { revision.EnrollmentId, revision.QuizId });
        mb.Entity<CourseBatch>().Property(batch => batch.Name).HasMaxLength(80);
        mb.Entity<CourseBatch>().Property(batch => batch.NameKey).HasMaxLength(160);
        mb.Entity<CourseBatch>().HasIndex(batch => new { batch.CourseId, batch.NameKey }).IsUnique();
        mb.Entity<CourseBatchMember>().HasKey(member => new { member.BatchId, member.EnrollmentId });
        mb.Entity<QuizSession>().HasIndex(session => new { session.UserId, session.QuizId });
        mb.Entity<LessonCompletion>().HasKey(completion => new { completion.EnrollmentId, completion.LessonId });
        mb.Entity<Enrollment>().HasQueryFilter(row => row.Status != "PaymentRevoked");
        mb.Entity<Enrollment>().HasIndex(enrollment => new { enrollment.UserId, enrollment.CourseId }).IsUnique();

        // ── SkillDependency: two FK to same table ──────────
        mb.Entity<SkillDependency>(e =>
        {
            e.HasOne(x => x.Skill)
             .WithMany(x => x.Dependents)
             .HasForeignKey(x => x.SkillId)
             .OnDelete(DeleteBehavior.Cascade);

            e.HasOne(x => x.Prerequisite)
             .WithMany(x => x.Dependencies)
             .HasForeignKey(x => x.PrerequisiteId)
             .OnDelete(DeleteBehavior.Restrict);

            e.HasIndex(x => new { x.SkillId, x.PrerequisiteId }).IsUnique();
        });

        // ── CourseSkill unique ─────────────────────────────
        mb.Entity<CourseSkill>()
          .HasIndex(x => new { x.CourseId, x.SkillId }).IsUnique();

        // ── LessonSkill unique ─────────────────────────────
        mb.Entity<LessonSkill>()
          .HasIndex(x => new { x.LessonId, x.SkillId }).IsUnique();

        // ── SkillProgress unique per user+skill ───────────
        mb.Entity<SkillProgress>()
          .HasIndex(x => new { x.UserId, x.SkillId }).IsUnique();

        mb.Entity<SkillProgress>()
          .Property(x => x.MasteryScore)
          .HasPrecision(5, 2);

        // ── SkillPathItem unique per path+skill ───────────
        mb.Entity<SkillPathItem>()
          .HasIndex(x => new { x.PathId, x.SkillId }).IsUnique();
    }
}
