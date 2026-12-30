import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  BookOpen, TrendingUp, Target, Clock, Award,
  ArrowRight, Flame, Calendar, Star, ChevronRight, Loader2,
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import { useAuthStore } from "@/store/authStore";
import { progressService } from "@/services/progressService";
import { courseService } from "@/services/courseService";
import type { StudentProgressSummary, CourseResponse } from "@/types";

const card: React.CSSProperties = {
  background: "hsl(var(--card))",
  borderRadius: "20px",
  border: "1px solid hsl(var(--border))",
  boxShadow: "0 4px 20px rgba(79,53,232,0.08)",
  padding: "24px",
};

function ProgressBar({ value, color = "#4f35e8" }: { value: number; color?: string }) {
  return (
    <div style={{ height: "7px", borderRadius: "999px", background: "rgba(79,53,232,0.10)", overflow: "hidden" }}>
      <div style={{ height: "100%", width: `${Math.min(100, Math.max(0, value))}%`, background: color, borderRadius: "999px" }} />
    </div>
  );
}

function difficultyColor(level: string) {
  if (level === "Beginner") return "#10b981";
  if (level === "Advanced") return "#ef4444";
  return "#f59e0b";
}

export function StudentDashboard() {
  const { user } = useAuthStore();
  const [summary, setSummary] = useState<StudentProgressSummary | null>(null);
  const [enrolled, setEnrolled] = useState<CourseResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    // FIX: no userId in URL — backend reads from JWT claims
    Promise.all([
      progressService.getSummary(),
      courseService.getEnrolled(),
    ])
      .then(([s, e]) => {
        setSummary(s);
        setEnrolled(e);
      })
      .catch((err) => {
        console.error(err);
        setError("Could not load dashboard data. Please try again.");
      })
      .finally(() => setLoading(false));
  }, [user]);

  const firstName = user?.fullName?.split(" ")[0] ?? "there";

  const statCards = [
    {
      label: "Learning Streak",
      value: `${summary?.currentStreak ?? 0} Days`,
      sub: "Keep it up! 🔥",
      icon: <Flame size={18} color="#f97316" />,
      iconBg: "rgba(249,115,22,0.12)",
    },
    {
      label: "Courses Enrolled",
      value: `${summary?.coursesEnrolled ?? 0}`,
      sub: `${summary?.coursesCompleted ?? 0} completed`,
      icon: <BookOpen size={18} color="#4f35e8" />,
      iconBg: "rgba(79,53,232,0.12)",
    },
    {
      label: "Skills Mastered",
      value: `${summary?.skillsMastered ?? 0}`,
      sub: "Total skills",
      icon: <Award size={18} color="#7c5cff" />,
      iconBg: "rgba(124,92,255,0.12)",
    },
    {
      label: "Estimated study time",
      value: `${summary?.totalStudyHours ?? 0}h`,
      sub: "Total hours",
      icon: <Clock size={18} color="#06b6d4" />,
      iconBg: "rgba(6,182,212,0.12)",
    },
  ];

  if (loading)
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "60vh", flexDirection: "column", gap: "12px" }}>
        <Loader2 size={32} color="#4f35e8" style={{ animation: "spin 1s linear infinite" }} />
        <p style={{ color: "hsl(var(--muted-foreground))", fontSize: "14px" }}>Loading your dashboard...</p>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );

  return (
    <div style={{ fontFamily: "'DM Sans', sans-serif", color: "hsl(var(--foreground))" }}>
      <div style={{ marginBottom: "28px" }}>
        <h1 style={{ fontFamily: "'Syne', sans-serif", fontSize: "28px", fontWeight: 700, margin: 0, letterSpacing: "-0.5px" }}>
          Welcome back, {firstName}! 👋
        </h1>
        <p style={{ color: "hsl(var(--muted-foreground))", fontSize: "15px", margin: "6px 0 0" }}>
          Let's continue building your skills today
        </p>
      </div>

      {/* Error banner */}
      {error && (
        <div style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.20)", borderRadius: "12px", padding: "12px 16px", marginBottom: "20px", color: "#b91c1c", fontSize: "13px" }}>
          {error}
        </div>
      )}

      {/* Stat Cards */}
      <div className="ui-grid-four" style={{ display: "grid", gap: "16px", marginBottom: "28px" }}>
        {statCards.map((s) => (
          <div key={s.label} style={card}>
            <div className="ui-page-header" style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "16px" }}>
              <p style={{ fontSize: "13px", color: "hsl(var(--muted-foreground))", fontWeight: 500, margin: 0 }}>{s.label}</p>
              <div style={{ width: "42px", height: "42px", borderRadius: "12px", background: s.iconBg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                {s.icon}
              </div>
            </div>
            <p style={{ fontFamily: "'Syne', sans-serif", fontSize: "28px", fontWeight: 700, margin: "0 0 4px", letterSpacing: "-0.5px" }}>{s.value}</p>
            <p style={{ fontSize: "12px", color: "hsl(var(--muted-foreground))", margin: 0 }}>{s.sub}</p>
          </div>
        ))}
      </div>

      <div className="ui-grid-sidebar" style={{ display: "grid", gap: "24px" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>

          {/* Continue Learning */}
          <div style={card}>
            <div style={{ marginBottom: "20px" }}>
              <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: "18px", fontWeight: 700, margin: 0 }}>Continue Learning</h2>
              <p style={{ color: "hsl(var(--muted-foreground))", fontSize: "13px", margin: "4px 0 0" }}>Pick up where you left off</p>
            </div>
            {enrolled.length === 0 ? (
              <div style={{ textAlign: "center", padding: "40px 20px" }}>
                <BookOpen size={36} color="rgba(79,53,232,0.20)" style={{ margin: "0 auto 12px" }} />
                <p style={{ fontWeight: 600, color: "hsl(var(--muted-foreground))", margin: "0 0 6px" }}>No courses yet</p>
                <p style={{ fontSize: "13px", color: "hsl(var(--muted-foreground))", margin: "0 0 16px" }}>Browse available courses to get started</p>
                <Link to="/student/courses" style={{ display: "inline-flex", alignItems: "center", gap: "6px", padding: "10px 20px", borderRadius: "10px", background: "#4f35e8", color: "#fff", fontWeight: 600, fontSize: "13px", textDecoration: "none" }}>
                  Browse Courses <ArrowRight size={13} />
                </Link>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                {enrolled.slice(0, 3).map((course) => {
                  const prog = summary?.courseProgress?.find((p) => p.courseId === course.id);
                  const pct = prog?.progressPercentage ?? 0;
                  return (
                    <div key={course.id} style={{ display: "flex", gap: "16px", padding: "16px", borderRadius: "14px", border: "1px solid hsl(var(--border))", background: "hsl(var(--muted))" }}>
                      <div style={{ position: "relative", flexShrink: 0 }}>
                        {course.thumbnailUrl
                          ? <img src={course.thumbnailUrl} alt={course.courseTitle} style={{ width: "88px", height: "88px", borderRadius: "12px", objectFit: "cover" }} />
                          : <div style={{ width: "88px", height: "88px", borderRadius: "12px", background: "rgba(79,53,232,0.10)", display: "flex", alignItems: "center", justifyContent: "center" }}><BookOpen size={28} color="#4f35e8" /></div>
                        }
                        <span style={{ position: "absolute", bottom: "6px", left: "6px", background: difficultyColor(course.difficultyLevel), color: "#fff", fontSize: "10px", fontWeight: 600, padding: "2px 7px", borderRadius: "999px" }}>
                          {course.difficultyLevel}
                        </span>
                      </div>
                      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "8px", minWidth: 0 }}>
                        <div className="ui-page-header" style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "8px" }}>
                          <div>
                            <h4 style={{ fontWeight: 600, fontSize: "15px", margin: 0 }}>{course.courseTitle}</h4>
                            <p style={{ fontSize: "12px", color: "hsl(var(--muted-foreground))", margin: "2px 0 0" }}>by {course.instructorName}</p>
                          </div>
                          <span style={{ background: "rgba(79,53,232,0.08)", color: "#4f35e8", fontSize: "12px", fontWeight: 600, padding: "3px 10px", borderRadius: "999px", whiteSpace: "nowrap", flexShrink: 0 }}>
                            {pct}%
                          </span>
                        </div>
                        <ProgressBar value={pct} />
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                          <span style={{ fontSize: "12px", color: "hsl(var(--muted-foreground))" }}>
                            {prog?.completedLessons ?? 0} of {course.totalLessons} lessons
                          </span>
                          <Link
                            to={`/student/courses/${course.id}`}
                            style={{ display: "flex", alignItems: "center", gap: "5px", fontSize: "13px", fontWeight: 600, color: "#4f35e8", textDecoration: "none", padding: "5px 12px", borderRadius: "8px", background: "rgba(79,53,232,0.08)" }}
                          >
                            Continue <ArrowRight size={13} />
                          </Link>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Weekly Activity */}
          {summary?.weeklyActivity && summary.weeklyActivity.length > 0 && (
            <div style={card}>
              <div style={{ marginBottom: "20px" }}>
                <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: "18px", fontWeight: 700, margin: 0 }}>Weekly Activity</h2>
                <p style={{ color: "hsl(var(--muted-foreground))", fontSize: "13px", margin: "4px 0 0" }}>Your study time this week</p>
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={summary.weeklyActivity} barSize={28}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(79,53,232,0.06)" vertical={false} />
                  <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} unit="h" />
                  <Tooltip
                    contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "12px", fontSize: "13px" }}
                    formatter={(v: number) => [`${v}h`, "Study Time"]}
                  />
                  <Bar dataKey="hours" fill="#4f35e8" radius={[8, 8, 4, 4]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Right Sidebar */}
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>

          {/* Course Progress */}
          {summary?.courseProgress && summary.courseProgress.length > 0 && (
            <div style={card}>
              <div style={{ marginBottom: "18px" }}>
                <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: "17px", fontWeight: 700, margin: 0 }}>Course Progress</h2>
                <p style={{ color: "hsl(var(--muted-foreground))", fontSize: "12px", margin: "3px 0 0" }}>Your enrolled courses</p>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                {summary.courseProgress.slice(0, 4).map((cp) => (
                  <div key={cp.courseId}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
                      <span style={{ fontSize: "13px", fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: "180px" }}>{cp.courseTitle}</span>
                      <span style={{ fontSize: "12px", color: "hsl(var(--muted-foreground))", fontWeight: 500 }}>{cp.progressPercentage}%</span>
                    </div>
                    <ProgressBar value={cp.progressPercentage} />
                  </div>
                ))}
              </div>
              <Link to="/student/progress" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", marginTop: "18px", padding: "10px", borderRadius: "10px", border: "1px solid hsl(var(--border))", color: "#4f35e8", fontWeight: 600, fontSize: "13px", textDecoration: "none" }}>
                <TrendingUp size={14} /> View All Progress
              </Link>
            </div>
          )}

          {/* Quick Links */}
          <div style={card}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "16px" }}>
              <div style={{ width: "42px", height: "42px", borderRadius: "12px", background: "rgba(79,53,232,0.10)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Target size={16} color="#4f35e8" />
              </div>
              <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: "17px", fontWeight: 700, margin: 0 }}>Quick Links</h2>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {[
                { label: "Browse All Courses", to: "/student/courses",   icon: <BookOpen size={13} /> },
                { label: "View Skill Path",    to: "/student/skill-path", icon: <TrendingUp size={13} /> },
                { label: "Pathwise AI",      to: "/student/gus",        icon: <Star size={13} /> },
              ].map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  style={{ display: "flex", alignItems: "center", gap: "8px", padding: "10px 12px", borderRadius: "10px", border: "1px solid hsl(var(--border))", color: "#4f35e8", fontWeight: 500, fontSize: "13px", textDecoration: "none" }}
                  onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.background = "rgba(79,53,232,0.05)")}
                  onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.background = "transparent")}
                >
                  {link.icon} {link.label}
                  <ChevronRight size={13} style={{ marginLeft: "auto" }} />
                </Link>
              ))}
            </div>
          </div>

          {/* Upcoming */}
          <div style={card}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px" }}>
              <div style={{ width: "42px", height: "42px", borderRadius: "12px", background: "rgba(79,53,232,0.10)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Calendar size={16} color="#4f35e8" />
              </div>
              <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: "17px", fontWeight: 700, margin: 0 }}>Upcoming</h2>
            </div>
            <p style={{ fontSize: "13px", color: "hsl(var(--muted-foreground))", margin: 0, textAlign: "center", padding: "16px 0" }}>No upcoming events</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default StudentDashboard;