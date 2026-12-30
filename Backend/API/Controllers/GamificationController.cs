using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SKILLabUs.Domain.Entities;
using SKILLabUs.Persistence;

namespace SKILLabUs.API.Controllers;

public record BadgeResponse(int Id, string Name, string Description, string IconEmoji,
    string Rarity, string Category, int RequiredXp, bool IsSecret, bool IsEarned, DateTime? EarnedAt);

public record AchievementResponse(int Id, string Name, string Description, string IconEmoji,
    string Category, int TargetValue, int CurrentValue, string MetricKey, int XpReward,
    bool IsCompleted, DateTime? CompletedAt, double ProgressPct);

public record StreakResponse(int CurrentStreak, int LongestStreak, string LastActivityDate,
    bool IsActiveToday, int[] WeekActivity);

public record LeaderboardEntry(int Rank, int UserId, string FullName, int TotalXp,
    int MasteredSkills, int BadgeCount, int CurrentStreak, string TopBadgeEmoji);

public record GamificationSummary(int TotalXp, int TotalBadges, int TotalAchievements,
    int CurrentStreak, int LongestStreak, int MasteredSkills,
    BadgeResponse[] RecentBadges, AchievementResponse[] InProgressAchievements, int[] XpHistory);

public record CheckAchievementsRequest(string MetricKey, int NewValue);
public record NewlyEarned(string Type, string Name, string IconEmoji, string Rarity);

[ApiController]
[Route("api/gamification")]
[Authorize]
public class GamificationController : ControllerBase
{
    private readonly AppDbContext _db;
    public GamificationController(AppDbContext db) => _db = db;

    private int UserId =>
        int.Parse(User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value ?? "0");

    [HttpGet("badges")]
    public async Task<IActionResult> GetBadges()
    {
        var uid = UserId;
        var allBadges = await _db.Badges.OrderBy(b => b.RequiredXp).ToListAsync();
        var myBadges  = await _db.UserBadges.Where(ub => ub.UserId == uid)
            .ToDictionaryAsync(ub => ub.BadgeId);
        var result = allBadges
            .Where(b => !b.IsSecret || myBadges.ContainsKey(b.Id))
            .Select(b => { var ub = myBadges.GetValueOrDefault(b.Id);
                return new BadgeResponse(b.Id, b.Name, b.Description, b.IconEmoji,
                    b.Rarity, b.Category, b.RequiredXp, b.IsSecret, ub is not null, ub?.EarnedAt); });
        return Ok(result);
    }

    [HttpGet("achievements")]
    public async Task<IActionResult> GetAchievements()
    {
        var uid = UserId;
        var all  = await _db.Achievements.OrderBy(a => a.Category).ThenBy(a => a.TargetValue).ToListAsync();
        var mine = await _db.UserAchievements.Where(ua => ua.UserId == uid)
            .ToDictionaryAsync(ua => ua.AchievementId);
        var result = all
            .Where(a => !a.IsSecret || mine.ContainsKey(a.Id))
            .Select(a => { var ua = mine.GetValueOrDefault(a.Id); int cur = ua?.CurrentValue ?? 0;
                double pct = a.TargetValue == 0 ? 100 : Math.Min(100, Math.Round(cur * 100.0 / a.TargetValue, 1));
                return new AchievementResponse(a.Id, a.Name, a.Description, a.IconEmoji, a.Category,
                    a.TargetValue, cur, a.MetricKey, a.XpReward,
                    ua?.IsCompleted ?? false, ua?.CompletedAt, pct); });
        return Ok(result);
    }

    [HttpGet("streak")]
    public async Task<IActionResult> GetStreak()
    {
        var streak = await GetOrCreateStreak(UserId);
        await _db.SaveChangesAsync();
        return Ok(BuildStreakResponse(streak));
    }

