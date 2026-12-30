namespace SKILLabUs.Domain.Entities;

public sealed class PlusSubscription
{
    public Guid Id { get; set; }
    public int UserId { get; set; }
    public string KeyId { get; set; } = "";
    public string ProviderId { get; set; } = "";
    public string PlanId { get; set; } = "";
    public string CheckoutUrl { get; set; } = "";
    public string Status { get; set; } = "created";
    public int AmountPaise { get; set; }
    public int TotalCount { get; set; }
    public bool CancelScheduled { get; set; }
    public DateTime CreatedAt { get; set; }
}
