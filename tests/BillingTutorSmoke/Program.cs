using System.Diagnostics;
using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;
using Npgsql;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using SKILLabUs.Persistence;
using SKILLabUs.API.Billing;
using SKILLabUs.API.Controllers;
using SKILLabUs.API.Learning;

if (args.Length != 2 || !ushort.TryParse(args[0], out var port) || !Directory.Exists(args[1]))
    throw new ArgumentException("Run this suite with scripts/test-billing-ai.ps1.");

var database = $"pathwise_billing_ai_{Guid.NewGuid():N}";
var connection = new NpgsqlConnectionStringBuilder
{
    Host = "127.0.0.1", Port = port, Username = "postgres", Database = "postgres"
};
await using (var bootstrap = new NpgsqlConnection(connection.ConnectionString))
{
    await bootstrap.OpenAsync();
    // The name has a fixed prefix and a generated hexadecimal suffix.
    await using var create = new NpgsqlCommand($"CREATE DATABASE {database}", bootstrap);
    await create.ExecuteNonQueryAsync();
}
connection.Database = database;

var settings = new Dictionary<string, string>
{
    ["ConnectionStrings__Default"] = connection.ConnectionString,
    ["Database__ApplyMigrationsOnStartup"] = "true",
    ["Jwt__Secret"] = "local-fixture-secret-not-for-application-use",
    ["Jwt__Issuer"] = "pathwise-smoke",
    ["Jwt__Audience"] = "pathwise-smoke",
    ["Jwt__ExpiryMinutes"] = "20",
    ["Logging__LogLevel__Default"] = "Error",
    ["PracticeJudge__Url"] = "https://judge.example.test",
    ["Razorpay__PlusPlanId"] = "plan_fixture",
    ["Razorpay__KeyId"] = "rzp_test_fixture",
    ["Razorpay__KeySecret"] = "fixture-checkout",
    ["Razorpay__WebhookSecret"] = "fixture-webhook",
    ["PathwisePlus__AmountPaise"] = "14900",
    ["PathwiseAI__ApiKey"] = "fixture-only",
    ["PathwiseAI__Model"] = "fixture-model",
    ["ASPNETCORE_TEST_CONTENTROOT_SKILLABUS_API"] = args[1]
};
foreach (var (key, value) in settings) Environment.SetEnvironmentVariable(key, value);
var gateway = new Provider();
await using var factory = new TestApplication(gateway);
factory.UseKestrel(0);
using var client = factory.CreateClient();

async Task<JsonElement> Call(string path, HttpStatusCode expected, string? token = null, object? body = null)
{
    using var request = new HttpRequestMessage(body is null ? HttpMethod.Get : HttpMethod.Post, path);
    if (token is not null) request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", token);
    if (body is not null) request.Content = JsonContent.Create(body);
    using var response = await client.SendAsync(request);
    var raw = await response.Content.ReadAsStringAsync();
    if (response.StatusCode != expected) throw new Exception($"{path}: expected {expected}, actual {response.StatusCode}: {raw}");
    return raw.Length == 0 ? default : JsonDocument.Parse(raw).RootElement.Clone();
}

static void Check(bool assertion, string label)
{
    if (!assertion) throw new Exception(label);
    Console.WriteLine($"PASS {label}");
}

static string Signed(string value, string secret) =>
    Convert.ToHexString(HMACSHA256.HashData(Encoding.UTF8.GetBytes(secret), Encoding.UTF8.GetBytes(value)));

async Task<string> Student()
{
    const string password = "Billing-test-42!";
    var account = await Call("/api/auth/register", HttpStatusCode.OK, body: new
    { firstName = "Billing", lastName = "Fixture", email = $"{Guid.NewGuid():N}@example.test", password, confirmPassword = password });
    return account.GetProperty("accessToken").GetString()!;
}

