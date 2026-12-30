import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search, Star, Users, Clock, ArrowRight, BookOpen, Filter, Loader2 } from "lucide-react";
import { courseService } from "@/services/courseService";
import type { CourseResponse } from "@/types";

function difficultyColor(level: string) {
  if (level === "Beginner") return "#10b981";
  if (level === "Advanced") return "#ef4444";
  return "#f59e0b";
}

const categories = ["All", "Web Dev", "Design", "Data Science", "Mobile", "DevOps", "AI/ML"];

export function CoursesPage() {
  const [allCourses, setAllCourses]       = useState<CourseResponse[]>([]);
  const [enrolled, setEnrolled]           = useState<CourseResponse[]>([]);
  const [loading, setLoading]             = useState(true);
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchQuery, setSearchQuery]     = useState("");

  useEffect(() => {
    Promise.all([
      courseService.getAll({ isPublished: true, pageSize: 100 }),
      courseService.getEnrolled(),
    ]).then(([paged, enc]) => {
      setAllCourses(paged.items);
      setEnrolled(enc);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  const enrolledIds = new Set(enrolled.map(c => c.id));

  const filtered = allCourses.filter((c) => {
    const matchCat = activeCategory === "All" || c.category === activeCategory;
    const matchQ   = c.courseTitle.toLowerCase().includes(searchQuery.toLowerCase()) || c.instructorName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchQ;
  });

  if (loading) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "60vh", flexDirection: "column", gap: "12px" }}>
      <Loader2 size={32} color="#4f35e8" style={{ animation: "spin 1s linear infinite" }} />
      <p style={{ color: "hsl(var(--muted-foreground))", fontSize: "14px" }}>Loading courses...</p>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  return (
    <div style={{ fontFamily: "'DM Sans', sans-serif", color: "hsl(var(--foreground))" }}>
      <div style={{ marginBottom: "28px" }}>
        <h1 style={{ fontFamily: "'Syne', sans-serif", fontSize: "28px", fontWeight: 700, margin: 0, letterSpacing: "-0.5px" }}>My Courses</h1>
        <p style={{ color: "hsl(var(--muted-foreground))", fontSize: "15px", margin: "6px 0 0" }}>Browse and continue your learning journey</p>
      </div>

      {/* Search bar */}
      <div className="ui-filter-bar" style={{ background: "hsl(var(--card))", borderRadius: "16px", border: "1px solid hsl(var(--border))", padding: "16px 20px", display: "flex", gap: "12px", alignItems: "center", marginBottom: "24px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px", background: "hsl(var(--muted))", border: "1px solid hsl(var(--border))", borderRadius: "12px", padding: "9px 16px", flex: 1 }}>
          <Search size={15} color="hsl(var(--muted-foreground))" />
          <input placeholder="Search courses or instructors..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
            style={{ border: "none", background: "transparent", outline: "none", fontSize: "14px", color: "hsl(var(--foreground))", flex: 1, fontFamily: "'DM Sans', sans-serif" }} />
        </div>
        <button style={{ display: "flex", alignItems: "center", gap: "7px", padding: "9px 16px", borderRadius: "12px", border: "1px solid hsl(var(--border))", background: "transparent", color: "hsl(var(--muted-foreground))", fontSize: "13px", fontWeight: 500, cursor: "pointer", fontFamily: "'DM Sans', sans-serif" }}>
          <Filter size={14} /> Filters
        </button>
      </div>

      {/* Category pills */}
      <div style={{ display: "flex", gap: "8px", marginBottom: "24px", flexWrap: "wrap" }}>
        {categories.map((cat) => (
          <button key={cat} onClick={() => setActiveCategory(cat)}
            style={{ padding: "7px 18px", borderRadius: "999px", border: "1px solid", borderColor: activeCategory === cat ? "#4f35e8" : "hsl(var(--border))", background: activeCategory === cat ? "#4f35e8" : "hsl(var(--card))", color: activeCategory === cat ? "#fff" : "hsl(var(--muted-foreground))", fontSize: "13px", fontWeight: activeCategory === cat ? 600 : 500, cursor: "pointer", fontFamily: "'DM Sans', sans-serif", transition: "all 0.15s ease" }}>
            {cat}
          </button>
        ))}
      </div>

      <p style={{ fontWeight: 600, fontSize: "15px", marginBottom: "16px" }}>{filtered.length} course{filtered.length !== 1 ? "s" : ""} found</p>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 24px", color: "hsl(var(--muted-foreground))" }}>
          <BookOpen size={40} color="rgba(79,53,232,0.20)" style={{ margin: "0 auto 12px" }} />
          <p style={{ fontWeight: 600, fontSize: "15px", margin: "0 0 6px" }}>No courses found</p>
          <p style={{ fontSize: "13px", margin: 0 }}>Try adjusting your search or filters</p>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 280px), 1fr))", gap: "20px" }}>
          {filtered.map((course) => {
            const isEnrolled = enrolledIds.has(course.id);
            return (
              <div key={course.id} style={{ background: "hsl(var(--card))", borderRadius: "20px", border: "1px solid hsl(var(--border))", boxShadow: "0 4px 20px rgba(79,53,232,0.08)", overflow: "hidden", transition: "transform 0.15s ease, box-shadow 0.15s ease" }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.transform = "translateY(-3px)"; (e.currentTarget as HTMLElement).style.boxShadow = "0 12px 32px rgba(79,53,232,0.14)"; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.transform = "translateY(0)"; (e.currentTarget as HTMLElement).style.boxShadow = "0 4px 20px rgba(79,53,232,0.08)"; }}
              >
                <div style={{ position: "relative" }}>
                  {course.thumbnailUrl
                    ? <img src={course.thumbnailUrl} alt={course.courseTitle} style={{ width: "100%", height: "160px", objectFit: "cover", display: "block" }} />
                    : <div style={{ width: "100%", height: "160px", background: "rgba(79,53,232,0.10)", display: "flex", alignItems: "center", justifyContent: "center" }}><BookOpen size={36} color="#4f35e8" /></div>
                  }
                  <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(10,10,26,0.45) 0%, transparent 60%)" }} />
                  <span style={{ position: "absolute", top: "10px", left: "10px", background: difficultyColor(course.difficultyLevel), color: "#fff", fontSize: "10px", fontWeight: 700, padding: "3px 10px", borderRadius: "999px" }}>{course.difficultyLevel}</span>
                  {isEnrolled && <span style={{ position: "absolute", top: "10px", right: "10px", background: "rgba(79,53,232,0.85)", color: "#fff", fontSize: "10px", fontWeight: 600, padding: "3px 10px", borderRadius: "999px" }}>Enrolled</span>}
                </div>
                <div style={{ padding: "18px" }}>
                  <h3 style={{ fontFamily: "'Syne', sans-serif", fontSize: "15px", fontWeight: 700, margin: "0 0 4px", lineHeight: 1.3 }}>{course.courseTitle}</h3>
                  <p style={{ fontSize: "12px", color: "hsl(var(--muted-foreground))", margin: "0 0 14px" }}>by {course.instructorName}</p>
                  <div style={{ display: "flex", gap: "12px", marginBottom: "16px" }}>
                    {course.rating != null && <span style={{ display: "flex", alignItems: "center", gap: "4px", fontSize: "12px", color: "hsl(var(--muted-foreground))" }}><Star size={11} color="#f59e0b" fill="#f59e0b" />{course.rating.toFixed(1)}</span>}
                    {course.totalStudents != null && <span style={{ display: "flex", alignItems: "center", gap: "4px", fontSize: "12px", color: "hsl(var(--muted-foreground))" }}><Users size={11} />{course.totalStudents.toLocaleString()}</span>}
                    {course.estimatedDuration && <span style={{ display: "flex", alignItems: "center", gap: "4px", fontSize: "12px", color: "hsl(var(--muted-foreground))" }}><Clock size={11} />{course.estimatedDuration}</span>}
                  </div>
                  <Link to={`/student/courses/${course.id}`}
                    style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "7px", width: "100%", padding: "10px", borderRadius: "10px", background: isEnrolled ? "rgba(79,53,232,0.08)" : "#4f35e8", color: isEnrolled ? "#4f35e8" : "#fff", fontSize: "13px", fontWeight: 600, textDecoration: "none", boxSizing: "border-box", boxShadow: isEnrolled ? "none" : "0 4px 14px rgba(79,53,232,0.30)" }}>
                    {isEnrolled ? "Continue Learning" : "View Course"} <ArrowRight size={13} />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default CoursesPage;
