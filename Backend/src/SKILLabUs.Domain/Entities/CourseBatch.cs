namespace SKILLabUs.Domain.Entities;

public class CourseBatch
{
    public int Id { get; set; }
    public int CourseId { get; set; }
    public string Name { get; set; } = "";
    public string NameKey { get; set; } = "";
    public Course Course { get; set; } = null!;
    public ICollection<CourseBatchMember> Members { get; set; } = new List<CourseBatchMember>();
}

public class CourseBatchMember
{
    public int BatchId { get; set; }
    public int EnrollmentId { get; set; }
    public CourseBatch Batch { get; set; } = null!;
    public Enrollment Enrollment { get; set; } = null!;
}