async Task Hook(string eventName, bool valid, HttpStatusCode expected, string paymentId = "pay_fixture")
{
    var body = JsonSerializer.Serialize(new { @event = eventName, payload = new
    { payment = new { entity = new { id = paymentId } }, refund = new { entity = new { payment_id = paymentId } } } });
    using var req = new HttpRequestMessage(HttpMethod.Post, "/api/plus/webhook");
    req.Headers.Add("X-Razorpay-Signature", Signed(body, valid ? "fixture-webhook" : "wrong"));
    req.Content = new StringContent(body, Encoding.UTF8, "application/json");
    using var response = await client.SendAsync(req);
    Check(response.StatusCode == expected, $"{eventName} webhook {expected}");
}

await Call("/api/plus", HttpStatusCode.Unauthorized);
await Call("/api/gus/chat", HttpStatusCode.Unauthorized, body: new { message = "hello" });
var student = await Student();
var another = await Student();
await Call("/api/gus/chat", HttpStatusCode.Forbidden, student, new { message = "Review this snippet", mode = "debug" });
var tutor = await Call("/api/gus/chat", HttpStatusCode.OK, student, new { message = "Explain fractions", includeProgress = true });
Check(tutor.GetProperty("reply").GetString() == "Fixture answer.", "free tutor parses a provider response");
await Call("/api/gus/chat", HttpStatusCode.BadRequest, student, new { message = "Invalid input",
    conversationHistory = new[] { new { role = "system", content = "invalid role test" } } });

var one = await Call("/api/plus/orders", HttpStatusCode.OK, student, new { });
var two = await Call("/api/plus/orders", HttpStatusCode.OK, student, new { });
Check(one.GetProperty("id").GetGuid() == two.GetProperty("id").GetGuid() && gateway.OrderCalls == 1,
    "checkout reuses an existing pending order");
Check(one.GetProperty("amountPaise").GetInt32() == 14900, "server controls checkout price");
var endpoint = "/api/plus/orders/" + one.GetProperty("id").GetGuid() + "/verify";
var result = new { paymentId = "pay_fixture", signature = Signed("order_fixture|pay_fixture", "fixture-checkout") };
await Call(endpoint, HttpStatusCode.NotFound, another, result);
await Call(endpoint, HttpStatusCode.BadRequest, student, new { paymentId = "pay_fixture", signature = new string('0', 64) });
var pending = await Call(endpoint, HttpStatusCode.OK, student, result);
Check(pending.GetProperty("state").GetString() == "pending", "authorization alone grants no access");
gateway.Capture = true;
gateway.Amount = 100;
await Call(endpoint, HttpStatusCode.BadRequest, student, result);
gateway.Amount = 14900;
await Hook("payment.captured", false, HttpStatusCode.Unauthorized);
await Task.WhenAll(Hook("payment.captured", true, HttpStatusCode.OK), Call(endpoint, HttpStatusCode.OK, student, result));
var paid = await Call("/api/plus", HttpStatusCode.OK, student);
Check(paid.GetProperty("active").GetBoolean(), "capture activates Plus for the owning student");
Check(!(await Call("/api/plus", HttpStatusCode.OK, another)).GetProperty("active").GetBoolean(), "Plus access cannot cross accounts");
var until = paid.GetProperty("accessUntil").GetString();
await Hook("payment.captured", true, HttpStatusCode.OK);
Check(until == (await Call("/api/plus", HttpStatusCode.OK, student)).GetProperty("accessUntil").GetString(),
    "replayed delivery does not extend access");
await Call("/api/gus/chat", HttpStatusCode.OK, student, new { message = "Explain the error", mode = "debug", code = "let value = 2;" });
Check(gateway.TutorBody.Contains("let value = 2;"), "coding mode includes the submitted snippet");
gateway.Refund = true;
await Hook("refund.processed", true, HttpStatusCode.OK);
Check(!(await Call("/api/plus", HttpStatusCode.OK, student)).GetProperty("active").GetBoolean(), "full refund revokes the pass");
await Call("/api/gus/chat", HttpStatusCode.Forbidden, student, new { message = "Give a hint", mode = "hint" });
gateway.Refund = false;
await Hook("payment.captured", true, HttpStatusCode.OK);
Check(!(await Call("/api/plus", HttpStatusCode.OK, student)).GetProperty("active").GetBoolean(),
    "a delayed capture cannot reactivate refunded access");

