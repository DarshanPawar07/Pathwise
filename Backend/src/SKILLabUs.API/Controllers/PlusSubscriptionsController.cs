using System.Security.Claims;
using System.Text.Json;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using SKILLabUs.API.Billing;
using SKILLabUs.API.Learning;
using SKILLabUs.Domain.Entities;
using SKILLabUs.Persistence;

namespace SKILLabUs.API.Controllers;

[ApiController]
[Authorize(Roles = "Student")]
[Route("api/plus/subscriptions")]
public sealed class PlusSubscriptionsController(AppDbContext db, RazorpayGateway gateway, OpenAiTutor tutor,
    IConfiguration config, ILogger<PlusSubscriptionsController> logger) : ControllerBase
{
    private int StudentId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
    private string? PlanId => config["Razorpay:PlusPlanId"];
    private int Cycles => config.GetValue<int>("Razorpay:PlusCycles", 12);
    private bool Available => gateway.IsConfigured && tutor.IsConfigured && ValidId(PlanId, "plan_") && Cycles is >= 1 and <= 12;
    private static readonly string[] Terminal = ["cancelled", "completed", "expired"];

    [HttpGet]
    public async Task<IActionResult> Get(CancellationToken ct)
    {
        var row = await Own().OrderByDescending(item => item.CreatedAt).FirstOrDefaultAsync(ct);
        return Ok(new { available = Available, subscription = row is null ? null : View(row) });
    }

    [HttpPost]
    [EnableRateLimiting("checkout")]
    public async Task<IActionResult> Start(CancellationToken ct)
    {
        if (!Available) return Unavailable();
        await using var tx = await db.Database.BeginTransactionAsync(ct);
        await Lock(StudentId, ct);

        var row = await Own().Where(item => !Terminal.Contains(item.Status)).FirstOrDefaultAsync(ct);
        if (row is not null) return Ok(View(row));
        if (await RazorpayGateway.AccessUntil(db, StudentId, gateway.KeyId, ct) > DateTime.UtcNow)
            return Conflict(new { message = "Start a subscription after your existing Plus access expires." });

        try
        {
            var plan = await gateway.SubscriptionRequest(HttpMethod.Get, $"plans/{PlanId}", null, ct);
            var item = plan.GetProperty("item");
            var amount = item.GetProperty("amount").GetInt32();
            if (item.GetProperty("currency").GetString() != "INR" || amount < 100 ||
                plan.GetProperty("period").GetString() != "monthly" || plan.GetProperty("interval").GetInt32() != 1)
                return BadRequest(new { message = "Configure an INR monthly Razorpay plan." });

            var created = await gateway.SubscriptionRequest(HttpMethod.Post, "subscriptions",
                new { plan_id = PlanId, total_count = Cycles, quantity = 1, customer_notify = true,
                    expire_by = DateTimeOffset.UtcNow.AddDays(1).ToUnixTimeSeconds() }, ct);
            var providerId = created.GetProperty("id").GetString();
            var url = created.GetProperty("short_url").GetString();
            if (!ValidId(providerId, "sub_") || !ValidCheckoutUrl(url) || created.GetProperty("plan_id").GetString() != PlanId)
                return Unavailable();
            row = new PlusSubscription { Id = Guid.NewGuid(), UserId = StudentId, KeyId = gateway.KeyId,
                ProviderId = providerId!, PlanId = PlanId!, CheckoutUrl = url!, AmountPaise = amount,
                TotalCount = Cycles, CreatedAt = DateTime.UtcNow };
            db.PlusSubscriptions.Add(row);
            await db.SaveChangesAsync(ct);
            await tx.CommitAsync(ct);
            return Ok(View(row));
        }
        catch (Exception error) when (ProviderError(error, ct)) { return Unavailable(); }
    }

    [HttpPost("{id:guid}/cancel")]
    [EnableRateLimiting("checkout")]
    public async Task<IActionResult> Cancel(Guid id, CancellationToken ct)
    {
        if (!gateway.IsConfigured) return Unavailable();
        await using var tx = await db.Database.BeginTransactionAsync(ct);
        await Lock(StudentId, ct);
        var row = await Own().SingleOrDefaultAsync(item => item.Id == id, ct);
        if (row is null) return NotFound();
        if (Terminal.Contains(row.Status) || row.CancelScheduled) return Ok(View(row));
        try
        {
            var atCycleEnd = row.Status is "active" or "pending" or "halted" or "paused";
            var response = await gateway.SubscriptionRequest(HttpMethod.Post, $"subscriptions/{row.ProviderId}/cancel",
                new { cancel_at_cycle_end = atCycleEnd }, ct);
            row.Status = response.GetProperty("status").GetString() ?? row.Status;
            row.CancelScheduled = atCycleEnd && !Terminal.Contains(row.Status);
            await db.SaveChangesAsync(ct);
            await tx.CommitAsync(ct);
            return Ok(View(row));
        }
        catch (Exception error) when (ProviderError(error, ct)) { return Unavailable(); }
    }

    [AllowAnonymous]
    [HttpPost("webhook")]
    [RequestSizeLimit(65536)]
    public async Task<IActionResult> Webhook(CancellationToken ct)
    {
        if (!gateway.IsConfigured) return Unavailable();
        using var stream = new MemoryStream();
        await Request.Body.CopyToAsync(stream, ct);
        if (!gateway.VerifyWebhook(stream.ToArray(), Request.Headers["X-Razorpay-Signature"].ToString()))
            return Unauthorized();
        try
        {
            using var payload = JsonDocument.Parse(stream.ToArray());
            var eventName = payload.RootElement.GetProperty("event").GetString();
            if (eventName is null || !eventName.StartsWith("subscription.", StringComparison.Ordinal)) return Ok();
            var entities = payload.RootElement.GetProperty("payload");
            var snapshot = entities.GetProperty("subscription").GetProperty("entity");
            var id = snapshot.GetProperty("id").GetString();
            var found = await db.PlusSubscriptions.AsNoTracking().SingleOrDefaultAsync(item =>
                item.ProviderId == id && item.KeyId == gateway.KeyId, ct);
            if (found is null) return Ok();

            await using var tx = await db.Database.BeginTransactionAsync(ct);
            await Lock(found.UserId, ct);
            var row = await db.PlusSubscriptions.SingleAsync(item => item.Id == found.Id, ct);
            var current = await gateway.SubscriptionRequest(HttpMethod.Get, $"subscriptions/{row.ProviderId}", null, ct);
            if (current.GetProperty("plan_id").GetString() != row.PlanId) return BadRequest();
            row.Status = current.GetProperty("status").GetString() ?? row.Status;
            if (Terminal.Contains(row.Status)) row.CancelScheduled = false;

            if (eventName == "subscription.charged")
            {
                var paymentId = entities.GetProperty("payment").GetProperty("entity").GetProperty("id").GetString();
                var end = snapshot.GetProperty("current_end").GetInt64();
                if (!ValidId(paymentId, "pay_") || end <= 0 || end > 253402300799) return BadRequest();
                var payment = await gateway.FetchPayment(paymentId!, ct);
                if (payment.Id != paymentId || payment.Amount != row.AmountPaise || payment.Currency != "INR" ||
                    !ValidId(payment.OrderId, "order_")) return BadRequest();
                if (!payment.Captured && payment.Status != "refunded") return Unavailable();
                var exists = await db.PlusOrders.AnyAsync(order => order.GatewayPaymentId == paymentId ||
                    order.GatewayOrderId == payment.OrderId, ct);
                if (!exists)
                {
                    var now = DateTime.UtcNow;
                    db.PlusOrders.Add(new PlusOrder { Id = Guid.NewGuid(), UserId = row.UserId, GatewayKeyId = row.KeyId,
                        GatewayOrderId = payment.OrderId, GatewayPaymentId = payment.Id, AmountPaise = payment.Amount,
                        CreatedAt = now, PaidAt = now, AccessUntil = DateTimeOffset.FromUnixTimeSeconds(end).UtcDateTime,
                        RefundedAt = payment.Status == "refunded" || payment.AmountRefunded >= payment.Amount ? now : null });
                }
            }

            await db.SaveChangesAsync(ct);
            await tx.CommitAsync(ct);
            return Ok();
        }
        catch (Exception error) when (ProviderError(error, ct))
        {
            logger.LogWarning("Subscription webhook processing failed: {Type}", error.GetType().Name);
            return Unavailable();
        }
    }

    private IQueryable<PlusSubscription> Own() =>
        db.PlusSubscriptions.Where(row => row.UserId == StudentId && row.KeyId == gateway.KeyId);
    private Task Lock(int student, CancellationToken ct) =>
        db.Database.ExecuteSqlInterpolatedAsync($"SELECT pg_advisory_xact_lock(12832, {student})", ct);
    private static bool ValidId(string? value, string prefix) => value is { Length: > 5 and <= 80 } &&
        value.StartsWith(prefix, StringComparison.Ordinal) && value.Skip(prefix.Length).All(char.IsAsciiLetterOrDigit);
    private static bool ValidCheckoutUrl(string? value) => Uri.TryCreate(value, UriKind.Absolute, out var url) &&
        url.Scheme == Uri.UriSchemeHttps && url.IdnHost is "rzp.io" or "razorpay.com" or "checkout.razorpay.com";
    private static bool ProviderError(Exception error, CancellationToken ct) =>
        !ct.IsCancellationRequested && error is HttpRequestException or JsonException or KeyNotFoundException or InvalidOperationException or OperationCanceledException;
    private ObjectResult Unavailable() => StatusCode(503, new { message = "Razorpay subscriptions are currently unavailable." });
    private static object View(PlusSubscription row) => new { row.Id, row.Status, row.CancelScheduled,
        row.AmountPaise, row.TotalCount, checkoutUrl = row.Status == "created" ? row.CheckoutUrl : null };
}
