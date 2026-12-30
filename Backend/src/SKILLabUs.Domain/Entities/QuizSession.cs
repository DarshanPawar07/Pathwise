namespace SKILLabUs.Domain.Entities;

public class QuizSession
{
    public Guid Id { get; set; }
    public int QuizId { get; set; }
    public int UserId { get; set; }
    public DateTime StartedAt { get; set; }
    public DateTime? ExpiresAt { get; set; }
    public int PassingScore { get; set; }
    public string Snapshot { get; set; } = "";
    public string? Responses { get; set; }
    public int? ResultId { get; set; }
    public QuizAttempt? Result { get; set; }
    public Quiz Quiz { get; set; } = null!;
    public User User { get; set; } = null!;
}
