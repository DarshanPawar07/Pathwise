using System.Text;
using System.Text.Json;

namespace SKILLabUs.API.Learning;

public sealed class PracticeJudge(HttpClient http, IConfiguration config)
{
    private Uri? Endpoint => Uri.TryCreate(config["PracticeJudge:Url"]?.TrimEnd('/') + "/", UriKind.Absolute, out var uri)
        && uri.Scheme == Uri.UriSchemeHttps && string.IsNullOrEmpty(uri.UserInfo)
        && string.IsNullOrEmpty(uri.Query) && string.IsNullOrEmpty(uri.Fragment) ? uri : null;

    public bool IsConfigured => Endpoint is not null;

    public async Task<string> Queue(int language, string source, string input, string expected, CancellationToken ct)
    {
        using var request = Request(HttpMethod.Post, "submissions?base64_encoded=true&wait=false");
        request.Content = JsonContent.Create(new
        {
            language_id = language, source_code = Encode(source), stdin = Encode(input),
            expected_output = Encode(expected), enable_network = false, cpu_time_limit = 2,
            wall_time_limit = 5, memory_limit = 128000, max_file_size = 128
        });
        using var response = await http.SendAsync(request, ct);
        response.EnsureSuccessStatusCode();
        using var json = await response.Content.ReadFromJsonAsync<JsonDocument>(ct);
        return json?.RootElement.GetProperty("token").GetString()
            ?? throw new JsonException("Missing judge token.");
    }

    public async Task<int> Status(string token, CancellationToken ct)
    {
        using var request = Request(HttpMethod.Get, $"submissions/{Uri.EscapeDataString(token)}?fields=status");
        using var response = await http.SendAsync(request, ct);
        response.EnsureSuccessStatusCode();
        using var json = await response.Content.ReadFromJsonAsync<JsonDocument>(ct);
        return json?.RootElement.GetProperty("status").GetProperty("id").GetInt32()
            ?? throw new JsonException("Missing judge status.");
    }

    private HttpRequestMessage Request(HttpMethod method, string path)
    {
        var request = new HttpRequestMessage(method, new Uri(Endpoint ?? throw new InvalidOperationException("Judge is not configured."), path));
        if (config["PracticeJudge:Token"] is { Length: > 0 } token)
            request.Headers.Add("X-Auth-Token", token);
        return request;
    }

    private static string Encode(string value) => Convert.ToBase64String(Encoding.UTF8.GetBytes(value));
}
