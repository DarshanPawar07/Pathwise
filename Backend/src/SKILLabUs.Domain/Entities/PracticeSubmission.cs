namespace SKILLabUs.Domain.Entities;

public sealed class PracticeSubmission
{
    public Guid Id { get; set; }
    public int UserId { get; set; }
    public string ProblemId { get; set; } = "";
    public string Language { get; set; } = "";
    public string SourceCode { get; set; } = "";
    public string? JudgeTokens { get; set; }
    public string Status { get; set; } = "Queuing";
    public int PassedCount { get; set; }
    public int CaseCount { get; set; }
    public DateTime CreatedAt { get; set; }
}
