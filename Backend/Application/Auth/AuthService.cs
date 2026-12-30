using Microsoft.EntityFrameworkCore;
using SKILLabUs.Application.Common.Interfaces;
using SKILLabUs.Domain.Entities;

namespace SKILLabUs.Application.Auth;

public class AuthService
{
    private readonly IAppDbContext _db;
    private readonly IJwtService _jwt;
    private readonly IPasswordService _password;

    public AuthService(IAppDbContext db, IJwtService jwt, IPasswordService password)
    {
        _db = db;
        _jwt = jwt;
        _password = password;
    }

    public async Task<AuthResponse> LoginAsync(LoginRequest req)
    {
        var user = await _db.Users
            .FirstOrDefaultAsync(u => u.Email.ToLower() == req.Email.ToLower());

        if (user is null || !_password.Verify(req.Password, user.PasswordHash))
            throw new UnauthorizedAccessException("Invalid email or password.");

        if (user.Status != "Active")
            throw new UnauthorizedAccessException("Your account has been suspended.");

        return await IssueTokensAsync(user);
    }

    public async Task<AuthResponse> RegisterAsync(RegisterRequest req)
    {
        if (req.Password != req.ConfirmPassword)
            throw new InvalidOperationException("Passwords do not match.");

        var exists = await _db.Users.AnyAsync(u => u.Email.ToLower() == req.Email.ToLower());
        if (exists)
            throw new InvalidOperationException("An account with this email already exists.");

        var user = new User
        {
            FirstName = req.FirstName.Trim(),
            LastName = req.LastName.Trim(),
            Email = req.Email.Trim().ToLower(),
            PasswordHash = _password.Hash(req.Password),
            RoleName = "Student",
            Status = "Active",
        };

        _db.Users.Add(user);
        await _db.SaveChangesAsync();

        return await IssueTokensAsync(user);
    }

    public async Task<AuthResponse> RefreshAsync(string refreshToken)
    {
        var user = await _db.Users
            .FirstOrDefaultAsync(u => u.RefreshToken == refreshToken && u.RefreshTokenExpiry > DateTime.UtcNow);

        if (user is null)
            throw new UnauthorizedAccessException("Invalid or expired refresh token.");

        return await IssueTokensAsync(user);
    }

    public async Task LogoutAsync(int userId)
    {
        var user = await _db.Users.FindAsync(userId);
        if (user is not null)
        {
            user.RefreshToken = null;
            user.RefreshTokenExpiry = null;
            await _db.SaveChangesAsync();
        }
    }

    private async Task<AuthResponse> IssueTokensAsync(User user)
    {
        var accessToken = _jwt.GenerateAccessToken(user);
        var refreshToken = _jwt.GenerateRefreshToken();

        user.RefreshToken = refreshToken;
        user.RefreshTokenExpiry = DateTime.UtcNow.AddDays(7);
        await _db.SaveChangesAsync();

        return new AuthResponse(
            accessToken,
            refreshToken,
            _jwt.AccessTokenExpiryMinutes * 60,
            ToDto(user));
    }

    private static UserDto ToDto(User u) => new(
        u.Id, u.FullName, u.Email, u.RoleName, u.Status,
        u.ProfilePictureUrl, u.CreatedAt.ToString("O"));
}
