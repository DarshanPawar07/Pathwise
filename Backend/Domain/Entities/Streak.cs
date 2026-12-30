namespace SKILLabUs.Domain.Entities;

public class Streak
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public int CurrentStreak { get; set; } = 0;
    public int LongestStreak { get; set; } = 0;
    public DateOnly LastActivityDate { get; set; } = DateOnly.FromDateTime(DateTime.UtcNow);
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public User User { get; set; } = null!;
}