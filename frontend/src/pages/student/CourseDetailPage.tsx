import { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { courseService } from "@/services/courseService";
import { progressService } from "@/services/progressService";
import type { CourseResponse } from "@/types";
import { BookOpen, Clock, Users, ChevronLeft, Loader2, Video, FileText, Lock, Play } from "lucide-react";

export default function CourseDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [course, setCourse] = useState<any>(null);
  const [enrolled, setEnrolled] = useState(false);
  const [completing, setCompleting] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [unenrolling, setUnenrolling] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);

  const showToast = (msg: string, type: "success" | "error" = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    if (!id) return;
    courseService.getById(Number(id))
      .then(course => {
        setCourse(course);
        courseService.getEnrolled()
          .then(list => setEnrolled(list.some((e) => e.id === Number(id))))
          .catch(() => setEnrolled(false));
      })
      .catch(() => navigate("/student/courses"))
      .finally(() => setLoading(false));
  }, [id]);

  const handleEnroll = async () => {
    if (!course) return;
    setEnrolling(true);
    try {
      await courseService.enroll(course.id);
      setEnrolled(true);
      setCourse(await courseService.getById(course.id));
      showToast("Successfully enrolled!");
    } catch (e: any) {
      showToast(e?.response?.data?.message ?? "Failed to enroll.", "error");
    } finally { setEnrolling(false); }
  };

  const handleUnenroll = async () => {
    if (!course) return;
    setUnenrolling(true);
    try {
      await courseService.unenroll(course.id);
      setEnrolled(false);
      showToast("Unenrolled successfully.");
    } catch (e: any) {
      showToast(e?.response?.data?.message ?? "Failed to unenroll.", "error");
    } finally { setUnenrolling(false); }
  };

  const completeLesson = async (lessonId: number) => {
    setCompleting(lessonId);
    try {
      await progressService.completeLesson(lessonId);
      showToast("Lesson marked complete.");
    } catch {
      showToast("Lesson completion could not be saved.", "error");
    } finally {
      setCompleting(null);
    }
  };

  const openMaterial = async (material: { id: number; originalFileName: string }) => {
    try {
      await courseService.downloadMaterial(material.id, material.originalFileName);
    } catch {
      showToast("This material could not be downloaded.", "error");
    }
  };

  if (loading) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "60vh" }}>
      <Loader2 size={32} color="#4f35e8" style={{ animation: "spin 1s linear infinite" }} />
      <style>{"@keyframes spin { to { transform: rotate(360deg); } }"}</style>
    </div>
  );

  if (!course) return null;

  return (
    <div style={{ fontFamily: "'DM Sans', sans-serif", color: "hsl(var(--foreground))", maxWidth: "900px" }}>
      <style>{"@keyframes spin { to { transform: rotate(360deg); } } @keyframes slideIn { from { opacity:0; transform: translateY(-8px); } to { opacity:1; transform: translateY(0); } }"}</style>

      {toast && (
        <div style={{ position: "fixed", top: "24px", right: "24px", zIndex: 200, padding: "12px 20px", borderRadius: "12px", background: toast.type === "success" ? "#10b981" : "#ef4444", color: "#fff", fontSize: "13px", fontWeight: 600, boxShadow: "0 8px 24px rgba(0,0,0,0.2)", animation: "slideIn 0.2s ease" }}>
          {toast.msg}
        </div>
      )}

      <button onClick={() => navigate("/student/courses")}
        style={{ display: "flex", alignItems: "center", gap: "6px", background: "transparent", border: "none", color: "hsl(var(--muted-foreground))", fontSize: "13px", cursor: "pointer", marginBottom: "24px", padding: 0, fontFamily: "'DM Sans', sans-serif" }}>
        <ChevronLeft size={16} /> Back to Courses
      </button>

      <div style={{ background: "hsl(var(--card))", borderRadius: "20px", border: "1px solid hsl(var(--border))", overflow: "hidden", marginBottom: "24px" }}>
        {course.thumbnailUrl && (
          <img src={course.thumbnailUrl} alt={course.courseTitle} style={{ width: "100%", height: "280px", objectFit: "cover" }} />
        )}
        <div style={{ padding: "28px" }}>
          <div style={{ display: "flex", gap: "8px", marginBottom: "12px" }}>
            <span style={{ padding: "3px 12px", borderRadius: "999px", fontSize: "11px", fontWeight: 700, background: "rgba(79,53,232,0.12)", color: "#4f35e8" }}>{course.category}</span>
            <span style={{ padding: "3px 12px", borderRadius: "999px", fontSize: "11px", fontWeight: 700, background: "rgba(16,185,129,0.12)", color: "#10b981" }}>{course.difficultyLevel}</span>
          </div>
          <h1 style={{ fontFamily: "'Syne', sans-serif", fontSize: "26px", fontWeight: 700, margin: "0 0 10px" }}>{course.courseTitle}</h1>
          <p style={{ fontSize: "14px", color: "hsl(var(--muted-foreground))", margin: "0 0 20px", lineHeight: 1.6 }}>{course.description}</p>
          <div style={{ display: "flex", gap: "20px", marginBottom: "24px", flexWrap: "wrap" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "13px", color: "hsl(var(--muted-foreground))" }}><BookOpen size={15} /> {course.lessons?.length ?? course.totalLessons ?? 0} lessons</div>
            <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "13px", color: "hsl(var(--muted-foreground))" }}><Clock size={15} /> {course.estimatedDuration ?? "Self-paced"}</div>
            <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "13px", color: "hsl(var(--muted-foreground))" }}><Users size={15} /> {course.totalStudents ?? 0} students</div>
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "12px" }}>
            <div>
              <p style={{ fontSize: "11px", color: "hsl(var(--muted-foreground))", margin: "0 0 2px" }}>Instructor</p>
              <p style={{ fontSize: "14px", fontWeight: 600, margin: 0 }}>{course.instructorName ?? "�"}</p>
            </div>
            <div style={{ display: "flex", gap: "10px" }}>
              {enrolled ? (
                <>
                  <span style={{ padding: "10px 20px", borderRadius: "10px", background: "rgba(16,185,129,0.12)", color: "#10b981", fontSize: "13px", fontWeight: 700, display: "flex", alignItems: "center" }}>Enrolled</span>
                  {!(Number(course.price) > 0) && <button onClick={handleUnenroll} disabled={unenrolling}
                    style={{ padding: "10px 20px", borderRadius: "10px", background: "rgba(239,68,68,0.1)", color: "#ef4444", fontSize: "13px", fontWeight: 600, border: "1px solid rgba(239,68,68,0.3)", cursor: unenrolling ? "not-allowed" : "pointer", fontFamily: "'DM Sans', sans-serif", display: "flex", alignItems: "center", gap: "6px" }}>
                    {unenrolling ? <Loader2 size={13} style={{ animation: "spin 1s linear infinite" }} /> : null} Unenroll
                  </button>}
                </>
              ) : Number(course.price) > 0 ? (
                <Link className="rounded bg-primary px-4 py-2 text-primary-foreground" to={"/student/plus?courseId=" + id}>
                  Purchase for {new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(Number(course.price))}
                </Link>
              ) : (
                <button onClick={handleEnroll} disabled={enrolling}
                  style={{ padding: "11px 28px", borderRadius: "10px", background: "#4f35e8", color: "#fff", fontSize: "13px", fontWeight: 700, border: "none", cursor: enrolling ? "not-allowed" : "pointer", fontFamily: "'DM Sans', sans-serif", boxShadow: "0 4px 14px rgba(79,53,232,0.30)", display: "flex", alignItems: "center", gap: "8px" }}>
                  {enrolling ? <Loader2 size={14} style={{ animation: "spin 1s linear infinite" }} /> : null}
                  Enroll for Free
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div style={{ background: "hsl(var(--card))", borderRadius: "20px", border: "1px solid hsl(var(--border))", overflow: "hidden" }}>
        <div style={{ padding: "20px 24px", borderBottom: "1px solid hsl(var(--border))" }}>
          <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: "18px", fontWeight: 700, margin: 0 }}>Course Content</h2>
          <p style={{ fontSize: "13px", color: "hsl(var(--muted-foreground))", margin: "4px 0 0" }}>{course.lessons?.length ?? 0} lessons</p>
        </div>
        {(!course.lessons || course.lessons.length === 0) ? (
          <div style={{ padding: "40px", textAlign: "center", color: "hsl(var(--muted-foreground))", fontSize: "14px" }}>No lessons available yet.</div>
        ) : (
          course.lessons.map((lesson: any, idx: number) => (
            <div key={lesson.id} style={{ borderBottom: idx < course.lessons.length - 1 ? "1px solid hsl(var(--border))" : "none" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "16px", padding: "16px 24px" }}>
                <span style={{ fontSize: "13px", fontWeight: 700, color: "#4f35e8", minWidth: "24px" }}>{idx + 1}</span>
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: "14px", fontWeight: 600, margin: 0 }}>{lesson.title}</p>
                  {lesson.description && <p style={{ fontSize: "12px", color: "hsl(var(--muted-foreground))", margin: "2px 0 0" }}>{lesson.description}</p>}
                </div>
                {lesson.duration && <span style={{ fontSize: "12px", color: "hsl(var(--muted-foreground))" }}>{lesson.duration} min</span>}
                {!enrolled && <Lock size={14} color="hsl(var(--muted-foreground))" />}
              </div>
              {enrolled && (
                <button type="button" className="mb-3 ml-14 text-sm text-primary underline"
                  disabled={completing !== null} onClick={() => void completeLesson(lesson.id)}>
                  {completing === lesson.id ? "Saving…" : "Mark complete"}
                </button>
              )}
              {enrolled && lesson.materials && lesson.materials.length > 0 && (
                <div style={{ padding: "0 24px 16px 56px", display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  {lesson.materials.map((m: any) => (
                    <button key={m.id} onClick={() => void openMaterial(m)}
                      style={{ display: "flex", alignItems: "center", gap: "6px", padding: "6px 14px", borderRadius: "8px", border: "1px solid hsl(var(--border))", background: "transparent", color: m.materialType === "Video" ? "#4f35e8" : "#10b981", fontSize: "12px", fontWeight: 600, cursor: "pointer", fontFamily: "'DM Sans', sans-serif" }}>
                      {m.materialType === "Video" ? <Play size={12} /> : <FileText size={12} />}
                      {m.originalFileName ?? m.materialType}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>
      {enrolled && <Link className="mr-2 inline-block rounded-md border px-4 py-2 text-primary" to={"/student/courses/" + id + "/study"}>Planner and Revision</Link>}
      {enrolled && <Link className="inline-block rounded-md border px-4 py-2 text-primary" to={"/student/courses/" + id + "/assessments"}>Course assessments</Link>}
    </div>
  );
}

