using System.ComponentModel.DataAnnotations;
using System.Security.Claims;
using System.Text.Json;
using System.Text.RegularExpressions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using SKILLabUs.API.Billing;
using SKILLabUs.Domain.Entities;
using SKILLabUs.Persistence;
using SKILLabUs.API.Learning;

namespace SKILLabUs.API.Controllers;

[ApiController]
[Authorize(Roles = "Student")]
[Route("api/plus")]
public sealed class PlusController(AppDbContext db, RazorpayGateway gateway, OpenAiTutor tutor, ILogger<PlusController> logger) : ControllerBase
{
    private int StudentId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [HttpGet]
    public async Task<IActionResult> Status([FromQuery] int? courseId, CancellationToken ct)
    {
        var accessUntil = await RazorpayGateway.AccessUntil(db, StudentId, gateway.KeyId, ct);
        var orders = await db.PlusOrders.AsNoTracking()
            .Where(row => row.UserId == StudentId && row.GatewayKeyId == gateway.KeyId && row.CourseId == courseId)
            .OrderByDescending(row => row.CreatedAt).Take(10)
            .Select(row => new { row.Id, row.AmountPaise, row.CreatedAt, row.PaidAt, row.RefundedAt })
            .ToListAsync(ct);
        if (courseId is int id)
        {
            var course = await db.Courses.AsNoTracking().Where(row => row.Id == id && row.IsPublished)
                .Select(row => new { row.CourseTitle, row.Price }).SingleOrDefaultAsync(ct);
            if (course is null) return NotFound();
            var amountPaise = ToPaise(course.Price);
            var enrolled = await db.Enrollments.AnyAsync(row => row.UserId == StudentId && row.CourseId == id, ct);
            return Ok(new { course.CourseTitle, amountPaise, active = enrolled,
                checkoutAvailable = gateway.IsConfigured && amountPaise > 0, orders });
        }
        return Ok(new { gateway.AmountPaise, gateway.AccessDays, checkoutAvailable = gateway.CanCheckout && tutor.IsConfigured,
            accessUntil, active = accessUntil > DateTime.UtcNow, orders });
    }

    [HttpPost("orders")]
    [EnableRateLimiting("checkout")]
    public async Task<IActionResult> CreateOrder([FromQuery] int? courseId, CancellationToken ct)
    {
        if (!gateway.IsConfigured || (courseId is null && (!gateway.CanCheckout || !tutor.IsConfigured)))
            return Unavailable("Checkout is not configured.");
        await using var transaction = await db.Database.BeginTransactionAsync(ct);
        await LockStudent(StudentId, ct);
        var now = DateTime.UtcNow;
        var amount = gateway.AmountPaise;
        var days = gateway.AccessDays;
        if (courseId is int id)
        {
            var course = await db.Courses.AsNoTracking().Where(row => row.Id == id && row.IsPublished)
                .Select(row => new { row.Price }).SingleOrDefaultAsync(ct);
            if (course is null) return NotFound();
            amount = ToPaise(course.Price);
            days = 0;
            if (amount == 0) return BadRequest(new { message = "This course has no valid purchase price." });
            if (await db.Enrollments.AnyAsync(row => row.UserId == StudentId && row.CourseId == id, ct))
                return Conflict(new { message = "You already have access to this course." });
        }
        if (courseId is null && await RazorpayGateway.AccessUntil(db, StudentId, gateway.KeyId, ct) > now)
            return Conflict(new { message = "Your Plus pass is already active." });
        var order = await db.PlusOrders.OrderByDescending(row => row.CreatedAt)
            .FirstOrDefaultAsync(row => row.UserId == StudentId && row.GatewayKeyId == gateway.KeyId &&
                row.PaidAt == null && row.RefundedAt == null && row.CreatedAt > now.AddHours(-24) &&
                row.CourseId == courseId && row.AmountPaise == amount && row.AccessDays == days, ct);
        if (order is null)
        {
            order = new PlusOrder { Id = Guid.NewGuid(), UserId = StudentId, GatewayKeyId = gateway.KeyId,
                AmountPaise = amount, AccessDays = days, CourseId = courseId, CreatedAt = now };
            RazorpayGateway.GatewayOrder created;
            try { created = await gateway.CreateOrder(order.Id, order.AmountPaise, ct); }
            catch (Exception error) when (IsGatewayError(error, ct))
            {
                logger.LogWarning("Razorpay order creation failed: {Type}", error.GetType().Name);
                return Unavailable("Razorpay checkout is temporarily unavailable.");
            }
            if (!ValidId(created.Id, "order") || created.Amount != order.AmountPaise || created.Currency != "INR")
                return Unavailable("Razorpay returned an unexpected order.");
            order.GatewayOrderId = created.Id;
            db.PlusOrders.Add(order);
            await db.SaveChangesAsync(ct);
        }
        await transaction.CommitAsync(ct);
        return Ok(new { order.Id, orderId = order.GatewayOrderId, keyId = gateway.KeyId, order.AmountPaise, currency = "INR" });
    }

