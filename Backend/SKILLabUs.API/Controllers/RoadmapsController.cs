using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SKILLabUs.Domain.Entities;
using SKILLabUs.Persistence;

namespace SKILLabUs.API.Controllers;

[ApiController]
[Route("api/roadmaps")]
public class RoadmapsController : ControllerBase
{
    private readonly AppDbContext _db;
    public RoadmapsController(AppDbContext db) => _db = db;

    private int? UserId =>
        User.Identity?.IsAuthenticated == true
            ? int.Parse(User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value ?? "0")
            : null;

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var roadmaps = await _db.Roadmaps
            .Where(r => r.IsPublished)
            .Include(r => r.Phases).ThenInclude(ph => ph.Path).ThenInclude(p => p!.Items).ThenInclude(i => i.Skill)
            .Include(r => r.Milestones)
            .OrderBy(r => r.Id)
            .ToListAsync();

        var uid = UserId;
        IReadOnlyDictionary<int, SkillProgress> myProgress =
            uid.HasValue
                ? (await _db.SkillProgresses.Where(p => p.UserId == uid.Value).ToListAsync())
                    .ToDictionary(p => p.SkillId)
                : new Dictionary<int, SkillProgress>();

        var result = roadmaps.Select(r =>
        {
            var phases = r.Phases.OrderBy(ph => ph.PhaseOrder).Select(ph =>
            {
                var skills = ph.Path?.Items.OrderBy(i => i.OrderIndex).Select(item =>
                {
                    var prog = myProgress.GetValueOrDefault(item.SkillId);
                    string status = prog is null ? "locked"
                        : prog.SkillLevel == "Expert" ? "completed"
                        : "in-progress";
                    return new { id = item.SkillId, name = item.Skill.Name, status };
                }).ToList() ?? new();

                int completedSkills = skills.Count(s => s.status == "completed");
                bool phaseComplete = skills.Count > 0 && completedSkills == skills.Count;

                return new
                {
                    id = ph.Id,
                    title = ph.Title,
                    description = ph.Description,
                    phaseOrder = ph.PhaseOrder,
                    pathId = ph.PathId,
                    pathTitle = ph.Path?.Title,
                    skills,
                    completedSkills,
                    totalSkills = skills.Count,
                    isComplete = phaseComplete
                };
            }).ToList();

            int totalPhases = phases.Count;
            int completedPhases = phases.Count(ph => ph.isComplete);
            double overallProgress = totalPhases == 0 ? 0
                : Math.Round(completedPhases * 100.0 / totalPhases, 0);

            return new
            {
                r.Id, r.Title, r.Description, r.Goal,
                phases,
                milestones = r.Milestones.OrderBy(m => m.OrderIndex)
                    .Select(m => new { m.Id, m.Title, m.Description, m.PhaseId, m.OrderIndex }),
                totalPhases,
                completedPhases,
                overallProgress
            };
        });

        return Ok(result);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var r = await _db.Roadmaps
            .Include(r => r.Phases).ThenInclude(ph => ph.Path).ThenInclude(p => p!.Items).ThenInclude(i => i.Skill)
            .Include(r => r.Milestones)
            .FirstOrDefaultAsync(r => r.Id == id && r.IsPublished);
        if (r is null) return NotFound();
        return Ok(r);
    }
}