    [HttpGet("my-summary")]
    public async Task<IActionResult> GetMySummary()
    {
        var uid = UserId;
        var skillProgress    = await _db.SkillProgresses.Where(p => p.UserId == uid).ToListAsync();
        var userBadges       = await _db.UserBadges.Include(ub => ub.Badge).Where(ub => ub.UserId == uid).ToListAsync();
        var userAchievements = await _db.UserAchievements.Include(ua => ua.Achievement)
            .Where(ua => ua.UserId == uid).ToListAsync();
        var streak = await GetOrCreateStreak(uid);
        await _db.SaveChangesAsync();

        var sevenDaysAgo = DateTime.UtcNow.AddDays(-7);
        var recentEvents = await _db.SkillMasteryEvents
            .Where(e => e.UserId == uid && e.EarnedAt >= sevenDaysAgo).ToListAsync();
        var xpHistory = Enumerable.Range(0, 7).Select(i => {
            var day = DateTime.UtcNow.Date.AddDays(-6 + i);
            return recentEvents.Where(e => e.EarnedAt.Date == day).Sum(e => e.XpEarned);
        }).ToArray();

        var recentBadges = userBadges.OrderByDescending(ub => ub.EarnedAt).Take(3)
            .Select(ub => new BadgeResponse(ub.Badge.Id, ub.Badge.Name, ub.Badge.Description,
                ub.Badge.IconEmoji, ub.Badge.Rarity, ub.Badge.Category,
                ub.Badge.RequiredXp, ub.Badge.IsSecret, true, ub.EarnedAt)).ToArray();

        var inProgress = userAchievements.Where(ua => !ua.IsCompleted)
            .OrderByDescending(ua => ua.Achievement.TargetValue == 0 ? 100
                : ua.CurrentValue * 100.0 / ua.Achievement.TargetValue)
            .Take(3).Select(ua => {
                double pct = ua.Achievement.TargetValue == 0 ? 100
                    : Math.Min(100, Math.Round(ua.CurrentValue * 100.0 / ua.Achievement.TargetValue, 1));
                return new AchievementResponse(ua.Achievement.Id, ua.Achievement.Name, ua.Achievement.Description,
                    ua.Achievement.IconEmoji, ua.Achievement.Category,
                    ua.Achievement.TargetValue, ua.CurrentValue,
                    ua.Achievement.MetricKey, ua.Achievement.XpReward, false, null, pct);
            }).ToArray();

        return Ok(new GamificationSummary(
            skillProgress.Sum(p => p.CurrentXp),
            userBadges.Count,
            userAchievements.Count(ua => ua.IsCompleted),
            streak.CurrentStreak, streak.LongestStreak,
            skillProgress.Count(p => p.SkillLevel == "Expert"),
            recentBadges, inProgress, xpHistory));
    }

    [HttpGet("leaderboard")]
    [AllowAnonymous]
    public async Task<IActionResult> GetLeaderboard()
    {
        var topXp = await _db.SkillProgresses
            .GroupBy(p => p.UserId)
            .Select(g => new { UserId = g.Key, TotalXp = g.Sum(p => p.CurrentXp),
                MasteredSkills = g.Count(p => p.SkillLevel == "Expert") })
            .OrderByDescending(x => x.TotalXp).Take(20).ToListAsync();

        var userIds = topXp.Select(t => t.UserId).ToList();
        var users   = await _db.Users.Where(u => userIds.Contains(u.Id)).ToDictionaryAsync(u => u.Id);
        var badgeCounts = await _db.UserBadges.Where(ub => userIds.Contains(ub.UserId))
            .GroupBy(ub => ub.UserId)
            .Select(g => new { UserId = g.Key, Count = g.Count() })
            .ToDictionaryAsync(x => x.UserId, x => x.Count);
        var streaks = await _db.Streaks.Where(s => userIds.Contains(s.UserId))
            .ToDictionaryAsync(s => s.UserId);
        var rarityOrder = new[] { "Legendary", "Epic", "Rare", "Common" };
        var topBadges = await _db.UserBadges.Include(ub => ub.Badge)
            .Where(ub => userIds.Contains(ub.UserId)).ToListAsync();
        var topBadgePerUser = topBadges.GroupBy(ub => ub.UserId)
            .ToDictionary(g => g.Key,
                g => g.OrderBy(ub => Array.IndexOf(rarityOrder, ub.Badge.Rarity)).First().Badge.IconEmoji);

        var result = topXp.Select((t, i) => new LeaderboardEntry(
            i + 1, t.UserId,
            users.TryGetValue(t.UserId, out var u) ? u.FullName : "Unknown",
            t.TotalXp, t.MasteredSkills,
            badgeCounts.GetValueOrDefault(t.UserId),
            streaks.TryGetValue(t.UserId, out var s) ? s.CurrentStreak : 0,
            topBadgePerUser.GetValueOrDefault(t.UserId) ?? "🎓"));
        return Ok(result);
    }