    [HttpPost("orders/{id:guid}/verify")]
    [EnableRateLimiting("checkout")]
    public async Task<IActionResult> Verify(Guid id, CheckoutResult input, CancellationToken ct)
    {
        var order = await db.PlusOrders.AsNoTracking().SingleOrDefaultAsync(row => row.Id == id &&
            row.UserId == StudentId && row.GatewayKeyId == gateway.KeyId, ct);
        if (order is null) return NotFound();
        if (!gateway.IsConfigured) return Unavailable("Plus checkout is not configured.");
        if (!ValidId(input.PaymentId, "pay") || !gateway.VerifyCheckout(order.GatewayOrderId, input.PaymentId, input.Signature))
            return BadRequest(new { message = "Payment verification failed." });

        try
        {
            var payment = await gateway.FetchPayment(input.PaymentId, ct);
            if (payment.Id != input.PaymentId || !Matches(order, payment)) return BadRequest();
            var state = await ApplyPayment(order, payment, ct);
            return Ok(new { state });
        }
        catch (Exception error) when (IsGatewayError(error, ct))
        {
            logger.LogWarning("Razorpay payment verification failed: {Type}", error.GetType().Name);
            return Unavailable("Payment confirmation is temporarily unavailable. If charged, check your Plus status before retrying.");
        }
    }

    [AllowAnonymous]
    [HttpPost("webhook")]
    [RequestSizeLimit(65536)]
    public async Task<IActionResult> Webhook(CancellationToken ct)
    {
        if (!gateway.IsConfigured) return Unavailable("Razorpay is not configured.");
        using var body = new MemoryStream();
        await Request.Body.CopyToAsync(body, ct);
        if (!gateway.VerifyWebhook(body.ToArray(), Request.Headers["X-Razorpay-Signature"].ToString()))
            return Unauthorized();

        try
        {
            using var payload = JsonDocument.Parse(body.ToArray());
            var root = payload.RootElement;
            var eventName = root.GetProperty("event").GetString();
            if (eventName is not ("payment.captured" or "refund.processed")) return Ok();
            var entry = root.GetProperty("payload");
            var paymentId = eventName == "payment.captured"
                ? entry.GetProperty("payment").GetProperty("entity").GetProperty("id").GetString()
                : entry.GetProperty("refund").GetProperty("entity").GetProperty("payment_id").GetString();
            if (!ValidId(paymentId, "pay")) return BadRequest();

            var payment = await gateway.FetchPayment(paymentId!, ct);
            var order = await db.PlusOrders.AsNoTracking().SingleOrDefaultAsync(row =>
                row.GatewayOrderId == payment.OrderId && row.GatewayKeyId == gateway.KeyId, ct);
            if (order is not null && payment.Id == paymentId && Matches(order, payment))
            {
                if (eventName == "refund.processed" && payment.AmountRefunded == 0)
                    return Unavailable("Waiting for Razorpay refund confirmation.");
                await ApplyPayment(order, payment, ct);
            }
            return Ok();
        }
        catch (KeyNotFoundException) { return BadRequest(); }
        catch (Exception error) when (IsGatewayError(error, ct))
        {
            logger.LogWarning("Razorpay webhook processing failed: {Type}", error.GetType().Name);
            return Unavailable("Payment webhook could not be processed.");
        }
    }

