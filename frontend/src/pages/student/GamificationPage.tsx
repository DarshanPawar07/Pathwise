import { useEffect, useState } from "react";
import {
  Trophy, Star, Flame, Zap, Target,
  Lock, CheckCircle2, ChevronRight,
  Medal, Users, Sparkles,
} from "lucide-react";
import { gamificationService } from "@/services/gamificationService";
import type {
  BadgeDto, AchievementDto, StreakDto,
  GamificationSummary, LeaderboardEntryDto,
} from "@/types";

// ── Rarity colours ─────────────────────────────────────────────────────────
const RARITY_STYLE: Record<string, { border: string; glow: string; label: string }> = {
  Common:    { border: "rgba(148,163,184,0.35)", glow: "rgba(148,163,184,0.10)", label: "#94a3b8" },
  Rare:      { border: "rgba(59,130,246,0.45)",  glow: "rgba(59,130,246,0.12)",  label: "#3b82f6" },
  Epic:      { border: "rgba(168,85,247,0.50)",  glow: "rgba(168,85,247,0.14)",  label: "#a855f7" },
  Legendary: { border: "rgba(245,158,11,0.55)",  glow: "rgba(245,158,11,0.16)",  label: "#f59e0b" },
};

const CATEGORY_ICON: Record<string, JSX.Element> = {
  Skills:  <Star size={13} />,
  Streak:  <Flame size={13} />,
  Quiz:    <Zap size={13} />,
  Course:  <Trophy size={13} />,
  General: <Sparkles size={13} />,
};

type Tab = "overview" | "badges" | "achievements" | "leaderboard";

// ── StatCard ────────────────────────────────────────────────────────────────
function StatCard({ icon, label, value, sub }: {
  icon: JSX.Element; label: string; value: string | number; sub?: string;
}) {
  return (
    <div style={{
      background: "hsl(var(--card))", border: "1px solid hsl(var(--border))",
      borderRadius: 16, padding: "20px 22px",
      display: "flex", alignItems: "center", gap: 16,
    }}>
      <div style={{
        width: 48, height: 48, borderRadius: 12, flexShrink: 0,
        background: "rgba(79,53,232,0.12)", border: "1px solid rgba(79,53,232,0.25)",
        display: "flex", alignItems: "center", justifyContent: "center", color: "#7c6ff7",
      }}>{icon}</div>
      <div>
        <div style={{ fontSize: "0.72rem", color: "hsl(var(--muted-foreground))", marginBottom: 2 }}>{label}</div>
        <div style={{ fontFamily: "Syne", fontWeight: 800, fontSize: "1.55rem", lineHeight: 1 }}>{value}</div>
        {sub && <div style={{ fontSize: "0.7rem", color: "hsl(var(--muted-foreground))", marginTop: 2 }}>{sub}</div>}
      </div>
    </div>
  );
}