var subscription = await Call("/api/plus/subscriptions", HttpStatusCode.OK, another, new { });
var subscriptionId = subscription.GetProperty("id").GetGuid();
Check((await Call("/api/plus/subscriptions", HttpStatusCode.OK, another, new { })).GetProperty("id").GetGuid() == subscriptionId,
    "recurring checkout reuses existing subscription");
await Call($"/api/plus/subscriptions/{subscriptionId}/cancel", HttpStatusCode.NotFound, student, new { });
var paidThrough = DateTimeOffset.UtcNow.AddDays(30).ToUnixTimeSeconds();
async Task SubscriptionEvent(string eventName, long end)
{
    var body = JsonSerializer.Serialize(new { @event = eventName, payload = new
    {
        subscription = new { entity = new { id = "sub_fixture", current_end = end } },
        payment = new { entity = new { id = gateway.SubscriptionPaymentId } }
    } });
    using var request = new HttpRequestMessage(HttpMethod.Post, "/api/plus/subscriptions/webhook");
    request.Headers.Add("X-Razorpay-Signature", Signed(body, "fixture-webhook"));
    request.Content = new StringContent(body, Encoding.UTF8, "application/json");
    using var response = await client.SendAsync(request);
    Check(response.StatusCode == HttpStatusCode.OK, eventName);
}
gateway.SubscriptionStatus = "active";
await SubscriptionEvent("subscription.activated", paidThrough);
Check(!(await Call("/api/plus", HttpStatusCode.OK, another)).GetProperty("active").GetBoolean(),
    "subscription activation alone grants no access");
await SubscriptionEvent("subscription.charged", paidThrough);
await SubscriptionEvent("subscription.charged", paidThrough);
var firstExpiry = (await Call("/api/plus", HttpStatusCode.OK, another)).GetProperty("accessUntil").GetDateTime();
gateway.SubscriptionPaymentId = "pay_renewal";
await SubscriptionEvent("subscription.charged", paidThrough + 86400 * 30);
var renewed = (await Call("/api/plus", HttpStatusCode.OK, another)).GetProperty("accessUntil").GetDateTime();
Check(renewed > firstExpiry, "captured renewal extends access");
gateway.SubscriptionStatus = "pending";
await SubscriptionEvent("subscription.pending", paidThrough + 86400 * 60);
Check((await Call("/api/plus", HttpStatusCode.OK, another)).GetProperty("accessUntil").GetDateTime() == renewed,
    "pending renewal does not extend access");
gateway.SubscriptionStatus = "active";
var cancelled = await Call($"/api/plus/subscriptions/{subscriptionId}/cancel", HttpStatusCode.OK, another, new { });
Check(cancelled.GetProperty("cancelScheduled").GetBoolean(), "recurring cancellation schedules period end");

await Call("/api/practice", HttpStatusCode.Unauthorized);
var catalog = await Call("/api/practice", HttpStatusCode.OK, student);
Check(catalog.GetProperty("executionAvailable").GetBoolean() &&
    !catalog.GetRawText().Contains("hidden", StringComparison.OrdinalIgnoreCase),
    "practice catalog exposes public examples only");
await Call("/api/practice/submissions", HttpStatusCode.BadRequest, student,
    new { problemId = "sum-two", language = "invalid", sourceCode = "print(7)" });

var tutorLimiter = await Student();
gateway.TutorOffline = true;
await Call("/api/gus/chat", HttpStatusCode.ServiceUnavailable, tutorLimiter, new { message = "Synthetic outage check" });
gateway.TutorOffline = false;
for (int count = 1; count < 12; count++)
    await Call("/api/gus/chat", HttpStatusCode.OK, tutorLimiter, new { message = "Synthetic tutor check" });
