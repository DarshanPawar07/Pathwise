namespace SKILLabUs.Domain.Entities;

public sealed class Flashcard
{
    public Guid Id { get; set; }
    public int EnrollmentId { get; set; }
    public string Front { get; set; } = "";
    public string Back { get; set; } = "";
    public DateOnly DueOn { get; set; }
    public int IntervalDays { get; set; }
    public int Reviews { get; set; }
}
