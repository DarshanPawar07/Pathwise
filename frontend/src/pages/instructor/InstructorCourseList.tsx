import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { courseService } from "@/services/courseService";
import { useAuthStore } from "@/store/authStore";
import type { CourseResponse } from "@/types";
import { Plus, Search, BookOpen, Users, Star, Pencil, Trash2, Eye, EyeOff, Loader2, MoreHorizontal } from "lucide-react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

const card: React.CSSProperties = {
  background: "hsl(var(--card))",
  borderRadius: "16px",
  border: "1px solid hsl(var(--border))",
  boxShadow: "0 2px 10px rgba(79,53,232,0.05)",
  overflow: "hidden",
};

function difficultyColor(level: string) {
  if (level === "Beginner") return "#10b981";
  if (level === "Advanced") return "#ef4444";
  return "#f59e0b";
}

export default function InstructorCourseList() {
  const { user } = useAuthStore();
  const [courses, setCourses]           = useState<CourseResponse[]>([]);
  const [loading, setLoading]           = useState(true);
  const [search, setSearch]             = useState("");
  const [deleteTarget, setDeleteTarget] = useState<CourseResponse | null>(null);
  const [deleting, setDeleting]         = useState(false);
  const [toggling, setToggling]         = useState<number | null>(null);

  const fetchCourses = () => {
    setLoading(true);
    courseService.getMyCourses()
      .then(res => setCourses(res.items))
      .catch(() => setCourses([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchCourses(); }, [user?.id]);

  const filtered = courses.filter(c =>
    c.courseTitle.toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await courseService.delete(deleteTarget.id);
      setCourses(prev => prev.filter(c => c.id !== deleteTarget.id));
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  const handleTogglePublish = async (course: CourseResponse) => {
    setToggling(course.id);
    try {
      if (course.isPublished) {
        await courseService.unpublish(course.id);
      } else {
        await courseService.publish(course.id);
      }
      setCourses(prev => prev.map(c => c.id === course.id ? { ...c, isPublished: !c.isPublished } : c));
    } catch {
      // handle error
    } finally {
      setToggling(null);
    }
  };

  if (loading) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "60vh", flexDirection: "column", gap: "12px" }}>
      <Loader2 size={32} color="#4f35e8" style={{ animation: "spin 1s linear infinite" }} />
      <p style={{ color: "hsl(var(--muted-foreground))", fontSize: "14px" }}>Loading courses...</p>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  return (
    <div style={{ fontFamily: "'DM Sans', sans-serif", color: "hsl(var(--foreground))" }}>
      {/* Header */}
      <div className="ui-page-header" style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "28px" }}>
        <div>
          <h1 style={{ fontFamily: "'Syne', sans-serif", fontSize: "28px", fontWeight: 700, margin: 0, letterSpacing: "-0.5px" }}>My Courses</h1>
          <p style={{ color: "hsl(var(--muted-foreground))", fontSize: "15px", margin: "6px 0 0" }}>{courses.length} course{courses.length !== 1 ? "s" : ""} total</p>
        </div>
        <Link to="/instructor/courses/new" style={{ display: "inline-flex", alignItems: "center", gap: "8px", padding: "11px 20px", borderRadius: "12px", background: "#4f35e8", color: "#fff", fontWeight: 600, fontSize: "14px", textDecoration: "none", boxShadow: "0 4px 14px rgba(79,53,232,0.35)", fontFamily: "'DM Sans', sans-serif" }}>
          <Plus size={16} /> New Course
        </Link>
      </div>

      {/* Search */}
      <div style={{ display: "flex", alignItems: "center", gap: "10px", background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "14px", padding: "11px 16px", marginBottom: "24px" }}>
        <Search size={15} color="hsl(var(--muted-foreground))" />
        <input placeholder="Search courses..." value={search} onChange={(e) => setSearch(e.target.value)}
          style={{ border: "none", background: "transparent", outline: "none", fontSize: "14px", color: "hsl(var(--foreground))", flex: 1, fontFamily: "'DM Sans', sans-serif" }} />
      </div>

      {/* Empty state */}
      {filtered.length === 0 ? (
        <div style={{ background: "hsl(var(--card))", borderRadius: "20px", border: "1px solid hsl(var(--border))", padding: "60px 24px", textAlign: "center" }}>
          <BookOpen size={40} color="rgba(79,53,232,0.20)" style={{ margin: "0 auto 12px" }} />
          <p style={{ fontWeight: 600, fontSize: "15px", margin: "0 0 6px" }}>
            {search ? "No courses match your search" : "No courses yet"}
          </p>
          {!search && (
            <>
              <p style={{ fontSize: "13px", color: "hsl(var(--muted-foreground))", margin: "0 0 20px" }}>Create your first course to get started</p>
              <Link to="/instructor/courses/new" style={{ display: "inline-flex", alignItems: "center", gap: "7px", padding: "10px 20px", borderRadius: "10px", background: "#4f35e8", color: "#fff", fontWeight: 600, fontSize: "13px", textDecoration: "none" }}>
                <Plus size={14} /> Create Course
              </Link>
            </>
          )}
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {filtered.map((course) => (
            <div key={course.id} style={card}>
              <div className="ui-course-row" style={{ display: "flex", alignItems: "center", gap: "16px", padding: "16px 20px" }}>
                {/* Thumbnail */}
                <div style={{ width: "64px", height: "48px", borderRadius: "10px", background: "hsl(var(--muted))", flexShrink: 0, overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  {course.thumbnailUrl
                    ? <img src={course.thumbnailUrl} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    : <BookOpen size={18} color="#4f35e8" />
                  }
                </div>

                {/* Info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontWeight: 600, fontSize: "15px", margin: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{course.courseTitle}</p>
                  <div style={{ display: "flex", gap: "4px 12px", flexWrap: "wrap", marginTop: "4px" }}>
                    <span style={{ fontSize: "12px", color: "hsl(var(--muted-foreground))", display: "flex", alignItems: "center", gap: "4px" }}><Users size={11} />{course.totalStudents ?? 0} students</span>
                    <span style={{ fontSize: "12px", color: "hsl(var(--muted-foreground))", display: "flex", alignItems: "center", gap: "4px" }}><Star size={11} />{course.rating?.toFixed(1) ?? "—"}</span>
                    <span style={{ fontSize: "12px", color: "hsl(var(--muted-foreground))" }}>{course.totalLessons} lessons</span>
                  </div>
                </div>

                {/* Difficulty */}
                <span style={{ padding: "3px 12px", borderRadius: "999px", fontSize: "11px", fontWeight: 700, background: `${difficultyColor(course.difficultyLevel)}18`, color: difficultyColor(course.difficultyLevel), flexShrink: 0 }}>
                  {course.difficultyLevel}
                </span>

                {/* Publish status */}
                <span style={{ padding: "3px 12px", borderRadius: "999px", fontSize: "11px", fontWeight: 700, background: course.isPublished ? "rgba(16,185,129,0.12)" : "rgba(107,114,128,0.12)", color: course.isPublished ? "#10b981" : "#6b7280", flexShrink: 0 }}>
                  {course.isPublished ? "Published" : "Draft"}
                </span>

                {/* Actions */}
                <div style={{ display: "flex", gap: "8px", alignItems: "center", flexShrink: 0 }}>
                  <Link to={`/instructor/courses/${course.id}`} style={{ display: "flex", alignItems: "center", gap: "6px", padding: "7px 14px", borderRadius: "9px", border: "1px solid hsl(var(--border))", color: "hsl(var(--foreground))", fontSize: "12px", fontWeight: 500, textDecoration: "none" }}>
                    <Pencil size={12} /> Edit
                  </Link>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button type="button" aria-label={"Actions for " + course.courseTitle} style={{ width: "34px", height: "34px", borderRadius: "9px", border: "1px solid hsl(var(--border))", background: "transparent", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "hsl(var(--muted-foreground))" }}>
                        <MoreHorizontal size={15} />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onSelect={() => handleTogglePublish(course)} style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        {toggling === course.id
                          ? <Loader2 size={14} style={{ animation: "spin 1s linear infinite" }} />
                          : course.isPublished ? <><EyeOff size={14} /> Unpublish</> : <><Eye size={14} /> Publish</>
                        }
                      </DropdownMenuItem>
                      <DropdownMenuItem onSelect={() => setDeleteTarget(course)} className="gap-2 text-red-700 dark:text-red-300">
                        <Trash2 size={14} /> Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Delete dialog */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete course?</AlertDialogTitle>
            <AlertDialogDescription>
              <strong>{deleteTarget?.courseTitle}</strong> will be permanently deleted. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} disabled={deleting} className="bg-destructive hover:bg-destructive/90">
              {deleting ? "Deleting…" : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

