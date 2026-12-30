// sections/s2-domain.js — Domain Layer
const { h1, h2, h3, tbl, codeBlock, br } = require('../shared/builders');

const BASE_ENTITY = `namespace SKILLabUs.Domain.Common;

public abstract class BaseEntity
{
    public int Id { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAt { get; set; }
}`;

const USER_ENTITY = `namespace SKILLabUs.Domain.Entities;

public class User : BaseEntity
{
    public string FirstName { get; set; } = string.Empty;
    public string LastName  { get; set; } = string.Empty;
    public string Email     { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public UserStatus Status { get; set; } = UserStatus.Active;
    public string? ProfilePictureUrl { get; set; }

    // Navigation
    public int RoleId { get; set; }
    public Role Role { get; set; } = null!;
    public ICollection<Enrollment>    Enrollments    { get; set; } = new List<Enrollment>();
    public ICollection<Course>        Courses        { get; set; } = new List<Course>();
    public ICollection<QuizAttempt>   QuizAttempts   { get; set; } = new List<QuizAttempt>();
    public ICollection<Progress>      Progresses     { get; set; } = new List<Progress>();
    public ICollection<Certificate>   Certificates   { get; set; } = new List<Certificate>();
    public ICollection<RefreshToken>  RefreshTokens  { get; set; } = new List<RefreshToken>();
    public ICollection<Notification>  Notifications  { get; set; } = new List<Notification>();

    // Domain methods
    public string FullName => $"{FirstName} {LastName}";
    public bool IsActive() => Status == UserStatus.Active;
}`;

const COURSE_ENTITY = `public class Course : BaseEntity
{
    public string  CourseTitle     { get; set; } = string.Empty;
    public string? Description     { get; set; }
    public string  Category        { get; set; } = string.Empty;
    public DifficultyLevel DifficultyLevel { get; set; }
    public bool    IsPublished      { get; set; } = false;

    public int  InstructorId   { get; set; }
    public User Instructor     { get; set; } = null!;
    public ICollection<Lesson>      Lessons     { get; set; } = new List<Lesson>();
    public ICollection<Enrollment>  Enrollments { get; set; } = new List<Enrollment>();
    public ICollection<Certificate> Certificates{ get; set; } = new List<Certificate>();

    // Domain logic
    public int TotalLessons => Lessons.Count;
    public void Publish()   => IsPublished = true;
    public void Unpublish() => IsPublished = false;
}`;

const ENUMS = `// UserStatus.cs
public enum UserStatus { Active = 1, Inactive = 2, Suspended = 3 }

// DifficultyLevel.cs
public enum DifficultyLevel { Beginner = 1, Intermediate = 2, Advanced = 3 }

// EnrollmentStatus.cs
public enum EnrollmentStatus { Active = 1, Completed = 2, Dropped = 3 }

// QuestionType.cs
public enum QuestionType { MultipleChoice = 1, TrueFalse = 2, MultipleAnswer = 3 }

// MaterialType.cs
public enum MaterialType { Video = 1, PDF = 2, Link = 3, Document = 4, Audio = 5 }

// SenderType.cs
public enum SenderType { User = 1, AI = 2 }`;

const INTERFACES = `public interface IRepository<T> where T : BaseEntity
{
    Task<T?>              GetByIdAsync(int id, CancellationToken ct = default);
    Task<IEnumerable<T>>  GetAllAsync(CancellationToken ct = default);
    Task<T>               AddAsync(T entity, CancellationToken ct = default);
    Task                  UpdateAsync(T entity, CancellationToken ct = default);
    Task                  DeleteAsync(T entity, CancellationToken ct = default);
    IQueryable<T>         Query();
}

public interface IUnitOfWork : IDisposable
{
    IUserRepository    Users    { get; }
    ICourseRepository  Courses  { get; }
    ILessonRepository  Lessons  { get; }
    IQuizRepository    Quizzes  { get; }
    IProgressRepository Progress { get; }
    Task<int> SaveChangesAsync(CancellationToken ct = default);
}`;

function s2() {
  return [
    h1('2. Domain Layer'),
    h2('2.1 BaseEntity'),
    codeBlock(BASE_ENTITY),
    h2('2.2 Core Entities'),
    h3('User Entity'),
    codeBlock(USER_ENTITY),
    h3('Course Entity'),
    codeBlock(COURSE_ENTITY),
    h3('Additional Entity Signatures'),
    tbl([2000, 7360], [
      ['Entity', 'Key Properties'],
      ['Lesson', 'Id, CourseId, Title, Description, LessonOrder, IsPublished'],
      ['LessonMaterial', 'Id, LessonId, MaterialType, MaterialUrl, OriginalFileName, FileSizeBytes'],
      ['Quiz', 'Id, LessonId, Title, PassingScore(decimal), TimeLimitMinutes(int?)'],
      ['Question', 'Id, QuizId, QuestionText, QuestionType, OrderIndex'],
      ['Answer', 'Id, QuestionId, AnswerText, IsCorrect(bool)'],
      ['QuizAttempt', 'Id, QuizId, UserId, Score, IsPassed, AttemptDate, TimeSpentSeconds'],
      ['Enrollment', 'Id, UserId, CourseId, EnrollmentDate, Status, CompletionDate?'],
      ['Progress', 'Id, UserId, LessonId, CompletionPercentage, LastAccessed'],
      ['Certificate', 'Id, UserId, CourseId, IssueDate, CertificateCode(Guid)'],
      ['RefreshToken', 'Id, UserId, Token(string), ExpiresAt, IsRevoked, CreatedByIp, RevokedByIp?'],
      ['SkillPath', 'Id, Title, Description, Difficulty'],
      ['SkillNode', 'Id, SkillPathId, ParentNodeId?, SkillName, Description'],
      ['Recommendation', 'Id, UserId, RecommendationType, RecommendationText, GeneratedDate'],
      ['Notification', 'Id, UserId, NotificationText, IsRead, CreatedAt'],
    ]),
    h2('2.3 Enums'),
    codeBlock(ENUMS),
    h2('2.4 Repository & Unit of Work Interfaces'),
    codeBlock(INTERFACES),
    br(),
  ];
}

module.exports = { s2 };