    [HttpPost("check")]
    public async Task<IActionResult> CheckAndAward([FromBody] CheckAchievementsRequest req)
    {
        var uid = UserId;
        var newlyEarned = new List<NewlyEarned>();
        var streak = await GetOrCreateStreak(uid);
        var today = DateOnly.FromDateTime(DateTime.UtcNow);
        if (streak.LastActivityDate != today)
        {
            var yesterday = today.AddDays(-1);
            streak.CurrentStreak = streak.LastActivityDate == yesterday ? streak.CurrentStreak + 1 : 1;
            streak.LongestStreak = Math.Max(streak.LongestStreak, streak.CurrentStreak);
            streak.LastActivityDate = today;
            streak.UpdatedAt = DateTime.UtcNow;
        }

        var metrics = await ComputeMetrics(uid, streak.CurrentStreak);
        var allAchievements = await _db.Achievements.ToListAsync();
        var myAchievements  = await _db.UserAchievements.Where(ua => ua.UserId == uid)
            .ToDictionaryAsync(ua => ua.AchievementId);

        foreach (var ach in allAchievements)
        {
            if (!metrics.TryGetValue(ach.MetricKey, out int metricVal)) continue;
            if (!myAchievements.TryGetValue(ach.Id, out var ua))
            {
                ua = new UserAchievement { UserId = uid, AchievementId = ach.Id };
                _db.UserAchievements.Add(ua);
                myAchievements[ach.Id] = ua;
            }
            ua.CurrentValue = metricVal;
            ua.UpdatedAt = DateTime.UtcNow;
            if (!ua.IsCompleted && metricVal >= ach.TargetValue)
            {
                ua.IsCompleted = true;
                ua.CompletedAt = DateTime.UtcNow;
                newlyEarned.Add(new NewlyEarned("achievement", ach.Name, ach.IconEmoji, ""));
            }
        }

        int totalXp    = metrics.GetValueOrDefault("total_xp");
        var allBadges  = await _db.Badges.ToListAsync();
        var myBadgeIds = await _db.UserBadges.Where(ub => ub.UserId == uid)
            .Select(ub => ub.BadgeId).ToHashSetAsync();

        foreach (var badge in allBadges.Where(b => b.RequiredXp > 0 && !myBadgeIds.Contains(b.Id)))
        {
            if (totalXp >= badge.RequiredXp)
            {
                _db.UserBadges.Add(new UserBadge { UserId = uid, BadgeId = badge.Id });
                newlyEarned.Add(new NewlyEarned("badge", badge.Name, badge.IconEmoji, badge.Rarity));
            }
        }

        await CheckStreakBadge(uid, streak.CurrentStreak, 3,   "On a Roll",        myBadgeIds, allBadges, newlyEarned);
        await CheckStreakBadge(uid, streak.CurrentStreak, 7,   "Week Warrior",     myBadgeIds, allBadges, newlyEarned);
        await CheckStreakBadge(uid, streak.CurrentStreak, 30,  "Unstoppable",      myBadgeIds, allBadges, newlyEarned);
        await CheckStreakBadge(uid, streak.CurrentStreak, 100, "Legendary Streak", myBadgeIds, allBadges, newlyEarned);
        await CheckCountBadge(uid, metrics, "quizzes_passed",    1,  "Quiz Rookie",      myBadgeIds, allBadges, newlyEarned);
        await CheckCountBadge(uid, metrics, "perfect_scores",    1,  "Perfect Score",    myBadgeIds, allBadges, newlyEarned);
        await CheckCountBadge(uid, metrics, "quizzes_passed",    10, "Quiz Master",      myBadgeIds, allBadges, newlyEarned);
        await CheckCountBadge(uid, metrics, "courses_completed", 1,  "Course Complete",  myBadgeIds, allBadges, newlyEarned);
        await CheckCountBadge(uid, metrics, "courses_completed", 3,  "Committed",        myBadgeIds, allBadges, newlyEarned);
        await CheckCountBadge(uid, metrics, "courses_completed", 10, "Dedicated Scholar",myBadgeIds, allBadges, newlyEarned);

        await _db.SaveChangesAsync();
        return Ok(new { newlyEarned });
    }

