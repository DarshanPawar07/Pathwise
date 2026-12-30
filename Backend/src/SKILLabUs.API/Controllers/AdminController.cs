using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SKILLabUs.Application.Common.Interfaces;
using SKILLabUs.Domain.Entities;

namespace SKILLabUs.API.Controllers;

[ApiController]
[Route("api/admin")]
[Authorize(Roles = "Admin")]
public class AdminController : ControllerBase
{
    private readonly IAppDbContext _db;

    public AdminController(IAppDbContext db) => _db = db;

    // â”€â”€â”€ Users â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

    /// <summary>GET /api/admin/users?search=&role=&page=1&pageSize=10</summary>
    [HttpGet("users")]
    public async Task<IActionResult> GetUsers(
        [FromQuery] string? search,
        [FromQuery] string? role,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 10)
    {
        var query = _db.Users.AsQueryable();

        if (!string.IsNullOrWhiteSpace(search))
        {
            var s = search.ToLower();
            query = query.Where(u =>
                u.FirstName.ToLower().Contains(s) ||
                u.LastName.ToLower().Contains(s) ||
                u.Email.ToLower().Contains(s));
        }

        if (!string.IsNullOrWhiteSpace(role))
            query = query.Where(u => u.RoleName == role);

        var totalCount = await query.CountAsync();
        var totalPages = (int)Math.Ceiling(totalCount / (double)pageSize);

        var items = await query
            .OrderByDescending(u => u.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(u => new UserDto(u))
            .ToListAsync();

        return Ok(new PagedResult<UserDto>
        {
            Items = items,
            TotalCount = totalCount,
            Page = page,
            PageSize = pageSize,
            TotalPages = totalPages,
            HasNext = page < totalPages,
            HasPrev = page > 1,
        });
    }

    /// <summary>PATCH /api/admin/users/{id}/role</summary>
    [HttpPatch("users/{id}/role")]
    public async Task<IActionResult> UpdateUserRole(int id, [FromBody] UpdateRoleRequest req)
    {
        var validRoles = new[] { "Student", "Instructor", "Admin" };
        if (!validRoles.Contains(req.RoleName))
            return BadRequest(new { message = "Invalid role. Must be Student, Instructor, or Admin." });

        var user = await _db.Users.FindAsync(id);
        if (user is null) return NotFound(new { message = "User not found." });

        // Prevent demoting yourself
        var callerId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        if (user.Id == callerId)
            return BadRequest(new { message = "You cannot change your own role." });

        user.RoleName = req.RoleName;
        user.RefreshToken = null;
        user.RefreshTokenExpiry = null;
        user.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();

        return Ok(new { message = $"User role updated to {req.RoleName}." });
    }

    /// <summary>POST /api/admin/users</summary>
    [HttpPost("users")]
    public async Task<IActionResult> CreateUser([FromBody] CreateUserRequest req)
    {
        var exists = await _db.Users.AnyAsync(u => u.Email.ToLower() == req.Email.ToLower());
        if (exists) return BadRequest(new { message = "A user with this email already exists." });

        var validRoles = new[] { "Student", "Instructor", "Admin" };
        if (!validRoles.Contains(req.RoleName))
            return BadRequest(new { message = "Invalid role." });

        var user = new User
        {
            FirstName = req.FirstName.Trim(),
            LastName = req.LastName.Trim(),
            Email = req.Email.Trim().ToLower(),
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(req.Password),
            RoleName = req.RoleName,
            Status = "Active",
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow,
        };

        _db.Users.Add(user);
        await _db.SaveChangesAsync();
        return Ok(new UserDto(user));
    }

    /// <summary>PATCH /api/admin/users/{id}/deactivate</summary>
    [HttpPatch("users/{id}/deactivate")]
    public async Task<IActionResult> DeactivateUser(int id)
    {
        var user = await _db.Users.FindAsync(id);
        if (user is null) return NotFound(new { message = "User not found." });

        var callerId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        if (user.Id == callerId)
            return BadRequest(new { message = "You cannot deactivate your own account." });

        user.Status = "Inactive";
        user.RefreshToken = null;
        user.RefreshTokenExpiry = null;
        user.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();

        return Ok(new { message = "User deactivated." });
    }
    /// <summary>PATCH /api/admin/users/{id}/activate</summary>
    [HttpPatch("users/{id}/activate")]
    public async Task<IActionResult> ActivateUser(int id)
    {
        var user = await _db.Users.FindAsync(id);
        if (user is null) return NotFound(new { message = "User not found." });
        user.Status = "Active";
        user.RefreshToken = null;
        user.RefreshTokenExpiry = null;
        user.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();
        return Ok(new { message = "User activated." });
    }

    // â”€â”€â”€ Courses â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

    /// <summary>GET /api/admin/courses?search=&isPublished=&page=1&pageSize=10</summary>
    [HttpGet("courses")]
    public async Task<IActionResult> GetCourses(
        [FromQuery] string? search,
        [FromQuery] bool? isPublished,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 10)
    {
        var query = _db.Courses
            .Include(c => c.Instructor)
            .Include(c => c.Enrollments)
            .Include(c => c.Lessons)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(search))
        {
            var s = search.ToLower();
            query = query.Where(c =>
                c.CourseTitle.ToLower().Contains(s) ||
                c.Instructor.FirstName.ToLower().Contains(s) ||
                c.Instructor.LastName.ToLower().Contains(s));
        }

        if (isPublished.HasValue)
            query = query.Where(c => c.IsPublished == isPublished.Value);

        var totalCount = await query.CountAsync();
        var totalPages = (int)Math.Ceiling(totalCount / (double)pageSize);

        var items = await query
            .OrderByDescending(c => c.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(c => new CourseDto(c))
            .ToListAsync();

        return Ok(new PagedResult<CourseDto>
        {
            Items = items,
            TotalCount = totalCount,
            Page = page,
            PageSize = pageSize,
            TotalPages = totalPages,
            HasNext = page < totalPages,
            HasPrev = page > 1,
        });
    }

    /// <summary>PATCH /api/admin/courses/{id}/publish</summary>
    [HttpPatch("courses/{id}/publish")]
    public async Task<IActionResult> PublishCourse(int id)
    {
        var course = await _db.Courses.FindAsync(id);
        if (course is null) return NotFound(new { message = "Course not found." });

        course.IsPublished = true;
        course.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();

        return Ok(new { message = "Course published." });
    }

    /// <summary>PATCH /api/admin/courses/{id}/unpublish</summary>
    [HttpPatch("courses/{id}/unpublish")]
    public async Task<IActionResult> UnpublishCourse(int id)
    {
        var course = await _db.Courses.FindAsync(id);
        if (course is null) return NotFound(new { message = "Course not found." });

        course.IsPublished = false;
        course.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();

        return Ok(new { message = "Course unpublished." });
    }

    /// <summary>DELETE /api/admin/courses/{id}</summary>
    [HttpDelete("courses/{id}")]
    public async Task<IActionResult> DeleteCourse(int id)
    {
        var course = await _db.Courses.FindAsync(id);
        if (course is null) return NotFound(new { message = "Course not found." });

        _db.Courses.Remove(course);
        await _db.SaveChangesAsync();

        return NoContent();
    }

    // â”€â”€â”€ Stats â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

    /// <summary>GET /api/admin/stats</summary>
    [HttpGet("stats")]
    public async Task<IActionResult> GetStats()
    {
        var totalUsers = await _db.Users.CountAsync();
        var totalCourses = await _db.Courses.CountAsync();
        var totalEnrollments = await _db.Enrollments.CountAsync();
        var publishedCourses = await _db.Courses.CountAsync(c => c.IsPublished);

        var usersByRole = await _db.Users
            .GroupBy(u => u.RoleName)
            .Select(g => new { Role = g.Key, Count = g.Count() })
            .ToListAsync();

        var recentUsers = await _db.Users
            .OrderByDescending(u => u.CreatedAt)
            .Take(5)
            .Select(u => new UserDto(u))
            .ToListAsync();

        var recentCourses = await _db.Courses
            .Include(c => c.Instructor)
            .Include(c => c.Enrollments)
            .Include(c => c.Lessons)
            .OrderByDescending(c => c.CreatedAt)
            .Take(5)
            .Select(c => new CourseDto(c))
            .ToListAsync();

        return Ok(new
        {
            totalUsers,
            totalCourses,
            totalEnrollments,
            publishedCourses,
            usersByRole,
            recentUsers,
            recentCourses,
        });
    }
}

// â”€â”€â”€ DTOs â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

public class UserDto
{
    public int Id { get; set; }
    public string FullName { get; set; }
    public string Email { get; set; }
    public string RoleName { get; set; }
    public string Status { get; set; }
    public string? ProfilePictureUrl { get; set; }
    public string CreatedAt { get; set; }

