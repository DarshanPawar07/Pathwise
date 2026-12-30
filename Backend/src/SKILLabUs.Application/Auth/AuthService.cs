using System.ComponentModel.DataAnnotations;
using System.Security.Cryptography;
using System.Text;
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
        if (string.IsNullOrWhiteSpace(req.FirstName) || req.FirstName.Trim().Length > 100 ||
            string.IsNullOrWhiteSpace(req.LastName) || req.LastName.Trim().Length > 100 ||
            string.IsNullOrWhiteSpace(req.Email) || req.Email.Trim().Length > 254 ||
            !new EmailAddressAttribute().IsValid(req.Email.Trim()))
            throw new InvalidOperationException("Enter a valid name and email address.");

        ValidatePassword(req.Password);
        if (req.Password != req.ConfirmPassword)
            throw new InvalidOperationException("Passwords do not match.");

        var normalizedEmail = req.Email.Trim().ToLowerInvariant();
        var exists = await _db.Users.AnyAsync(u => u.Email.ToLower() == normalizedEmail);
        if (exists)
            throw new InvalidOperationException("An account with this email already exists.");

        var user = new User
        {
            FirstName = req.FirstName.Trim(),
            LastName = req.LastName.Trim(),
            Email = normalizedEmail,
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
        var hash = HashRefreshToken(refreshToken);
        var now = DateTime.UtcNow;
        var currentSession = _db.Users.Where(u => u.RefreshToken == hash &&
            u.RefreshTokenExpiry > now && u.Status == "Active");
        var user = await currentSession.AsNoTracking().SingleOrDefaultAsync();
        if (user is null)
            throw new UnauthorizedAccessException("Invalid or expired refresh token.");

        var replacement = _jwt.GenerateRefreshToken();
        var replacementHash = HashRefreshToken(replacement);
        var updated = await currentSession.Where(u => u.Id == user.Id && u.UpdatedAt == user.UpdatedAt)
            .ExecuteUpdateAsync(update => update
                .SetProperty(u => u.RefreshToken, replacementHash)
                .SetProperty(u => u.RefreshTokenExpiry, now.AddDays(7)));

        if (updated != 1)
            throw new UnauthorizedAccessException("Invalid or expired refresh token.");

        return new AuthResponse(_jwt.GenerateAccessToken(user), replacement,
            _jwt.AccessTokenExpiryMinutes * 60, ToDto(user));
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


    public async Task ChangePasswordAsync(int userId, string currentPassword, string newPassword)
    {
        var user = await _db.Users.FindAsync(userId);
        if (user is null || !_password.Verify(currentPassword, user.PasswordHash))
            throw new UnauthorizedAccessException("Current password is incorrect.");
        ValidatePassword(newPassword);
        user.PasswordHash = _password.Hash(newPassword);
        user.RefreshToken = null;
        user.RefreshTokenExpiry = null;
        user.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();
    }
    private async Task<AuthResponse> IssueTokensAsync(User user)
    {
        var accessToken = _jwt.GenerateAccessToken(user);
        var refreshToken = _jwt.GenerateRefreshToken();

        user.RefreshToken = HashRefreshToken(refreshToken);
        user.RefreshTokenExpiry = DateTime.UtcNow.AddDays(7);
        await _db.SaveChangesAsync();

        return new AuthResponse(
            accessToken,
            refreshToken,
            _jwt.AccessTokenExpiryMinutes * 60,
            ToDto(user));
    }

    private static void ValidatePassword(string password)
    {
        if (string.IsNullOrWhiteSpace(password) || password.Length < 8 || Encoding.UTF8.GetByteCount(password) > 72)
            throw new InvalidOperationException("Password must be at least 8 characters and at most 72 UTF-8 bytes.");
    }

    private static string HashRefreshToken(string token) =>
        Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(token)));

    public static UserDto ToDto(User u) => new(
        u.Id, u.FullName, u.Email, u.RoleName, u.Status,
        u.ProfilePictureUrl, u.CreatedAt.ToString("O"));
}

