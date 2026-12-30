namespace SKILLabUs.Application.Auth;

public record LoginRequest(string Email, string Password);

public record RegisterRequest(
    string FirstName,
    string LastName,
    string Email,
    string Password,
    string ConfirmPassword,
    string RoleName = "Student");

public record AuthResponse(
    string AccessToken,
    string RefreshToken,
    int ExpiresIn,
    UserDto User);

public record UserDto(
    int Id,
    string FullName,
    string Email,
    string RoleName,
    string Status,
    string? ProfilePictureUrl,
    string CreatedAt);

public record RefreshTokenRequest(string RefreshToken);
