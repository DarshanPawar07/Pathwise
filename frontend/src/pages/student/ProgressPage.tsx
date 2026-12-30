import { useEffect, useState } from "react";
import {
  Clock, BookOpen, Award, Zap, CheckCircle2, Loader2,
  BarChart2, TrendingUp, Target,
} from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar,
} from "recharts";
import { useAuthStore } from "@/store/authStore";
import { progressService } from "@/services/progressService";
import type { StudentProgressSummary, CourseProgressResponse, QuizAttemptResponse } from "@/types";

const card: React.CSSProperties = {
  background: "hsl(var(--card))",
  borderRadius: "20px",
  border: "1px solid hsl(var(--border))",
  boxShadow: "0 4px 20px rgba(79,53,232,0.08)",
  padding: "24px",
};

function ProgressBar({ value, color = "#4f35e8", height = 8 }: { value: number; color?: string; height?: number }) {
  return (
    <div style={{ height: `${height}px`, borderRadius: "999px", background: "rgba(79,53,232,0.08)", overflow: "hidden" }}>
      <div style={{ height: "100%", width: `${Math.min(100, Math.max(0, value))}%`, background: color, borderRadius: "999px" }} />
    </div>
  );
}

const courseColors = ["#4f35e8", "#7c5cff", "#06b6d4", "#10b981", "#f59e0b"];

function formatTime(seconds: number) {
  if (seconds < 60) return `${seconds}s`;
  if (seconds < 3600) return `${Math.round(seconds / 60)}m`;
  return `${(seconds / 3600).toFixed(1)}h`;
}

