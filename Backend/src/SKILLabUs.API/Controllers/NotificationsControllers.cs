// ── File: Backend/src/SKILLabUs.API/Controllers/NotificationsController.cs ───
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SKILLabUs.Application.Common.Interfaces;
using SKILLabUs.Domain.Entities;
using System.Security.Claims;

namespace SKILLabUs.API.Controllers;

[Authorize]
[ApiController]
[Route("api/notifications")]
public class NotificationsController : ControllerBase
{
    private readonly IAppDbContext _db;
    public NotificationsController(IAppDbContext db) => _db = db;

    private int CurrentUserId =>
        int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    // ── GET /api/notifications ────────────────────────────────────────────────
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] bool unreadOnly = false)
    {
        var query = _db.Notifications
            .Where(n => n.UserId == CurrentUserId);

        if (unreadOnly)
            query = query.Where(n => !n.IsRead);

        var items = await query
            .OrderByDescending(n => n.CreatedAt)
            .Take(50)
            .Select(n => new
            {
                n.Id, n.Title, n.Message, n.Type,
                n.ActionUrl, n.IsRead, n.CreatedAt, n.ReadAt
            })
            .ToListAsync();

        return Ok(items);
    }

    // ── GET /api/notifications/unread-count ───────────────────────────────────
    [HttpGet("unread-count")]
    public async Task<IActionResult> GetUnreadCount()
    {
        var count = await _db.Notifications
            .CountAsync(n => n.UserId == CurrentUserId && !n.IsRead);
        return Ok(new { count });
    }

    // ── PATCH /api/notifications/{id}/read ───────────────────────────────────
    [HttpPatch("{id:int}/read")]
    public async Task<IActionResult> MarkRead(int id)
    {
        var n = await _db.Notifications
            .FirstOrDefaultAsync(n => n.Id == id && n.UserId == CurrentUserId);
        if (n is null) return NotFound();

        n.IsRead = true;
        n.ReadAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();
        return Ok(new { message = "Marked as read." });
    }

    // ── PATCH /api/notifications/read-all ────────────────────────────────────
    [HttpPatch("read-all")]
    public async Task<IActionResult> MarkAllRead()
    {
        var unread = await _db.Notifications
            .Where(n => n.UserId == CurrentUserId && !n.IsRead)
            .ToListAsync();

        foreach (var n in unread)
        {
            n.IsRead = true;
            n.ReadAt = DateTime.UtcNow;
        }

        await _db.SaveChangesAsync();
        return Ok(new { message = $"{unread.Count} notifications marked as read." });
    }

    // ── DELETE /api/notifications/{id} ───────────────────────────────────────
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var n = await _db.Notifications
            .FirstOrDefaultAsync(n => n.Id == id && n.UserId == CurrentUserId);
        if (n is null) return NotFound();

        _db.Notifications.Remove(n);
        await _db.SaveChangesAsync();
        return NoContent();
    }

    // ── DELETE /api/notifications/clear-read ────────────────────────────────
    [HttpDelete("clear-read")]
    public async Task<IActionResult> ClearRead()
    {
        var read = await _db.Notifications
            .Where(n => n.UserId == CurrentUserId && n.IsRead)
            .ToListAsync();

        _db.Notifications.RemoveRange(read);
        await _db.SaveChangesAsync();
        return Ok(new { message = $"{read.Count} notifications cleared." });
    }

    // ── POST /api/notifications/send (Admin only) ─────────────────────────────
    // Send a notification to one or all users
    [HttpPost("send")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Send([FromBody] SendNotificationRequest req)
    {
        if (req.ToAll)
        {
            var userIds = await _db.Users
                .Where(u => u.Status == "Active")
                .Select(u => u.Id)
                .ToListAsync();

            var notifications = userIds.Select(uid => new Notification
            {
                UserId    = uid,
                Title     = req.Title,
                Message   = req.Message,
                Type      = req.Type ?? "System",
                ActionUrl = req.ActionUrl,
            }).ToList();

            await _db.Notifications.AddRangeAsync(notifications);
        }
        else
        {
            if (req.UserId is null)
                return BadRequest(new { message = "UserId required when ToAll is false." });

            await _db.Notifications.AddAsync(new Notification
            {
                UserId    = req.UserId.Value,
                Title     = req.Title,
                Message   = req.Message,
                Type      = req.Type ?? "Info",
                ActionUrl = req.ActionUrl,
            });
        }

        await _db.SaveChangesAsync();
        return Ok(new { message = "Notification(s) sent." });
    }
}

public record SendNotificationRequest(
    string Title,
    string Message,
    string? Type,
    string? ActionUrl,
    bool ToAll,
    int? UserId
);