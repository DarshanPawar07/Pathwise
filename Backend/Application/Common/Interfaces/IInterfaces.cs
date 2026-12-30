using Microsoft.EntityFrameworkCore;
using SKILLabUs.Domain.Entities;

namespace SKILLabUs.Application.Common.Interfaces;

public interface IAppDbContext
{
    DbSet<User> Users { get; }
    DbSet<Notification> Notifications { get; }
    DbSet<Course> Courses { get; }
    DbSet<Lesson> Lessons { get; }
    DbSet<LessonMaterial> LessonMaterials { get; }
    DbSet<Enrollment> Enrollments { get; }
    DbSet<Quiz> Quizzes { get; }
    DbSet<QuizQuestion> QuizQuestions { get; }
    DbSet<QuizAnswer> QuizAnswers { get; }
    DbSet<QuizAttempt> QuizAttempts { get; }
    Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
}

public interface IJwtService
{
    string GenerateAccessToken(User user);
    string GenerateRefreshToken();
    int AccessTokenExpiryMinutes { get; }
}

public interface IPasswordService
{
    string Hash(string password);
    bool Verify(string password, string hash);
}