await Call("/api/gus/chat", HttpStatusCode.TooManyRequests, tutorLimiter, new { message = "Synthetic quota check" });
using (var tutorRequest = JsonDocument.Parse(gateway.TutorBody))
using (var tutorInput = JsonDocument.Parse(tutorRequest.RootElement.GetProperty("input")[0].GetProperty("content").GetString()!))
    Check(tutorInput.RootElement.GetProperty("courseProgress").GetArrayLength() == 0 &&
        !tutorRequest.RootElement.GetProperty("store").GetBoolean(), "tutor outage, quota and default privacy");

var practiceCases = new[]
{
    (student, "python", 3, "Accepted"), (student, "javascript", 4, "Wrong answer"),
    (student, "python", 5, "Time limit exceeded"), (student, "javascript", 6, "Compilation error")
};
foreach (var (learner, language, verdict, expected) in practiceCases)
{
    gateway.JudgeVerdict = verdict;
    var submission = await Call("/api/practice/submissions", HttpStatusCode.Accepted, learner,
        new { problemId = "sum-two", language, sourceCode = "fixture source" });
    var path = "/api/practice/submissions/" + submission.GetProperty("id").GetGuid();
    await Call(path, HttpStatusCode.NotFound, another);
    var practiceResult = await Call(path, HttpStatusCode.OK, learner);
    Check(practiceResult.GetProperty("status").GetString() == expected &&
        practiceResult.GetProperty("caseCount").GetInt32() == 3, $"practice maps {expected}");
}
Check((await Call("/api/practice/submissions", HttpStatusCode.OK, another)).GetArrayLength() == 0,
    "practice history cannot cross accounts");
gateway.JudgeOffline = true;
var failedSubmission = await Call("/api/practice/submissions", HttpStatusCode.Accepted, another,
    new { problemId = "sum-two", language = "python", sourceCode = "fixture source" });
Check(failedSubmission.GetProperty("status").GetString() == "Judge unavailable", "practice handles judge outage");

const string fixturePassword = "Foundation-secret-42!";
var instructorEmail = $"instructor-{Guid.NewGuid():N}@example.test";
var adminEmail = $"admin-{Guid.NewGuid():N}@example.test";
await using (var fixtureDb = new NpgsqlConnection(connection.ConnectionString))
{
    await fixtureDb.OpenAsync();
    foreach (var (email, role) in new[] { (instructorEmail, "Instructor"), (adminEmail, "Admin") })
    {
        await Call("/api/auth/register", HttpStatusCode.OK, body: new
        {
            firstName = role, lastName = "Fixture", email, password = fixturePassword, confirmPassword = fixturePassword
        });
        await using var update = new NpgsqlCommand("""UPDATE "Users" SET "RoleName" = @role WHERE "Email" = @email""", fixtureDb);
        update.Parameters.AddWithValue("role", role);
        update.Parameters.AddWithValue("email", email);
        Check(await update.ExecuteNonQueryAsync() == 1, $"created {role} fixture");
    }
}
var fixtureSuite = Path.GetFullPath(Path.Combine(args[1], "../../../tests/foundation.test.mjs"));
var node = new ProcessStartInfo("node") { UseShellExecute = false };
node.ArgumentList.Add("--test");
node.ArgumentList.Add(fixtureSuite);
node.Environment["PATHWISE_MOCK_AI"] = "1";
node.Environment["PATHWISE_TEST_API"] = client.BaseAddress!.ToString();
node.Environment["PATHWISE_TEST_INSTRUCTOR_EMAIL"] = instructorEmail;
node.Environment["PATHWISE_TEST_ADMIN_EMAIL"] = adminEmail;
node.Environment["PATHWISE_TEST_FIXTURE_PASSWORD"] = fixturePassword;
using var foundation = Process.Start(node) ?? throw new InvalidOperationException("Could not start the foundation suite.");
await foundation.WaitForExitAsync();
Check(foundation.ExitCode == 0, "foundation suite");
if (Environment.GetEnvironmentVariable("PATHWISE_PLAYWRIGHT") is { Length: > 0 })
{
    node.ArgumentList[0] = Path.Combine(Path.GetDirectoryName(fixtureSuite)!, "browser-smoke.mjs");
    node.ArgumentList.RemoveAt(1);
    using var browser = Process.Start(node) ?? throw new InvalidOperationException("Could not start the browser suite.");
    await browser.WaitForExitAsync();
    Check(browser.ExitCode == 0, "browser suite");
}