    private async Task<string> ApplyPayment(PlusOrder observed, RazorpayGateway.GatewayPayment payment, CancellationToken ct)
    {
        await using var transaction = await db.Database.BeginTransactionAsync(ct);
        await LockStudent(observed.UserId, ct);
        var order = await db.PlusOrders.SingleAsync(row => row.Id == observed.Id, ct);
        if (order.GatewayPaymentId is not null && order.GatewayPaymentId != payment.Id) return "pending";
        var now = DateTime.UtcNow;
        if (payment.AmountRefunded >= order.AmountPaise || payment.Status == "refunded")
        {
            order.GatewayPaymentId = payment.Id;
            order.RefundedAt ??= now;
            if (order.CourseId is int refundedCourse && order.PaidAt != null &&
                !await db.PlusOrders.AnyAsync(other => other.Id != order.Id && other.CourseId == refundedCourse &&
                    other.UserId == order.UserId && other.GatewayKeyId == order.GatewayKeyId &&
                    other.PaidAt != null && other.RefundedAt == null, ct))
            {
                var enrollment = await db.Enrollments.SingleOrDefaultAsync(row =>
                    row.CourseId == refundedCourse && row.UserId == order.UserId, ct);
                if (enrollment is not null) enrollment.Status = "PaymentRevoked";
            }
        }
        else if (payment.Captured && payment.Status == "captured" && order.PaidAt is null && order.RefundedAt is null)
        {
            order.GatewayPaymentId = payment.Id;
            order.PaidAt = now;
            if (order.CourseId is int purchasedCourse)
            {
                var enrollment = await db.Enrollments.IgnoreQueryFilters().SingleOrDefaultAsync(row =>
                    row.CourseId == purchasedCourse && row.UserId == order.UserId, ct);
                if (enrollment is not null)
                    enrollment.Status = "Active";
                else if (await db.Courses.AnyAsync(row => row.Id == purchasedCourse, ct))
                    db.Enrollments.Add(new Enrollment { CourseId = purchasedCourse, UserId = order.UserId, EnrollmentDate = now });
            }
            else
                order.AccessUntil = now.AddDays(order.AccessDays);
        }

        await db.SaveChangesAsync(ct);
        await transaction.CommitAsync(ct);
        return order.RefundedAt != null ? "refunded" : order.PaidAt != null ? "paid" : "pending";
    }

    private static int ToPaise(decimal? price)
    {
        if (price is not decimal rupees || rupees < 1 || rupees > int.MaxValue / 100m)
            return 0;
        var paise = rupees * 100m;
        return decimal.Truncate(paise) == paise ? (int)paise : 0;
    }

    private Task LockStudent(int id, CancellationToken ct) =>
        db.Database.ExecuteSqlInterpolatedAsync($"SELECT pg_advisory_xact_lock(12832, {id})", ct);

    private static bool Matches(PlusOrder order, RazorpayGateway.GatewayPayment payment) =>
        payment.OrderId == order.GatewayOrderId && payment.Amount == order.AmountPaise && payment.Currency == "INR";
    private static bool ValidId(string? value, string prefix) =>
        value is { Length: <= 80 } && Regex.IsMatch(value, $"^{prefix}_[A-Za-z0-9]+$");
    private static bool IsGatewayError(Exception error, CancellationToken ct) =>
        error is HttpRequestException or JsonException || (error is OperationCanceledException && !ct.IsCancellationRequested);
    private ObjectResult Unavailable(string message) => StatusCode(503, new { message });

    public sealed record CheckoutResult([Required, StringLength(80)] string PaymentId,
        [Required, StringLength(64, MinimumLength = 64)] string Signature);
}