// ── XpBar ───────────────────────────────────────────────────────────────────
function XpBar({ history }: { history: number[] }) {
  const max  = Math.max(...history, 1);
  const days = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
  const today  = new Date().getDay();
  const offset = today === 0 ? 6 : today - 1;
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 60 }}>
      {history.map((xp, i) => {
        const isToday = i === history.length - 1;
        const dayIdx  = (offset - (history.length - 1 - i) + 7) % 7;
        return (
          <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
            <div title={`${xp} XP`} style={{
              width: "100%", borderRadius: 6,
              height: `${Math.max(4, (xp / max) * 52)}px`,
              background: isToday
                ? "linear-gradient(180deg,#7c6ff7,#4f35e8)"
                : xp > 0 ? "rgba(124,111,247,0.4)" : "rgba(255,255,255,0.05)",
              transition: "height 0.4s ease",
            }} />
            <div style={{ fontSize: "0.6rem", color: isToday ? "#7c6ff7" : "hsl(var(--muted-foreground))" }}>
              {days[dayIdx]}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ── WeekDots ────────────────────────────────────────────────────────────────
function WeekDots({ activity }: { activity: number[] }) {
  const days = ["M","T","W","T","F","S","S"];
  return (
    <div style={{ display: "flex", gap: 6 }}>
      {activity.map((a, i) => (
        <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
          <div style={{
            width: 28, height: 28, borderRadius: 8,
            background: a ? "linear-gradient(135deg,#f59e0b,#ef4444)" : "rgba(255,255,255,0.05)",
            border: a ? "1px solid rgba(245,158,11,0.4)" : "1px solid hsl(var(--border))",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            {a ? <Flame size={14} color="#fff" /> : null}
          </div>
          <div style={{ fontSize: "0.58rem", color: "hsl(var(--muted-foreground))" }}>{days[i]}</div>
        </div>
      ))}
    </div>
  );
}

// ── BadgeCard ───────────────────────────────────────────────────────────────
function BadgeCard({ badge }: { badge: BadgeDto }) {
  const rs     = RARITY_STYLE[badge.rarity] ?? RARITY_STYLE.Common;
  const locked = !badge.isEarned;
  return (
    <div
      style={{
        background: locked ? "hsl(var(--card))" : `linear-gradient(135deg,hsl(var(--card)),${rs.glow})`,
        border: `1px solid ${locked ? "hsl(var(--border))" : rs.border}`,
        borderRadius: 16, padding: "20px 18px",
        display: "flex", flexDirection: "column", alignItems: "center", gap: 10,
        opacity: locked ? 0.55 : 1, transition: "transform 0.2s,box-shadow 0.2s",
        cursor: "default", textAlign: "center",
        boxShadow: locked ? "none" : `0 4px 24px ${rs.glow}`,
        position: "relative",
      }}
      onMouseEnter={e => { if (!locked) { const d = e.currentTarget as HTMLDivElement; d.style.transform = "translateY(-3px)"; d.style.boxShadow = `0 8px 32px ${rs.glow}`; }}}
      onMouseLeave={e => { const d = e.currentTarget as HTMLDivElement; d.style.transform = "none"; d.style.boxShadow = locked ? "none" : `0 4px 24px ${rs.glow}`; }}
    >
      {locked && (
        <div style={{ position: "absolute", top: 10, right: 10 }}>
          <Lock size={12} color="hsl(var(--muted-foreground))" />
        </div>
      )}
      <div style={{ fontSize: 36, lineHeight: 1, filter: locked ? "grayscale(1)" : "none" }}>
        {badge.iconEmoji}
      </div>
      <div>
        <div style={{ fontFamily: "Syne", fontWeight: 700, fontSize: "0.82rem", marginBottom: 4 }}>{badge.name}</div>
        <div style={{ fontSize: "0.68rem", color: "hsl(var(--muted-foreground))", lineHeight: 1.4 }}>{badge.description}</div>
      </div>
      <div style={{
        fontSize: "0.6rem", fontWeight: 700, textTransform: "uppercase",
        color: locked ? "hsl(var(--muted-foreground))" : rs.label,
        background: locked ? "rgba(255,255,255,0.04)" : rs.glow,
        border: `1px solid ${locked ? "hsl(var(--border))" : rs.border}`,
        borderRadius: 6, padding: "3px 8px",
      }}>
        {badge.rarity}
      </div>
      {badge.isEarned && badge.earnedAt && (
        <div style={{ fontSize: "0.6rem", color: "hsl(var(--muted-foreground))" }}>
          Earned {new Date(badge.earnedAt).toLocaleDateString()}
        </div>
      )}
      {!badge.isEarned && badge.requiredXp > 0 && (
        <div style={{ fontSize: "0.6rem", color: "hsl(var(--muted-foreground))" }}>
          Requires {badge.requiredXp.toLocaleString()} XP
        </div>
      )}
    </div>
  );
}

// ── AchievementRow ──────────────────────────────────────────────────────────
function AchievementRow({ ach }: { ach: AchievementDto }) {
  const pct = Math.min(100, ach.progressPct);
  return (
    <div
      style={{
        background: "hsl(var(--card))", border: "1px solid hsl(var(--border))",
        borderRadius: 14, padding: "16px 20px",
        display: "flex", alignItems: "center", gap: 16,
        opacity: ach.isCompleted ? 1 : 0.85, transition: "border-color 0.2s",
      }}
      onMouseEnter={e => (e.currentTarget.style.borderColor = "rgba(124,111,247,0.4)")}
      onMouseLeave={e => (e.currentTarget.style.borderColor = "hsl(var(--border))")}
    >
      <div style={{ fontSize: 28, flexShrink: 0 }}>{ach.iconEmoji}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
          <span style={{ fontFamily: "Syne", fontWeight: 700, fontSize: "0.88rem" }}>{ach.name}</span>
          <span style={{
            fontSize: "0.58rem", fontWeight: 700, textTransform: "uppercase",
            background: "rgba(124,111,247,0.12)", border: "1px solid rgba(124,111,247,0.25)",
            color: "#7c6ff7", borderRadius: 5, padding: "2px 6px",
            display: "flex", alignItems: "center", gap: 3,
          }}>
            {CATEGORY_ICON[ach.category] ?? <Sparkles size={10} />} {ach.category}
          </span>
        </div>
        <div style={{ fontSize: "0.72rem", color: "hsl(var(--muted-foreground))", marginBottom: 8 }}>
          {ach.description}
        </div>
        <div style={{ height: 5, borderRadius: 99, background: "rgba(255,255,255,0.07)", overflow: "hidden" }}>
          <div style={{
            height: "100%", borderRadius: 99, width: `${pct}%`,
            background: ach.isCompleted
              ? "linear-gradient(90deg,#22c55e,#16a34a)"
              : "linear-gradient(90deg,#7c6ff7,#4f35e8)",
            transition: "width 0.6s ease",
          }} />
        </div>
        <div style={{ fontSize: "0.62rem", color: "hsl(var(--muted-foreground))", marginTop: 4 }}>
          {ach.currentValue} / {ach.targetValue} · {pct}%
        </div>
      </div>
      <div style={{ flexShrink: 0, textAlign: "right" }}>
        {ach.isCompleted
          ? <CheckCircle2 size={22} color="#22c55e" />
          : <div style={{ fontFamily: "Syne", fontWeight: 800, fontSize: "0.85rem", color: "#7c6ff7" }}>+{ach.xpReward} XP</div>
        }
      </div>
    </div>
  );
}

// ── LeaderRow ───────────────────────────────────────────────────────────────
function LeaderRow({ entry, isMe }: { entry: LeaderboardEntryDto; isMe: boolean }) {
  const rankColor = entry.rank === 1 ? "#f59e0b" : entry.rank === 2 ? "#94a3b8" : entry.rank === 3 ? "#cd7c2f" : "hsl(var(--muted-foreground))";
  return (
    <div
      style={{
        display: "grid", gridTemplateColumns: "48px 1fr auto auto",
        alignItems: "center", gap: 12, padding: "14px 20px",
        background: isMe ? "rgba(79,53,232,0.08)" : "hsl(var(--card))",
        border: isMe ? "1px solid rgba(79,53,232,0.35)" : "1px solid hsl(var(--border))",
        borderRadius: 14, transition: "border-color 0.2s",
      }}
      onMouseEnter={e => { if (!isMe) (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(124,111,247,0.3)"; }}
      onMouseLeave={e => { if (!isMe) (e.currentTarget as HTMLDivElement).style.borderColor = "hsl(var(--border))"; }}
    >
      <div style={{ fontFamily: "Syne", fontWeight: 900, fontSize: entry.rank <= 3 ? "1.2rem" : "0.95rem", color: rankColor, textAlign: "center" }}>
        {entry.rank <= 3 ? ["🥇","🥈","🥉"][entry.rank - 1] : `#${entry.rank}`}
      </div>
      <div>
        <div style={{ fontFamily: "Syne", fontWeight: 700, fontSize: "0.88rem" }}>
          {entry.fullName} {isMe && <span style={{ fontSize: "0.65rem", color: "#7c6ff7" }}>(you)</span>}
        </div>
        <div style={{ fontSize: "0.68rem", color: "hsl(var(--muted-foreground))" }}>
          {entry.topBadgeEmoji} {entry.badgeCount} badges · 🔥 {entry.currentStreak}d streak
        </div>
      </div>
      <div style={{ textAlign: "right" }}>
        <div style={{ fontFamily: "Syne", fontWeight: 800, fontSize: "0.95rem", color: "#7c6ff7" }}>{entry.totalXp.toLocaleString()}</div>
        <div style={{ fontSize: "0.62rem", color: "hsl(var(--muted-foreground))" }}>XP</div>
      </div>
      <div style={{ textAlign: "right" }}>
        <div style={{ fontFamily: "Syne", fontWeight: 700, fontSize: "0.88rem" }}>{entry.masteredSkills}</div>
        <div style={{ fontSize: "0.62rem", color: "hsl(var(--muted-foreground))" }}>skills</div>
      </div>
    </div>
  );
}

// ── Main Page ───────────────────────────────────────────────────────────────
export default function GamificationPage() {
  const [tab, setTab]                   = useState<Tab>("overview");
  const [summary, setSummary]           = useState<GamificationSummary | null>(null);
  const [badges, setBadges]             = useState<BadgeDto[]>([]);
  const [achievements, setAchievements] = useState<AchievementDto[]>([]);
  const [streak, setStreak]             = useState<StreakDto | null>(null);
  const [leaderboard, setLeaderboard]   = useState<LeaderboardEntryDto[]>([]);
  const [loading, setLoading]           = useState(true);
  const [badgeFilter, setBadgeFilter]   = useState("All");
  const [achFilter, setAchFilter]       = useState("All");

  useEffect(() => {
    Promise.all([
      gamificationService.getMySummary(),
      gamificationService.getBadges(),
      gamificationService.getAchievements(),
      gamificationService.getStreak(),
      gamificationService.getLeaderboard(),
    ]).then(([s, b, a, st, l]) => {
      setSummary(s); setBadges(b); setAchievements(a); setStreak(st); setLeaderboard(l);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  const badgeCategories = ["All", ...Array.from(new Set(badges.map(b => b.category)))];
  const achCategories   = ["All", ...Array.from(new Set(achievements.map(a => a.category)))];
  const filteredBadges  = badgeFilter === "All" ? badges : badges.filter(b => b.category === badgeFilter);
  const filteredAch     = achFilter   === "All" ? achievements : achievements.filter(a => a.category === achFilter);

  const tabStyle = (t: Tab) => ({
    padding: "8px 20px", borderRadius: 10, cursor: "pointer", fontSize: "0.82rem",
    fontFamily: "Syne", fontWeight: 600, border: "none",
    background: tab === t ? "rgba(79,53,232,0.18)" : "transparent",
    color: tab === t ? "#7c6ff7" : "hsl(var(--muted-foreground))",
    borderBottom: tab === t ? "2px solid #7c6ff7" : "2px solid transparent",
    transition: "all 0.2s",
  } as React.CSSProperties);

  const filterBtn = (val: string, cur: string, set: (v: string) => void) => (
    <button key={val} onClick={() => set(val)} style={{
      padding: "5px 14px", borderRadius: 8, cursor: "pointer", fontSize: "0.72rem",
      fontFamily: "Syne", fontWeight: 600,
      background: cur === val ? "rgba(79,53,232,0.18)" : "rgba(255,255,255,0.04)",
      color: cur === val ? "#7c6ff7" : "hsl(var(--muted-foreground))",
      border: cur === val ? "1px solid rgba(79,53,232,0.35)" : "1px solid hsl(var(--border))",
      transition: "all 0.2s",
    }}>{val}</button>
  );

  if (loading) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "60vh", gap: 12, flexDirection: "column" }}>
      <div style={{ width: 40, height: 40, borderRadius: "50%", border: "3px solid rgba(79,53,232,0.2)", borderTopColor: "#7c6ff7", animation: "spin 0.8s linear infinite" }} />
      <div style={{ fontSize: "0.8rem", color: "hsl(var(--muted-foreground))" }}>Loading achievements…</div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  return (
    <div style={{ padding: "28px 32px", maxWidth: 1100, margin: "0 auto" }}>

      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 6 }}>
          <div style={{
            width: 40, height: 40, borderRadius: 12,
            background: "linear-gradient(135deg,rgba(245,158,11,0.2),rgba(79,53,232,0.2))",
            border: "1px solid rgba(245,158,11,0.3)",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <Trophy size={20} color="#f59e0b" />
          </div>
          <div>
            <h1 style={{ fontFamily: "Syne", fontWeight: 800, fontSize: "1.5rem", margin: 0 }}>
              Achievements & Rewards
            </h1>
            <p style={{ margin: 0, fontSize: "0.78rem", color: "hsl(var(--muted-foreground))" }}>
              Track your progress, earn badges, climb the leaderboard
            </p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 4, marginBottom: 28, borderBottom: "1px solid hsl(var(--border))" }}>
        {(["overview","badges","achievements","leaderboard"] as Tab[]).map(t => (
          <button key={t} style={tabStyle(t)} onClick={() => setTab(t)}>
            {t === "overview" ? "📊 Overview" : t === "badges" ? "🏅 Badges" : t === "achievements" ? "⭐ Achievements" : "🏆 Leaderboard"}
          </button>
        ))}
      </div>

      {/* ── OVERVIEW ── */}
      {tab === "overview" && summary && streak && (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%, 200px),1fr))", gap: 14 }}>
            <StatCard icon={<Zap size={20} />}   label="Total XP"        value={summary.totalXp.toLocaleString()} sub="experience points" />
            <StatCard icon={<Medal size={20} />}  label="Badges Earned"   value={summary.totalBadges} sub={`of ${badges.length} total`} />
            <StatCard icon={<Star size={20} />}   label="Achievements"    value={summary.totalAchievements} sub="completed" />
            <StatCard icon={<Target size={20} />} label="Skills Mastered" value={summary.masteredSkills} sub="expert level" />
          </div>

          <div className="ui-grid-two" style={{ display: "grid", gap: 14 }}>
            {/* Streak */}
            <div style={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 16, padding: "22px 24px" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
                <div>
                  <div style={{ fontFamily: "Syne", fontWeight: 700, fontSize: "0.95rem" }}>Daily Streak</div>
                  <div style={{ fontSize: "0.72rem", color: "hsl(var(--muted-foreground))" }}>
                    {streak.isActiveToday ? "✅ Active today" : "⚠️ Study today to keep it going!"}
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontFamily: "Syne", fontWeight: 900, fontSize: "2.2rem", color: "#f59e0b", lineHeight: 1 }}>{streak.currentStreak}</div>
                  <div style={{ fontSize: "0.65rem", color: "hsl(var(--muted-foreground))" }}>days · best {streak.longestStreak}</div>
                </div>
              </div>
              <WeekDots activity={streak.weekActivity} />
            </div>

            {/* XP History */}
            <div style={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 16, padding: "22px 24px" }}>
              <div style={{ fontFamily: "Syne", fontWeight: 700, fontSize: "0.95rem", marginBottom: 4 }}>XP This Week</div>
              <div style={{ fontSize: "0.72rem", color: "hsl(var(--muted-foreground))", marginBottom: 16 }}>
                Total earned: {summary.xpHistory.reduce((a, b) => a + b, 0)} XP
              </div>
              <XpBar history={summary.xpHistory} />
            </div>
          </div>

          {summary.recentBadges.length > 0 && (
            <div style={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 16, padding: "22px 24px" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
                <div style={{ fontFamily: "Syne", fontWeight: 700, fontSize: "0.95rem" }}>Recent Badges</div>
                <button onClick={() => setTab("badges")} style={{ background: "none", border: "none", cursor: "pointer", color: "#7c6ff7", fontSize: "0.75rem", display: "flex", alignItems: "center", gap: 4 }}>
                  View all <ChevronRight size={14} />
                </button>
              </div>
              <div className="ui-grid-three" style={{ display: "grid", gap: 12 }}>
                {summary.recentBadges.map(b => <BadgeCard key={b.id} badge={b} />)}
              </div>
            </div>
          )}

          {summary.inProgressAchievements.length > 0 && (
            <div style={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 16, padding: "22px 24px" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
                <div style={{ fontFamily: "Syne", fontWeight: 700, fontSize: "0.95rem" }}>In Progress</div>
                <button onClick={() => setTab("achievements")} style={{ background: "none", border: "none", cursor: "pointer", color: "#7c6ff7", fontSize: "0.75rem", display: "flex", alignItems: "center", gap: 4 }}>
                  View all <ChevronRight size={14} />
                </button>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {summary.inProgressAchievements.map(a => <AchievementRow key={a.id} ach={a} />)}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── BADGES ── */}
      {tab === "badges" && (
        <div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
            <div style={{ fontSize: "0.82rem", color: "hsl(var(--muted-foreground))" }}>
              {badges.filter(b => b.isEarned).length} of {badges.length} earned
            </div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {badgeCategories.map(c => filterBtn(c, badgeFilter, setBadgeFilter))}
            </div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(min(100%, 160px),1fr))", gap: 14 }}>
            {filteredBadges.map(b => <BadgeCard key={b.id} badge={b} />)}
          </div>
          {filteredBadges.length === 0 && (
            <div style={{ textAlign: "center", padding: "48px 0", color: "hsl(var(--muted-foreground))" }}>No badges in this category yet.</div>
          )}
        </div>
      )}

      {/* ── ACHIEVEMENTS ── */}
      {tab === "achievements" && (
        <div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
            <div style={{ fontSize: "0.82rem", color: "hsl(var(--muted-foreground))" }}>
              {achievements.filter(a => a.isCompleted).length} of {achievements.length} completed
            </div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {achCategories.map(c => filterBtn(c, achFilter, setAchFilter))}
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {filteredAch
              .sort((a, b) => (a.isCompleted ? 1 : 0) - (b.isCompleted ? 1 : 0) || b.progressPct - a.progressPct)
              .map(a => <AchievementRow key={a.id} ach={a} />)}
          </div>
          {filteredAch.length === 0 && (
            <div style={{ textAlign: "center", padding: "48px 0", color: "hsl(var(--muted-foreground))" }}>No achievements in this category yet.</div>
          )}
        </div>
      )}

      {/* ── LEADERBOARD ── */}
      {tab === "leaderboard" && (
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 18 }}>
            <Users size={16} color="hsl(var(--muted-foreground))" />
            <span style={{ fontSize: "0.82rem", color: "hsl(var(--muted-foreground))" }}>
              Top {leaderboard.length} learners by total XP
            </span>
          </div>

          {leaderboard.length >= 3 && (
            <div className="ui-grid-three" style={{ display: "grid", gap: 12, marginBottom: 20, alignItems: "flex-end" }}>
              {[leaderboard[1], leaderboard[0], leaderboard[2]].map((entry, podiumIdx) => {
                const podiumColors = ["#94a3b8","#f59e0b","#cd7c2f"];
                const colColor     = podiumColors[podiumIdx];
                return (
                  <div key={entry.userId} style={{
                    background: "hsl(var(--card))", border: `1px solid ${colColor}44`,
                    borderRadius: 16, padding: "20px 16px", textAlign: "center",
                    display: "flex", flexDirection: "column", alignItems: "center", gap: 8,
                    boxShadow: `0 4px 24px ${colColor}22`,
                    minHeight: podiumIdx === 1 ? 150 : 110,
                    justifyContent: "flex-end",
                  }}>
                    <div style={{ fontSize: 32 }}>{["🥈","🥇","🥉"][podiumIdx]}</div>
                    <div style={{ fontFamily: "Syne", fontWeight: 700, fontSize: "0.85rem" }}>{entry.fullName}</div>
                    <div style={{ fontFamily: "Syne", fontWeight: 900, fontSize: "1.1rem", color: colColor }}>
                      {entry.totalXp.toLocaleString()} XP
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {leaderboard.map(entry => <LeaderRow key={entry.userId} entry={entry} isMe={false} />)}
          </div>

          {leaderboard.length === 0 && (
            <div style={{ textAlign: "center", padding: "48px 0", color: "hsl(var(--muted-foreground))" }}>
              No leaderboard data yet. Start earning XP!
            </div>
          )}
        </div>
      )}
    </div>
  );
}