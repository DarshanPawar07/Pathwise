import { useEffect, useState } from "react";
import { Flame } from "lucide-react";
import { Link } from "react-router-dom";
import { gamificationService } from "@/services/gamificationService";
import type { StreakDto } from "@/types";

export function StreakWidget() {
  const [streak, setStreak]   = useState<StreakDto | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    gamificationService.getStreak().then(setStreak).catch(console.error).finally(() => setLoading(false));
  }, []);

  return (
    <Link to="/student/achievements" style={{ textDecoration: "none" }}>
      <div style={{ background: "hsl(var(--card))", borderRadius: 14,
        border: "1px solid hsl(var(--border))", padding: "16px 18px",
        display: "flex", alignItems: "center", gap: 14, cursor: "pointer",
        transition: "box-shadow 0.2s" }}
        onMouseEnter={e => (e.currentTarget.style.boxShadow = "0 4px 20px rgba(245,158,11,0.15)")}
        onMouseLeave={e => (e.currentTarget.style.boxShadow = "none")}>
        <div style={{ width: 48, height: 48, borderRadius: 12, flexShrink: 0,
          background: (streak?.currentStreak ?? 0) > 0
            ? "linear-gradient(135deg, rgba(245,158,11,0.15), rgba(239,68,68,0.10))"
            : "hsl(var(--muted))",
          display: "flex", alignItems: "center", justifyContent: "center",
          border: (streak?.currentStreak ?? 0) > 0
            ? "1px solid rgba(245,158,11,0.3)" : "1px solid hsl(var(--border))" }}>
          <Flame size={22} color={(streak?.currentStreak ?? 0) > 0 ? "#f59e0b" : "hsl(var(--muted-foreground))"} />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: "Syne", fontWeight: 700, fontSize: "0.9rem", marginBottom: 2 }}>Daily Streak</div>
          <div style={{ fontSize: "0.78rem", color: "hsl(var(--muted-foreground))" }}>
            {loading ? "Loading..." : (streak?.currentStreak ?? 0) > 0
              ? (streak?.isActiveToday ? "✅ Active today" : "⚠️ Study to continue")
              : "Start your streak today!"}
          </div>
        </div>
        <div style={{ fontFamily: "Syne", fontWeight: 900, fontSize: "1.8rem", lineHeight: 1,
          color: (streak?.currentStreak ?? 0) > 0 ? "#f59e0b" : "hsl(var(--muted-foreground))", flexShrink: 0 }}>
          {loading ? "—" : streak?.currentStreak ?? 0}
          <div style={{ fontSize: "0.6rem", fontWeight: 600, color: "hsl(var(--muted-foreground))" }}>days</div>
        </div>
      </div>
    </Link>
  );
}