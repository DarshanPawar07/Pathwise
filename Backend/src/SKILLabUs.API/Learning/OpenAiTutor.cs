using System.Net.Http.Headers;
using System.Text.Json;

namespace SKILLabUs.API.Learning;

public sealed class OpenAiTutor(HttpClient http, IConfiguration config)
{
    private string? ApiKey => config["PathwiseAI:ApiKey"] ?? config["OPENAI_API_KEY"];
    private string? Model => config["PathwiseAI:Model"];

    public bool IsConfigured => !string.IsNullOrWhiteSpace(ApiKey) && !string.IsNullOrWhiteSpace(Model);

    public sealed record Message(string Role, string Content);

    public async Task<string?> Reply(string instructions, IReadOnlyList<Message> messages, CancellationToken ct)
    {
        using var request = new HttpRequestMessage(HttpMethod.Post, "responses");
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", ApiKey);
        request.Content = JsonContent.Create(new
        {
            model = Model,
            instructions,
            input = messages.Select(message => new { role = message.Role, content = message.Content }),
            max_output_tokens = 1500,
            store = false
        });

        using var response = await http.SendAsync(request, ct);
        response.EnsureSuccessStatusCode();
        using var json = await response.Content.ReadFromJsonAsync<JsonDocument>(ct);
        if (json is null || !json.RootElement.TryGetProperty("output", out var output) ||
            output.ValueKind != JsonValueKind.Array) return null;

        var parts = new List<string>();
        foreach (var item in output.EnumerateArray())
        {
            if (!item.TryGetProperty("content", out var content) || content.ValueKind != JsonValueKind.Array)
                continue;
            foreach (var part in content.EnumerateArray())
            {
                if (part.TryGetProperty("type", out var type) && type.GetString() == "output_text" &&
                    part.TryGetProperty("text", out var text) && text.GetString() is { } value)
                    parts.Add(value);
                else if (type.ValueKind == JsonValueKind.String && type.GetString() == "refusal" &&
                    part.TryGetProperty("refusal", out var refusal) && refusal.GetString() is { } reason)
                    parts.Add(reason);
            }
        }
        return parts.Count == 0 ? null : string.Join("\n", parts);
    }
}
