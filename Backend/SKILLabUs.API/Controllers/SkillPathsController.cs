using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SKILLabUs.Domain.Entities;
using SKILLabUs.Persistence;

namespace SKILLabUs.API.Controllers;

[ApiController]
[Route("api/skill-paths")]
public class SkillPathsController : ControllerBase
{
    private readonly AppDbContext _db;
    public SkillPathsController(AppDbContext db) => _db = db;

    private int? UserId =>
        User.Identity?.IsAuthenticated == true
            ? int.Parse(User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value ?? "0")
            : null;

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var uid = UserId;
        var paths = await _db.SkillPaths
            .Where(p => p.IsPublished)
            .Include(p => p.Items).ThenInclude(i => i.Skill).ThenInclude(s => s.Category)
            .OrderBy(p => p.Id)
            .ToListAsync();

        IReadOnlyDictionary<int, SkillProgress> myProgress =
            uid.HasValue
                ? (await _db.SkillProgresses.Where(p => p.UserId == uid.Value).ToListAsync())
                    .ToDictionary(p => p.SkillId)
                : new Dictionary<int, SkillProgress>();

        var result = paths.Select(path =>
        {
            var skills = path.Items.OrderBy(i => i.OrderIndex).Select(item =>
            {
                var prog = myProgress.GetValueOrDefault(item.SkillId);
                string status = prog is null ? "locked"
                    : prog.SkillLevel == "Expert" ? "completed"
                    : "in-progress";
                return new
                {
                    id = item.SkillId.ToString(),
                    name = item.Skill.Name,
                    status,
                    duration = $"{item.Skill.MaxXp / 10} hrs"
                };
            }).ToList();

            int completed = skills.Count(s => s.status == "completed");
            double progress = skills.Count == 0 ? 0
                : Math.Round(completed * 100.0 / skills.Count, 0);

            return new
            {
                id = path.Id,
                title = path.Title,
                description = path.Description ?? "",
                difficulty = path.Difficulty,
                progress,
                totalSkills = skills.Count,
                completedSkills = completed,
                estimatedTime = $"{path.EstimatedHours}h",
                skills
            };
        });

        return Ok(result);
    }
}