var instructorToken = (await Call("/api/auth/login", HttpStatusCode.OK, body: new
    { email = instructorEmail, password = fixturePassword })).GetProperty("accessToken").GetString()!;
var paidCourse = await Call("/api/instructor/courses", HttpStatusCode.Created, instructorToken,
    new { courseTitle = "Paid fixture", category = "Mathematics", difficultyLevel = "Beginner", price = 249 });
var paidCourseId = paidCourse.GetProperty("id").GetInt32();
using (var publish = new HttpRequestMessage(HttpMethod.Patch, $"/api/instructor/courses/{paidCourseId}/publish"))
{
    publish.Headers.Authorization = new AuthenticationHeaderValue("Bearer", instructorToken);
    using var response = await client.SendAsync(publish);
    Check(response.StatusCode == HttpStatusCode.NoContent, "published paid course");
}
var courseStatus = $"/api/plus?courseId={paidCourseId}";
using (var enroll = new HttpRequestMessage(HttpMethod.Post, $"/api/courses/{paidCourseId}/enroll"))
{
    enroll.Headers.Authorization = new AuthenticationHeaderValue("Bearer", student);
    using var response = await client.SendAsync(enroll);
    Check(response.StatusCode == HttpStatusCode.PaymentRequired, "paid course rejects direct enrollment");
}
gateway.PaidCourse = true;
var courseOrder = await Call($"/api/plus/orders?courseId={paidCourseId}", HttpStatusCode.OK, student, new { });
Check(courseOrder.GetProperty("amountPaise").GetInt32() == 24900, "course checkout uses the server price");
gateway.Capture = true;
await Hook("payment.captured", true, HttpStatusCode.OK, "pay_course");
Check((await Call(courseStatus, HttpStatusCode.OK, student)).GetProperty("active").GetBoolean(), "capture grants course access");
Check(!(await Call(courseStatus, HttpStatusCode.OK, another)).GetProperty("active").GetBoolean(), "course access is isolated");
Check(!(await Call("/api/plus", HttpStatusCode.OK, student)).GetProperty("active").GetBoolean(), "course access does not grant Plus");
gateway.Refund = true;
await Hook("refund.processed", true, HttpStatusCode.OK, "pay_course");
Check(!(await Call(courseStatus, HttpStatusCode.OK, student)).GetProperty("active").GetBoolean(), "full refund revokes course access");

using (var scope = factory.Services.CreateScope())
{
    var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    // Exercise the prior schema with disposable fixture records while retaining only legacy pass orders.
    await context.PlusOrders.Where(row => row.AccessDays == 0).ExecuteDeleteAsync();
    var courses = await context.Courses.OrderBy(row => row.Id).Select(row => row.Id).ToArrayAsync();
    var attempts = await context.QuizAttempts.OrderBy(row => row.Id).Select(row => row.Id).ToArrayAsync();
    var uploads = await context.StoredUploads.CountAsync();
    var orders = await context.PlusOrders.OrderBy(row => row.Id).Select(row => row.Id).ToArrayAsync();
    Check(courses.Length > 0 && attempts.Length > 0 && uploads > 0 && orders.Length > 0, "populated migration fixture");
    await context.GetService<IMigrator>().MigrateAsync("20261222062130_PathwisePlusOrders");
    await context.Database.MigrateAsync();
    Check(Enumerable.SequenceEqual(courses, await context.Courses.OrderBy(row => row.Id).Select(row => row.Id).ToArrayAsync()) &&
        Enumerable.SequenceEqual(attempts, await context.QuizAttempts.OrderBy(row => row.Id).Select(row => row.Id).ToArrayAsync()) &&
        uploads == await context.StoredUploads.CountAsync() &&
        Enumerable.SequenceEqual(orders, await context.PlusOrders.OrderBy(row => row.Id).Select(row => row.Id).ToArrayAsync()),
        "upgrade preserves populated legacy courses, attempts, uploads and Plus orders");
}

