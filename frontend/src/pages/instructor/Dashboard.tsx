import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuthStore } from "@/store/authStore";
import { courseService } from "@/services/courseService";
import type { CourseResponse } from "@/types";
import { BookOpen, Users, Star, Plus, ArrowRight, Loader2, TrendingUp, Eye, EyeOff } from "lucide-react";

const card: React.CSSProperties = {
  background: "hsl(var(--card))",
  borderRadius: "20px",
  border: "1px solid hsl(var(--border))",
  boxShadow: "0 4px 20px rgba(79,53,232,0.08)",
  padding: "24px",
};

function difficultyColor(level: string) {
  if (level === "Beginner") return "#10b981";
  if (level === "Advanced") return "#ef4444";
  return "#f59e0b";
}

export default function InstructorDashboard() {
  const { user } = useAuthStore();
  const [courses, setCourses] = useState<CourseResponse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    courseService.getMyCourses()
      .then(res => setCourses(res.items))
      .catch(() => setCourses([]))
      .finally(() => setLoading(false));
  }, [user?.id]);

  const published    = courses.filter(c => c.isPublished);
  const drafts       = courses.filter(c => !c.isPublished);
  const totalStudents = courses.reduce((sum, c) => sum + (c.totalStudents ?? 0), 0);


  const firstName = user?.fullName?.split(" ")[0] ?? "there";

  const statCards = [
    { label: "Total Courses",   value: courses.length,              sub: `${published.length} published`,   icon: <BookOpen size={18} color="#4f35e8" />,  iconBg: "rgba(79,53,232,0.12)" },
    { label: "Total enrollments",  value: totalStudents.toLocaleString(), sub: "Across all courses",            icon: <Users size={18} color="#06b6d4" />,     iconBg: "rgba(6,182,212,0.12)" },

    { label: "Drafts",          value: drafts.length,               sub: "Unpublished courses",             icon: <TrendingUp size={18} color="#7c5cff" />,iconBg: "rgba(124,92,255,0.12)" },
  ];

  if (loading) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "60vh", flexDirection: "column", gap: "12px" }}>
      <Loader2 size={32} color="#4f35e8" style={{ animation: "spin 1s linear infinite" }} />
      <p style={{ color: "hsl(var(--muted-foreground))", fontSize: "14px" }}>Loading dashboard...</p>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  return (
    <div style={{ fontFamily: "'DM Sans', sans-serif", color: "hsl(var(--foreground))" }}>
      {/* Header */}
      <div className="ui-page-header" style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "28px" }}>
        <div>
          <h1 style={{ fontFamily: "'Syne', sans-serif", fontSize: "28px", fontWeight: 700, margin: 0, letterSpacing: "-0.5px" }}>
            Welcome back, {firstName}! 👋
          </h1>
          <p style={{ color: "hsl(var(--muted-foreground))", fontSize: "15px", margin: "6px 0 0" }}>
            Manage your courses and track performance
          </p>
        </div>
        <Link to="/instructor/courses/new" style={{ display: "inline-flex", alignItems: "center", gap: "8px", padding: "11px 20px", borderRadius: "12px", background: "#4f35e8", color: "#fff", fontWeight: 600, fontSize: "14px", textDecoration: "none", boxShadow: "0 4px 14px rgba(79,53,232,0.35)", fontFamily: "'DM Sans', sans-serif" }}>
          <Plus size={16} /> Create New Course
        </Link>
      </div>

      {/* Stat cards */}
      <div className="ui-grid-four" style={{ display: "grid", gap: "16px", marginBottom: "28px" }}>
        {statCards.map((s) => (
          <div key={s.label} style={card}>
            <div className="ui-page-header" style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "16px" }}>
              <p style={{ fontSize: "13px", color: "hsl(var(--muted-foreground))", fontWeight: 500, margin: 0 }}>{s.label}</p>
              <div style={{ width: "42px", height: "42px", borderRadius: "12px", background: s.iconBg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{s.icon}</div>
            </div>
            <p style={{ fontFamily: "'Syne', sans-serif", fontSize: "28px", fontWeight: 700, margin: "0 0 4px", letterSpacing: "-0.5px" }}>{s.value}</p>
            <p style={{ fontSize: "12px", color: "hsl(var(--muted-foreground))", margin: 0 }}>{s.sub}</p>
          </div>
        ))}
      </div>

      {/* Courses table */}
      <div style={card}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
          <div>
            <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: "18px", fontWeight: 700, margin: 0 }}>Your Courses</h2>
            <p style={{ color: "hsl(var(--muted-foreground))", fontSize: "13px", margin: "4px 0 0" }}>{courses.length} course{courses.length !== 1 ? "s" : ""} total</p>
          </div>
          <Link to="/instructor/courses" style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "13px", fontWeight: 600, color: "#4f35e8", textDecoration: "none" }}>
            Manage all <ArrowRight size={13} />
          </Link>
        </div>

        {courses.length === 0 ? (
          <div style={{ textAlign: "center", padding: "48px 24px" }}>
            <BookOpen size={40} color="rgba(79,53,232,0.20)" style={{ margin: "0 auto 12px" }} />
            <p style={{ fontWeight: 600, fontSize: "15px", margin: "0 0 6px" }}>No courses yet</p>
            <p style={{ fontSize: "13px", color: "hsl(var(--muted-foreground))", margin: "0 0 20px" }}>Create your first course to get started</p>
            <Link to="/instructor/courses/new" style={{ display: "inline-flex", alignItems: "center", gap: "7px", padding: "10px 20px", borderRadius: "10px", background: "#4f35e8", color: "#fff", fontWeight: 600, fontSize: "13px", textDecoration: "none" }}>
              <Plus size={14} /> Create Course
            </Link>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
            {courses.slice(0, 6).map((course, i) => (
              <div key={course.id} style={{ display: "flex", alignItems: "center", gap: "16px", padding: "14px 12px", borderRadius: "12px", transition: "background 0.15s ease" }}
                onMouseEnter={(e) => (e.currentTarget as HTMLElement).style.background = "hsl(var(--muted))"}
                onMouseLeave={(e) => (e.currentTarget as HTMLElement).style.background = "transparent"}
              >
                {/* Thumbnail */}
                <div style={{ width: "52px", height: "40px", borderRadius: "8px", background: "hsl(var(--muted))", flexShrink: 0, overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  {course.thumbnailUrl
                    ? <img src={course.thumbnailUrl} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    : <BookOpen size={16} color="#4f35e8" />
                  }
                </div>

                {/* Info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontWeight: 600, fontSize: "14px", margin: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{course.courseTitle}</p>
                  <div style={{ display: "flex", gap: "12px", marginTop: "3px" }}>
                    <span style={{ fontSize: "11px", color: "hsl(var(--muted-foreground))", display: "flex", alignItems: "center", gap: "3px" }}><Users size={10} />{course.totalStudents ?? 0} students</span>
                    <span style={{ fontSize: "11px", color: "hsl(var(--muted-foreground))", display: "flex", alignItems: "center", gap: "3px" }}><Star size={10} />{course.rating?.toFixed(1) ?? "—"}</span>
                    <span style={{ fontSize: "11px", color: "hsl(var(--muted-foreground))" }}>{course.totalLessons} lessons</span>
                  </div>
                </div>

                {/* Difficulty */}
                <span style={{ padding: "3px 10px", borderRadius: "999px", fontSize: "10px", fontWeight: 700, background: `${difficultyColor(course.difficultyLevel)}18`, color: difficultyColor(course.difficultyLevel), flexShrink: 0 }}>
                  {course.difficultyLevel}
                </span>

                {/* Status */}
                <span style={{ padding: "3px 10px", borderRadius: "999px", fontSize: "10px", fontWeight: 700, background: course.isPublished ? "rgba(16,185,129,0.12)" : "rgba(107,114,128,0.12)", color: course.isPublished ? "#10b981" : "#6b7280", flexShrink: 0 }}>
                  {course.isPublished ? "Published" : "Draft"}
                </span>

                {/* Edit */}
                <Link to={`/instructor/courses/${course.id}`} style={{ padding: "6px 14px", borderRadius: "8px", border: "1px solid hsl(var(--border))", color: "hsl(var(--foreground))", fontSize: "12px", fontWeight: 500, textDecoration: "none", flexShrink: 0, background: "transparent" }}>
                  Edit
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}



