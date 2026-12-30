namespace SKILLabUs.Domain.Entities;

public sealed class PlusOrder
{
    public Guid Id { get; set; }
    public int UserId { get; set; }
    public int? CourseId { get; set; }
    public string GatewayKeyId { get; set; } = "";
    public string GatewayOrderId { get; set; } = "";
    public string? GatewayPaymentId { get; set; }
    public int AmountPaise { get; set; }
    public int AccessDays { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? PaidAt { get; set; }
    public DateTime? AccessUntil { get; set; }
    public DateTime? RefundedAt { get; set; }
}
