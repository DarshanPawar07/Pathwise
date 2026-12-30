using System.Security.Cryptography;
using System.Text;
using SKILLabUs.Application.Common.Interfaces;

namespace SKILLabUs.Infrastructure.Services;

public class PasswordService : IPasswordService
{
    public string Hash(string password)
    {
        return BCrypt.Net.BCrypt.HashPassword(password, workFactor: 12);
    }

    public bool Verify(string password, string hash)
    {
        return BCrypt.Net.BCrypt.Verify(password, hash);
    }
}