sealed class TestApplication(Provider gateway) : WebApplicationFactory<PlusController>
{
    protected override void ConfigureWebHost(IWebHostBuilder builder) => builder.ConfigureServices(services =>
    {
        services.AddHttpClient<PracticeJudge>().ConfigurePrimaryHttpMessageHandler(() => new Provider(gateway));
        services.AddHttpClient<RazorpayGateway>().ConfigurePrimaryHttpMessageHandler(() => gateway);
        services.AddHttpClient<OpenAiTutor>().ConfigurePrimaryHttpMessageHandler(() => new Provider(gateway));
    });
}

sealed class Provider(Provider? shared = null) : HttpMessageHandler
{
    public int OrderCalls;
    public int Amount = 14900;
    public bool Capture;
    public bool Refund;
    public string SubscriptionStatus = "created";
    public string SubscriptionPaymentId = "pay_subscription";
    public bool PaidCourse;
    public int JudgeVerdict;
    public bool JudgeOffline;
    public bool TutorOffline;
    public string TutorBody = "";
    protected override async Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken ct)
    {
        object result;
        if (request.RequestUri!.Host == "judge.example.test")
        {
            var fixture = shared!;
            if (fixture.JudgeOffline) return new HttpResponseMessage(HttpStatusCode.ServiceUnavailable);
            if (request.Method == HttpMethod.Post)
            {
                var submission = await request.Content!.ReadFromJsonAsync<JsonElement>(ct);
                if (submission.GetProperty("enable_network").GetBoolean() ||
                    submission.GetProperty("cpu_time_limit").GetInt32() != 2 ||
                    submission.GetProperty("memory_limit").GetInt32() != 128000 ||
                    submission.GetProperty("language_id").GetInt32() is not (63 or 71))
                    throw new InvalidOperationException("Unexpected judge request settings.");
                result = new { token = Guid.NewGuid().ToString("N") };
            }
            else result = new { status = new { id = fixture.JudgeVerdict } };
        }
        else if (request.RequestUri.Host == "api.openai.com")
        {
            if ((shared ?? this).TutorOffline) return new HttpResponseMessage(HttpStatusCode.ServiceUnavailable);
            (shared ?? this).TutorBody = await request.Content!.ReadAsStringAsync(ct);
            result = new { output = new[] { new { type = "message", content = new[] { new { type = "output_text", text = "Fixture answer." } } } } };
        }
        else if (request.RequestUri.AbsolutePath.EndsWith("/plans/plan_fixture"))
        {
            result = new { period = "monthly", interval = 1, item = new { amount = 14900, currency = "INR" } };
        }
        else if (request.RequestUri.AbsolutePath.Contains("/subscriptions"))
        {
            result = new { id = "sub_fixture", plan_id = "plan_fixture", short_url = "https://rzp.io/i/fixture",
                status = SubscriptionStatus };
        }
        else if (request.RequestUri.AbsolutePath.EndsWith("/" + SubscriptionPaymentId))
        {
            result = new { id = SubscriptionPaymentId, order_id = "order_" + SubscriptionPaymentId[4..], amount = 14900,
                currency = "INR", status = "captured", captured = true, amount_refunded = 0 };
        }
        else if (request.RequestUri.AbsolutePath.EndsWith("/orders"))
        {
            Interlocked.Increment(ref OrderCalls);
            result = new { id = PaidCourse ? "order_course" : "order_fixture", amount = PaidCourse ? 24900 : 14900, currency = "INR" };
        }
        else
        {
            result = new { id = PaidCourse ? "pay_course" : "pay_fixture", order_id = PaidCourse ? "order_course" : "order_fixture", amount = PaidCourse ? 24900 : Amount, currency = "INR",
                status = Refund ? "refunded" : Capture ? "captured" : "authorized", captured = Capture,
                amount_refunded = Refund ? (PaidCourse ? 24900 : Amount) : 0 };
        }
        return new HttpResponseMessage(HttpStatusCode.OK) { Content = JsonContent.Create(result) };
    }
}



