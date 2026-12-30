using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using SKILLabUs.Application.Common.Interfaces;
using SKILLabUs.Application.Auth;

namespace SKILLabUs.API.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController : ControllerBase
{
    private const string RefreshCookie = "pathwise-refresh";
    private readonly AuthService _auth;
    private readonly IAppDbContext _db;

    public AuthController(AuthService auth, IAppDbContext db)
    {
        _auth = auth;
        _db = db;
    }

    private CookieOptions RefreshCookieOptions() => new()
    {
        HttpOnly = true,
        Secure = Request.IsHttps,
        SameSite = SameSiteMode.Strict,
        Path = "/api/auth",
    };

    private IActionResult StartSession(AuthResponse response)
    {
        var options = RefreshCookieOptions();
        options.MaxAge = TimeSpan.FromDays(7);
        Response.Cookies.Append(RefreshCookie, response.RefreshToken, options);
        Response.Headers.CacheControl = "no-store";
        return Ok(new { response.AccessToken, response.ExpiresIn, response.User });
    }

    [EnableRateLimiting("auth")]
    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest req)
    {
        try
        {
            var result = await _auth.LoginAsync(req);
            return StartSession(result);
        }
        catch (UnauthorizedAccessException ex)
        {
            return Unauthorized(new { message = ex.Message });
        }
    }

    [EnableRateLimiting("auth")]
    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] RegisterRequest req)
    {
        try
        {
            var result = await _auth.RegisterAsync(req);
            return StartSession(result);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [EnableRateLimiting("auth")]
    [HttpPost("refresh")]
    public async Task<IActionResult> Refresh()
    {
        if (Request.Headers["X-Pathwise-Refresh"] != "1" ||
            !Request.Cookies.TryGetValue(RefreshCookie, out var token) || token.Length > 128)
            return Unauthorized();

        try
        {
            var result = await _auth.RefreshAsync(token);
            return StartSession(result);
        }
        catch (UnauthorizedAccessException ex)
        {
            return Unauthorized(new { message = ex.Message });
        }
    }

    [HttpPost("logout")]
    [Authorize]
    public async Task<IActionResult> Logout()
    {
        var uid = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        await _auth.LogoutAsync(uid);
        Response.Cookies.Delete(RefreshCookie, RefreshCookieOptions());
        return NoContent();
    }

    [HttpGet("me")]
    [Authorize]
    public async Task<IActionResult> Me()
    {
        var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var account = await _db.Users.FindAsync(userId);
        return account is null ? Unauthorized() : Ok(AuthService.ToDto(account));
    }
    [HttpPut("change-password")]
    [Authorize]
    public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordRequest req)
    {
        var uid = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        try
        {
            await _auth.ChangePasswordAsync(uid, req.CurrentPassword, req.NewPassword);
            Response.Cookies.Delete(RefreshCookie, RefreshCookieOptions());
            return NoContent();
        }
        catch (UnauthorizedAccessException ex)
        {
            return Unauthorized(new { message = ex.Message });
        }
    }
}

public class ChangePasswordRequest
{
    public string CurrentPassword { get; set; } = string.Empty;
    public string NewPassword { get; set; } = string.Empty;
}
