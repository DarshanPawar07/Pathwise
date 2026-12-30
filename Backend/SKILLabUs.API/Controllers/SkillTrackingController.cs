using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SKILLabUs.Domain.Entities;
using SKILLabUs.Persistence;

namespace SKILLabUs.API.Controllers;

[ApiController]
[Route("api/skill-tracking")]
[Authorize]
public class SkillTrackingController : ControllerBase
{
    private readonly AppDbContext _db;
    public SkillTrackingController(AppDbContext db) => _db = db;

    private int UserId =>
        int.Parse(User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value ?? "0");

    [HttpPost("lesson-complete/{lessonId:int}")]
    public async Task<IActionResult> AwardLessonXp(int lessonId)
    {
        var uid = UserId;
        const int xp = 10;
        var lessonSkills = await _db.LessonSkills
            .Where(ls => ls.LessonId == lessonId)
            .ToListAsync();
        foreach (var ls in lessonSkills)
            await AwardXp(uid, ls.SkillId, xp, "LessonComplete", lessonId);
        await _db.SaveChangesAsync();
        return Ok(new { xpAwarded = xp * lessonSkills.Count });
    }

    [HttpPost("quiz-complete/{attemptId:int}")]
    public async Task<IActionResult> AwardQuizXp(int attemptId)
    {
        var uid = UserId;
        var attempt = await _db.QuizAttempts
            .Include(a => a.Quiz)
            .FirstOrDefaultAsync(a => a.Id == attemptId && a.UserId == uid);
        if (attempt is null) return NotFound();

        int xp = 0;
        if (attempt.IsPassed)
        {
            xp += 20;
            if (attempt.Score >= 100) xp += 30;
        }
        if (xp == 0) return Ok(new { xpAwarded = 0 });

        var courseSkills = await _db.CourseSkills
            .Where(cs => cs.CourseId == attempt.Quiz.CourseId)
            .ToListAsync();
        foreach (var cs in courseSkills)
            await AwardXp(uid, cs.SkillId, xp, attempt.Score >= 100 ? "QuizPerfect" : "QuizPass", attemptId);
        await _db.SaveChangesAsync();
        return Ok(new { xpAwarded = xp * courseSkills.Count });
    }

    [HttpPost("course-complete/{courseId:int}")]
    public async Task<IActionResult> AwardCourseXp(int courseId)
    {
        var uid = UserId;
        const int bonusXp = 50;
        var courseSkills = await _db.CourseSkills
            .Where(cs => cs.CourseId == courseId)
            .ToListAsync();
        foreach (var cs in courseSkills)
            await AwardXp(uid, cs.SkillId, bonusXp * cs.XpWeight, "CourseComplete", courseId);
        await _db.SaveChangesAsync();
        return Ok(new { xpAwarded = bonusXp * courseSkills.Sum(cs => cs.XpWeight) });
    }

    [HttpGet("leaderboard")]
    public async Task<IActionResult> GetLeaderboard()
    {
        var top = await _db.SkillProgresses
            .GroupBy(p => p.UserId)
            .Select(g => new
            {
                UserId = g.Key,
                TotalXp = g.Sum(p => p.CurrentXp),
                MasteredSkills = g.Count(p => p.SkillLevel == "Expert")
            })
            .OrderByDescending(x => x.TotalXp)
            .Take(10)
            .ToListAsync();

        var userIds = top.Select(t => t.UserId).ToList();
        var users = await _db.Users
            .Where(u => userIds.Contains(u.Id))
            .ToDictionaryAsync(u => u.Id);

        var result = top.Select((t, i) => new
        {
            rank = i + 1,
            userId = t.UserId,
            fullName = users.TryGetValue(t.UserId, out var u) ? u.FullName : "Unknown",
            t.TotalXp,
            t.MasteredSkills
        });
        return Ok(result);
    }

    private async Task AwardXp(int userId, int skillId, int xp, string source, int? sourceId)
    {
        var prog = await _db.SkillProgresses
            .FirstOrDefaultAsync(p => p.UserId == userId && p.SkillId == skillId);
        var skill = await _db.Skills.FindAsync(skillId);
        if (skill is null) return;

        if (prog is null)
        {
            prog = new SkillProgress { UserId = userId, SkillId = skillId };
            _db.SkillProgresses.Add(prog);
        }

        prog.CurrentXp = Math.Min(prog.CurrentXp + xp, skill.MaxXp);
        decimal pct = skill.MaxXp == 0 ? 0 : (decimal)prog.CurrentXp / skill.MaxXp * 100;
        prog.MasteryScore = pct;
        prog.SkillLevel = pct switch
        {
            >= 75 => "Expert",
            >= 50 => "Advanced",
            >= 25 => "Intermediate",
            _ => "Beginner"
        };
        prog.LastUpdated = DateTime.UtcNow;

        _db.SkillMasteryEvents.Add(new SkillMasteryEvent
        {
            UserId = userId, SkillId = skillId,
            XpEarned = xp, Source = source, SourceId = sourceId
        });
    }
}