    public UserDto(User u)
    {
        Id = u.Id;
        FullName = u.FullName;
        Email = u.Email;
        RoleName = u.RoleName;
        Status = u.Status;
        ProfilePictureUrl = u.ProfilePictureUrl;
        CreatedAt = u.CreatedAt.ToString("O");
    }
}

public class CourseDto
{
    public int Id { get; set; }
    public string CourseTitle { get; set; }
    public string? Description { get; set; }
    public string Category { get; set; }
    public string DifficultyLevel { get; set; }
    public bool IsPublished { get; set; }
    public string InstructorName { get; set; }
    public int InstructorId { get; set; }
    public int TotalLessons { get; set; }
    public int TotalStudents { get; set; }
    public string? ThumbnailUrl { get; set; }
    public decimal? Price { get; set; }
    public string? EstimatedDuration { get; set; }
    public string CreatedAt { get; set; }

    public CourseDto(Course c)
    {
        Id = c.Id;
        CourseTitle = c.CourseTitle;
        Description = c.Description;
        Category = c.Category;
        DifficultyLevel = c.DifficultyLevel;
        IsPublished = c.IsPublished;
        InstructorName = c.Instructor?.FullName ?? "";
        InstructorId = c.InstructorId;
        TotalLessons = c.Lessons?.Count ?? 0;
        TotalStudents = c.Enrollments?.Count ?? 0;
        ThumbnailUrl = c.ThumbnailUrl;
        Price = c.Price;
        EstimatedDuration = c.EstimatedDuration;
        CreatedAt = c.CreatedAt.ToString("O");
    }
}

public class CreateUserRequest
{
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
    public string RoleName { get; set; } = "Student";
}

public class UpdateRoleRequest
{
    public string RoleName { get; set; } = string.Empty;
}

public class PagedResult<T>
{
    public List<T> Items { get; set; } = new();
    public int TotalCount { get; set; }
    public int Page { get; set; }
    public int PageSize { get; set; }
    public int TotalPages { get; set; }
    public bool HasNext { get; set; }
    public bool HasPrev { get; set; }
}



