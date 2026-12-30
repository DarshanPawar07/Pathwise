namespace SKILLabUs.Domain.Entities;

public class Enrollment
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public int CourseId { get; set; }
    public string Status { get; set; } = "Active";
    public DateTime EnrollmentDate { get; set; } = DateTime.UtcNow;
    public DateTime? CompletionDate { get; set; }
    public double ProgressPercentage { get; set; } = 0;

    public User User { get; set; } = null!;
    public Course Course { get; set; } = null!;
}
