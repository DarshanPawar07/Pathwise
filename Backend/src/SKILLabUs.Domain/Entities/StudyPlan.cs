namespace SKILLabUs.Domain.Entities;

public class CourseStudyPlan
{
    public int EnrollmentId { get; set; }
    public int MinutesPerDay { get; set; }
    public DateOnly TargetDate { get; set; }
    public bool WeekdaysOnly { get; set; }
    public Enrollment Enrollment { get; set; } = null!;
}

public class QuizRevision
{
    public int EnrollmentId { get; set; }
    public int QuizId { get; set; }
    public DateOnly DueOn { get; set; }
    public int IntervalDays { get; set; }
    public int ReviewCount { get; set; }
    public int LastAttemptId { get; set; }
    public Enrollment Enrollment { get; set; } = null!;
    public Quiz Quiz { get; set; } = null!;
}