    private async Task<Streak> GetOrCreateStreak(int userId)
    {
        var streak = await _db.Streaks.FirstOrDefaultAsync(s => s.UserId == userId);
        if (streak is null) { streak = new Streak { UserId = userId }; _db.Streaks.Add(streak); }
        return streak;
    }

    private static StreakResponse BuildStreakResponse(Streak streak)
    {
        var today = DateOnly.FromDateTime(DateTime.UtcNow);
        bool activeToday = streak.LastActivityDate == today;
        var weekActivity = Enumerable.Range(0, 7).Select(i =>
            today.AddDays(-6 + i) <= streak.LastActivityDate && streak.CurrentStreak > 6 - i ? 1 : 0
        ).ToArray();
        return new StreakResponse(streak.CurrentStreak, streak.LongestStreak,
            streak.LastActivityDate.ToString("yyyy-MM-dd"), activeToday, weekActivity);
    }

    private async Task<Dictionary<string, int>> ComputeMetrics(int userId, int currentStreak)
    {
        var sp = await _db.SkillProgresses.Where(p => p.UserId == userId).ToListAsync();
        var qa = await _db.QuizAttempts.Where(a => a.UserId == userId && a.IsPassed).ToListAsync();
        var en = await _db.Enrollments.Where(e => e.UserId == userId && e.CompletionDate != null).ToListAsync();
        var lc = await _db.SkillMasteryEvents.Where(e => e.UserId == userId && e.Source == "LessonComplete")
            .Select(e => e.SourceId).Distinct().CountAsync();
        return new Dictionary<string, int> {
            ["total_xp"]           = sp.Sum(p => p.CurrentXp),
            ["skills_mastered"]    = sp.Count(p => p.SkillLevel == "Expert"),
            ["quizzes_passed"]     = qa.Count,
            ["perfect_scores"]     = qa.Count(a => a.Score >= 100),
            ["courses_completed"]  = en.Count,
            ["lessons_completed"]  = lc,
            ["streak_days"]        = currentStreak,
        };
    }

    private async Task CheckStreakBadge(int userId, int currentStreak, int required,
        string badgeName, HashSet<int> myBadgeIds, List<Badge> allBadges, List<NewlyEarned> earned)
    {
        if (currentStreak < required) return;
        var badge = allBadges.FirstOrDefault(b => b.Name == badgeName);
        if (badge is null || myBadgeIds.Contains(badge.Id)) return;
        _db.UserBadges.Add(new UserBadge { UserId = userId, BadgeId = badge.Id });
        myBadgeIds.Add(badge.Id);
        earned.Add(new NewlyEarned("badge", badge.Name, badge.IconEmoji, badge.Rarity));
        await Task.CompletedTask;
    }

    private async Task CheckCountBadge(int userId, Dictionary<string, int> metrics,
        string metricKey, int required, string badgeName,
        HashSet<int> myBadgeIds, List<Badge> allBadges, List<NewlyEarned> earned)
    {
        if (!metrics.TryGetValue(metricKey, out int val) || val < required) return;
        var badge = allBadges.FirstOrDefault(b => b.Name == badgeName);
        if (badge is null || myBadgeIds.Contains(badge.Id)) return;
        _db.UserBadges.Add(new UserBadge { UserId = userId, BadgeId = badge.Id });
        myBadgeIds.Add(badge.Id);
        earned.Add(new NewlyEarned("badge", badge.Name, badge.IconEmoji, badge.Rarity));
        await Task.CompletedTask;
    }
}