export function ProgressPage() {
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState("Overview");
  const [summary, setSummary]     = useState<StudentProgressSummary | null>(null);
  const [courses, setCourses]     = useState<CourseProgressResponse[]>([]);
  const [quizzes, setQuizzes]     = useState<QuizAttemptResponse[]>([]);
  const [quizSummary, setQuizSummary] = useState<{ totalAttempts: number; avgScore: number; passRate: number; bestScore: number } | null>(null);
  const [loading, setLoading]     = useState(true);

  useEffect(() => {
    if (!user) return;
    // FIX: no userId in URL — uses /me pattern
    Promise.all([
      progressService.getSummary(),
      progressService.getCourseProgress(),
      progressService.getQuizHistory(),
      progressService.getQuizSummary(),
    ])
      .then(([s, c, q, qs]) => {
        setSummary(s);
        setCourses(c);
        setQuizzes(q);
        setQuizSummary(qs);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [user]);

  if (loading)
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "60vh", flexDirection: "column", gap: "12px" }}>
        <Loader2 size={32} color="#4f35e8" style={{ animation: "spin 1s linear infinite" }} />
        <p style={{ color: "hsl(var(--muted-foreground))", fontSize: "14px" }}>Loading progress...</p>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );

  const overviewStats = [
    { label: "Estimated study time",  value: `${summary?.totalStudyHours ?? 0}h`,  sub: "All time",                              icon: <Clock size={18} color="#4f35e8" />,   iconBg: "rgba(79,53,232,0.10)" },
    { label: "Courses Enrolled",  value: `${summary?.coursesEnrolled ?? 0}`,   sub: `${summary?.coursesCompleted ?? 0} completed`, icon: <BookOpen size={18} color="#7c5cff" />, iconBg: "rgba(124,92,255,0.10)" },
    { label: "Skills Mastered",   value: `${summary?.skillsMastered ?? 0}`,    sub: "Total skills",                          icon: <Award size={18} color="#f59e0b" />,   iconBg: "rgba(245,158,11,0.10)" },
    { label: "Current Streak",    value: `${summary?.currentStreak ?? 0}d`,    sub: "Day streak 🔥",                        icon: <Zap size={18} color="#10b981" />,     iconBg: "rgba(16,185,129,0.10)" },
  ];

  const tabs = ["Overview", "Courses", "Quizzes", "Achievements"];

  return (
    <div style={{ fontFamily: "'DM Sans', sans-serif", color: "hsl(var(--foreground))" }}>
      <div style={{ marginBottom: "28px" }}>
        <h1 style={{ fontFamily: "'Syne', sans-serif", fontSize: "28px", fontWeight: 700, margin: 0, letterSpacing: "-0.5px" }}>My Progress</h1>
        <p style={{ color: "hsl(var(--muted-foreground))", fontSize: "15px", margin: "6px 0 0" }}>Track your learning journey</p>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: "4px", background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "14px", padding: "5px", width: "fit-content", marginBottom: "28px" }}>
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{ padding: "8px 20px", borderRadius: "10px", border: "none", background: activeTab === tab ? "#4f35e8" : "transparent", color: activeTab === tab ? "#fff" : "hsl(var(--muted-foreground))", fontSize: "13px", fontWeight: activeTab === tab ? 600 : 500, cursor: "pointer", fontFamily: "'DM Sans', sans-serif", transition: "all 0.15s ease" }}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* ── Overview ── */}
      {activeTab === "Overview" && (
        <div>
          <div className="ui-grid-four" style={{ display: "grid", gap: "16px", marginBottom: "24px" }}>
            {overviewStats.map((s) => (
              <div key={s.label} style={card}>
                <div className="ui-page-header" style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "14px" }}>
                  <p style={{ fontSize: "12px", color: "hsl(var(--muted-foreground))", fontWeight: 500, margin: 0 }}>{s.label}</p>
                  <div style={{ width: "36px", height: "36px", borderRadius: "10px", background: s.iconBg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{s.icon}</div>
                </div>
                <p style={{ fontFamily: "'Syne', sans-serif", fontSize: "26px", fontWeight: 700, margin: "0 0 4px", letterSpacing: "-0.5px" }}>{s.value}</p>
                <p style={{ fontSize: "11px", color: "hsl(var(--muted-foreground))", margin: 0 }}>{s.sub}</p>
              </div>
            ))}
          </div>

          {summary?.weeklyActivity && summary.weeklyActivity.length > 0 && (
            <div style={{ ...card, marginBottom: "24px" }}>
              <div style={{ marginBottom: "20px" }}>
                <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: "18px", fontWeight: 700, margin: 0 }}>Learning Activity</h2>
                <p style={{ color: "hsl(var(--muted-foreground))", fontSize: "13px", margin: "4px 0 0" }}>Hours studied this week</p>
              </div>
              <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={summary.weeklyActivity}>
                  <defs>
                    <linearGradient id="progressGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#4f35e8" stopOpacity={0.18} />
                      <stop offset="100%" stopColor="#4f35e8" stopOpacity={0.01} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(79,53,232,0.06)" vertical={false} />
                  <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} unit="h" />
                  <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "12px", fontSize: "13px" }} formatter={(v: number) => [`${v}h`, "Study Time"]} />
                  <Area type="monotone" dataKey="hours" stroke="#4f35e8" strokeWidth={2.5} fill="url(#progressGradient)" dot={{ fill: "#4f35e8", r: 4, strokeWidth: 0 }} activeDot={{ r: 6, fill: "#4f35e8", stroke: "#fff", strokeWidth: 2 }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}

      {/* ── Courses ── */}
      {activeTab === "Courses" && (
        <div style={card}>
          <div style={{ marginBottom: "20px" }}>
            <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: "18px", fontWeight: 700, margin: 0 }}>Course Breakdown</h2>
            <p style={{ color: "hsl(var(--muted-foreground))", fontSize: "13px", margin: "4px 0 0" }}>Progress across your enrolled courses</p>
          </div>
          {courses.length === 0 ? (
            <div style={{ textAlign: "center", padding: "40px 0", color: "hsl(var(--muted-foreground))" }}>
              <BookOpen size={36} color="rgba(79,53,232,0.20)" style={{ margin: "0 auto 12px" }} />
              <p style={{ fontWeight: 600, margin: "0 0 6px" }}>No course progress yet</p>
              <p style={{ fontSize: "13px", margin: 0 }}>Enroll in a course to start tracking</p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              {courses.map((course, i) => (
                <div key={course.courseId} style={{ display: "flex", gap: "16px", padding: "16px", borderRadius: "14px", background: "hsl(var(--muted))", border: "1px solid hsl(var(--border))", alignItems: "center" }}>
                  <div style={{ width: "52px", height: "52px", borderRadius: "12px", background: `${courseColors[i % courseColors.length]}18`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <BookOpen size={20} color={courseColors[i % courseColors.length]} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px", gap: "8px" }}>
                      <p style={{ fontWeight: 600, fontSize: "14px", margin: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{course.courseTitle}</p>
                      <span style={{ background: "rgba(79,53,232,0.08)", color: "#4f35e8", fontSize: "12px", fontWeight: 700, padding: "3px 10px", borderRadius: "999px", whiteSpace: "nowrap", flexShrink: 0 }}>{course.progressPercentage}%</span>
                    </div>
                    <ProgressBar value={course.progressPercentage} color={courseColors[i % courseColors.length]} height={6} />
                    <div style={{ display: "flex", gap: "16px", marginTop: "8px" }}>
                      <span style={{ fontSize: "11px", color: "hsl(var(--muted-foreground))", display: "flex", alignItems: "center", gap: "4px" }}>
                        <CheckCircle2 size={10} />{course.completedLessons}/{course.totalLessons} lessons
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Quizzes ── */}
      {activeTab === "Quizzes" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>

          {/* Quiz summary stats */}
          {quizSummary && (
            <div className="ui-grid-four" style={{ display: "grid", gap: "16px" }}>
              {[
                { label: "Total Attempts", value: quizSummary.totalAttempts,         color: "#4f35e8", icon: <Target size={16} color="#4f35e8" />,      bg: "rgba(79,53,232,0.10)" },
                { label: "Average Score",  value: `${quizSummary.avgScore}%`,         color: "#7c5cff", icon: <BarChart2 size={16} color="#7c5cff" />,    bg: "rgba(124,92,255,0.10)" },
                { label: "Pass Rate",      value: `${quizSummary.passRate}%`,         color: "#10b981", icon: <CheckCircle2 size={16} color="#10b981" />, bg: "rgba(16,185,129,0.10)" },
                { label: "Best Score",     value: `${quizSummary.bestScore}%`,         color: "#f59e0b", icon: <Award size={16} color="#f59e0b" />,        bg: "rgba(245,158,11,0.10)" },
              ].map((s) => (
                <div key={s.label} style={card}>
                  <div className="ui-page-header" style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "12px" }}>
                    <p style={{ fontSize: "12px", color: "hsl(var(--muted-foreground))", fontWeight: 500, margin: 0 }}>{s.label}</p>
                    <div style={{ width: "34px", height: "34px", borderRadius: "10px", background: s.bg, display: "flex", alignItems: "center", justifyContent: "center" }}>{s.icon}</div>
                  </div>
                  <p style={{ fontFamily: "'Syne', sans-serif", fontSize: "24px", fontWeight: 700, margin: 0, color: s.color }}>{s.value}</p>
                </div>
              ))}
            </div>
          )}

          {/* Score distribution chart */}
          {quizzes.length > 0 && (
            <div style={card}>
              <div style={{ marginBottom: "20px" }}>
                <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: "18px", fontWeight: 700, margin: 0 }}>Score History</h2>
                <p style={{ color: "hsl(var(--muted-foreground))", fontSize: "13px", margin: "4px 0 0" }}>Your last {Math.min(quizzes.length, 10)} quiz attempts</p>
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={quizzes.slice(0, 10).map((q, i) => ({ name: `#${quizzes.length - i}`, score: q.score, passing: 70 })).reverse()} barSize={24}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(79,53,232,0.06)" vertical={false} />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} domain={[0, 100]} unit="%" />
                  <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "12px", fontSize: "13px" }} formatter={(v: number) => [`${v}%`, "Score"]} />
                  <Bar dataKey="score" fill="#4f35e8" radius={[6, 6, 3, 3]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Attempt history list */}
          <div style={card}>
            <div style={{ marginBottom: "20px" }}>
              <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: "18px", fontWeight: 700, margin: 0 }}>Attempt History</h2>
            </div>
            {quizzes.length === 0 ? (
              <div style={{ textAlign: "center", padding: "32px 0", color: "hsl(var(--muted-foreground))" }}>
                <TrendingUp size={36} color="rgba(79,53,232,0.20)" style={{ margin: "0 auto 12px" }} />
                <p style={{ fontWeight: 600, margin: "0 0 4px" }}>No quiz attempts yet</p>
                <p style={{ fontSize: "13px", margin: 0 }}>Complete a quiz to see your results here</p>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {quizzes.map((attempt) => (
                  <div key={attempt.id} style={{ display: "flex", alignItems: "center", gap: "16px", padding: "14px 16px", borderRadius: "12px", background: "hsl(var(--muted))", border: "1px solid hsl(var(--border))" }}>
                    <div style={{ width: "44px", height: "44px", borderRadius: "12px", background: attempt.isPassed ? "rgba(16,185,129,0.12)" : "rgba(239,68,68,0.10)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      <CheckCircle2 size={18} color={attempt.isPassed ? "#10b981" : "#ef4444"} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontWeight: 600, fontSize: "14px", margin: "0 0 2px" }}>Quiz #{attempt.quizId}</p>
                      <p style={{ fontSize: "12px", color: "hsl(var(--muted-foreground))", margin: 0 }}>
                        {new Date(attempt.attemptDate).toLocaleDateString()} · {formatTime(attempt.timeSpentSeconds)}
                      </p>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <span style={{ fontFamily: "'Syne', sans-serif", fontSize: "18px", fontWeight: 700, color: attempt.isPassed ? "#10b981" : "#ef4444" }}>
                        {attempt.score}%
                      </span>
                      <p style={{ fontSize: "11px", color: "hsl(var(--muted-foreground))", margin: "2px 0 0" }}>
                        {attempt.isPassed ? "Passed" : "Failed"}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Achievements ── */}
      {activeTab === "Achievements" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          {/* Redirect to Gamification page since that's where badges/achievements live */}
          <div style={{ ...card, display: "flex", gap: "20px", alignItems: "center", background: "linear-gradient(135deg, rgba(79,53,232,0.08) 0%, rgba(124,92,255,0.08) 100%)", border: "1px solid rgba(79,53,232,0.15)" }}>
            <div style={{ fontSize: "40px" }}>🏆</div>
            <div style={{ flex: 1 }}>
              <h3 style={{ fontFamily: "'Syne', sans-serif", fontSize: "18px", fontWeight: 700, margin: "0 0 4px" }}>Your Achievements & Badges</h3>
              <p style={{ color: "hsl(var(--muted-foreground))", fontSize: "13px", margin: "0 0 14px" }}>Track your badges, XP, and milestones on the Gamification page</p>
              <a
                href="/student/gamification"
                style={{ display: "inline-flex", alignItems: "center", gap: "6px", padding: "9px 18px", borderRadius: "10px", background: "#4f35e8", color: "#fff", fontWeight: 600, fontSize: "13px", textDecoration: "none" }}
              >
                <Award size={14} /> Go to Achievements
              </a>
            </div>
          </div>

          {/* Quick preview: streak info */}
          <div className="ui-grid-two" style={{ display: "grid", gap: "16px" }}>
            <div style={card}>
              <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "12px" }}>
                <div style={{ width: "40px", height: "40px", borderRadius: "12px", background: "rgba(249,115,22,0.12)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Zap size={18} color="#f97316" />
                </div>
                <div>
                  <p style={{ fontSize: "12px", color: "hsl(var(--muted-foreground))", margin: 0 }}>Current Streak</p>
                  <p style={{ fontFamily: "'Syne', sans-serif", fontSize: "22px", fontWeight: 700, margin: 0 }}>{summary?.currentStreak ?? 0} days 🔥</p>
                </div>
              </div>
              <p style={{ fontSize: "12px", color: "hsl(var(--muted-foreground))", margin: 0 }}>Keep studying daily to build your streak</p>
            </div>
            <div style={card}>
              <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "12px" }}>
                <div style={{ width: "40px", height: "40px", borderRadius: "12px", background: "rgba(16,185,129,0.12)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <CheckCircle2 size={18} color="#10b981" />
                </div>
                <div>
                  <p style={{ fontSize: "12px", color: "hsl(var(--muted-foreground))", margin: 0 }}>Courses Completed</p>
                  <p style={{ fontFamily: "'Syne', sans-serif", fontSize: "22px", fontWeight: 700, margin: 0 }}>{summary?.coursesCompleted ?? 0}</p>
                </div>
              </div>
              <p style={{ fontSize: "12px", color: "hsl(var(--muted-foreground))", margin: 0 }}>Each completed course earns XP and unlocks badges</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ProgressPage;