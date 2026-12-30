using System.Net.Http.Headers;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json.Serialization;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using SKILLabUs.Persistence;

namespace SKILLabUs.API.Billing;

public sealed class RazorpayGateway(HttpClient http, IConfiguration config)
{
    public string KeyId => config["Razorpay:KeyId"] ?? "";
    private string KeySecret => config["Razorpay:KeySecret"] ?? "";
    private string WebhookSecret => config["Razorpay:WebhookSecret"] ?? "";
    public bool IsConfigured => KeyId.Length > 0 && KeySecret.Length > 0 && WebhookSecret.Length > 0;
    public int AmountPaise => config.GetValue<int>("PathwisePlus:AmountPaise");
    public int AccessDays => config.GetValue<int>("PathwisePlus:AccessDays", 30);
    public bool CanCheckout => IsConfigured && AmountPaise >= 100 && AccessDays is >= 1 and <= 366;

    public bool VerifyCheckout(string orderId, string paymentId, string signature) =>
        Verify(Encoding.UTF8.GetBytes($"{orderId}|{paymentId}"), signature, KeySecret);

    public bool VerifyWebhook(byte[] body, string signature) => Verify(body, signature, WebhookSecret);

    private static bool Verify(byte[] data, string signature, string secret)
    {
        if (secret.Length == 0 || signature.Length != 64) return false;
        byte[] provided;
        try { provided = Convert.FromHexString(signature); }
        catch (FormatException) { return false; }
        return CryptographicOperations.FixedTimeEquals(
            HMACSHA256.HashData(Encoding.UTF8.GetBytes(secret), data), provided);
    }

    public async Task<GatewayOrder> CreateOrder(Guid receipt, int amount, CancellationToken ct)
    {
        using var request = CreateRequest(HttpMethod.Post, "orders");
        request.Content = JsonContent.Create(new { amount, currency = "INR", receipt = receipt.ToString("N"), partial_payment = false });
        using var response = await http.SendAsync(request, ct);
        response.EnsureSuccessStatusCode();
        return await response.Content.ReadFromJsonAsync<GatewayOrder>(ct)
            ?? throw new InvalidOperationException("Razorpay returned an empty order.");
    }

    public async Task<GatewayPayment> FetchPayment(string paymentId, CancellationToken ct)
    {
        using var request = CreateRequest(HttpMethod.Get, $"payments/{Uri.EscapeDataString(paymentId)}");
        using var response = await http.SendAsync(request, ct);
        response.EnsureSuccessStatusCode();
        return await response.Content.ReadFromJsonAsync<GatewayPayment>(ct)
            ?? throw new InvalidOperationException("Razorpay returned an empty payment.");
    }

    public async Task<JsonElement> SubscriptionRequest(HttpMethod method, string path, object? data, CancellationToken ct)
    {
        using var request = CreateRequest(method, path);
        if (data is not null) request.Content = JsonContent.Create(data);
        using var response = await http.SendAsync(request, ct);
        response.EnsureSuccessStatusCode();
        return await response.Content.ReadFromJsonAsync<JsonElement>(ct);
    }

    private HttpRequestMessage CreateRequest(HttpMethod method, string path)
    {
        var request = new HttpRequestMessage(method, path);
        request.Headers.Authorization = new AuthenticationHeaderValue("Basic",
            Convert.ToBase64String(Encoding.UTF8.GetBytes($"{KeyId}:{KeySecret}")));
        return request;
    }

    public static Task<DateTime?> AccessUntil(AppDbContext db, int userId, string keyId, CancellationToken ct) =>
        db.PlusOrders.Where(order => order.UserId == userId && order.GatewayKeyId == keyId &&
            order.PaidAt != null && order.RefundedAt == null).MaxAsync(order => order.AccessUntil, ct);

    public sealed record GatewayOrder(string Id, int Amount, string Currency);
    public sealed record GatewayPayment(string Id, [property: JsonPropertyName("order_id")] string OrderId,
        int Amount, string Currency, string Status, bool Captured,
        [property: JsonPropertyName("amount_refunded")] int AmountRefunded);
}
