// ── File: Backend/src/SKILLabUs.Domain/Entities/Notification.cs ──────────────
namespace SKILLabUs.Domain.Entities;

public class Notification
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public string Type { get; set; } = "Info"; // Info | Success | Warning | Achievement | Course | Quiz | System
    public string? ActionUrl { get; set; }      // optional deep-link e.g. "/student/courses/5"
    public bool IsRead { get; set; } = false;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? ReadAt { get; set; }

    public User User { get; set; } = null!;
}