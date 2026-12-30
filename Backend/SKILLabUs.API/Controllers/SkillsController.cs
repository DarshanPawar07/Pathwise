using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SKILLabUs.Domain.Entities;
using SKILLabUs.Persistence;

namespace SKILLabUs.API.Controllers;

public record SkillDto(
    int Id, string Name, string? Description,
    int CategoryId, string CategoryName,
    int MaxXp, string? IconUrl);

public record SkillProgressDto(
    int SkillId, string SkillName, string CategoryName,
    int CurrentXp, int MaxXp, decimal MasteryScore,
    string SkillLevel, double ProgressPct);

public record SkillGapDto(
    int SkillId, string SkillName, string CategoryName,
    string Status,
    int? PrerequisiteSkillId,
    string? PrerequisiteSkillName);

[ApiController]
[Route("api/skills")]
[Authorize]
public class SkillsController : ControllerBase
{
    private readonly AppDbContext _db;
    public SkillsController(AppDbContext db) => _db = db;

    private int UserId =>
        int.Parse(User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value ?? "0");

    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> GetAll()
    {
        var skills = await _db.Skills
            .Include(s => s.Category)
            .Select(s => new SkillDto(s.Id, s.Name, s.Description,
                s.CategoryId, s.Category.Name, s.MaxXp, s.IconUrl))
            .ToListAsync();
        return Ok(skills);
    }

    [HttpGet("{id:int}")]
    [AllowAnonymous]
    public async Task<IActionResult> GetById(int id)
    {
        var s = await _db.Skills.Include(x => x.Category)
            .Include(x => x.Dependencies).ThenInclude(d => d.Prerequisite)
            .FirstOrDefaultAsync(x => x.Id == id);
        if (s is null) return NotFound();

        return Ok(new
        {
            s.Id, s.Name, s.Description, s.CategoryId,
            CategoryName = s.Category.Name, s.MaxXp, s.IconUrl,
            Prerequisites = s.Dependencies.Select(d => new
            {
                d.Prerequisite.Id, d.Prerequisite.Name
            })
        });
    }

    [HttpGet("my-progress")]
    public async Task<IActionResult> GetMyProgress()
    {
        var uid = UserId;
        var allSkills = await _db.Skills.Include(s => s.Category).ToListAsync();
        var myProgress = await _db.SkillProgresses
            .Where(p => p.UserId == uid)
            .ToListAsync();

        var result = allSkills.Select(s =>
        {
            var prog = myProgress.FirstOrDefault(p => p.SkillId == s.Id);
            return new SkillProgressDto(
                s.Id, s.Name, s.Category.Name,
                prog?.CurrentXp ?? 0, s.MaxXp,
                prog?.MasteryScore ?? 0,
                prog?.SkillLevel ?? "Beginner",
                s.MaxXp == 0 ? 0 : Math.Round((prog?.CurrentXp ?? 0) * 100.0 / s.MaxXp, 1));
        }).ToList();

        return Ok(result);
    }

    [HttpGet("gap-analysis")]
    public async Task<IActionResult> GetGapAnalysis()
    {
        var uid = UserId;
        var allSkills = await _db.Skills
            .Include(s => s.Category)
            .Include(s => s.Dependencies).ThenInclude(d => d.Prerequisite)
            .ToListAsync();

        var myProgress = await _db.SkillProgresses
            .Where(p => p.UserId == uid)
            .ToDictionaryAsync(p => p.SkillId);

        var gaps = allSkills.Select(s =>
        {
            var prog = myProgress.GetValueOrDefault(s.Id);
            string status = prog is null ? "not-started"
                : prog.SkillLevel == "Expert" ? "mastered"
                : "in-progress";

            var prereq = s.Dependencies.FirstOrDefault();
            return new SkillGapDto(
                s.Id, s.Name, s.Category.Name, status,
                prereq?.Prerequisite.Id, prereq?.Prerequisite.Name);
        }).ToList();

        return Ok(gaps);
    }
}