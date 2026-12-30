import { useEffect, useState, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { courseService } from "@/services/courseService";
import { Loader2, ArrowLeft, Eye, EyeOff, Save, BookOpen, Upload, X } from "lucide-react";
import type { DifficultyLevel } from "@/types";

const schema = z.object({
  courseTitle:     z.string().min(3, "Title must be at least 3 characters"),
  description:     z.string().min(10, "Description must be at least 10 characters"),
  category:        z.string().min(1, "Category is required"),
  difficultyLevel: z.enum(["Beginner", "Intermediate", "Advanced"]),
  thumbnailUrl:    z.string().optional(),
});

type FormData = z.infer<typeof schema>;

const CATEGORIES = [
  "Programming", "Design", "Business", "Marketing",
  "Data Science", "Photography", "Music", "Health & Fitness", "Other",
];

const inputStyle: React.CSSProperties = {
  width: "100%", padding: "10px 14px", borderRadius: "10px",
  border: "1px solid hsl(var(--border))", background: "hsl(var(--background))",
  color: "hsl(var(--foreground))", fontSize: "14px", fontFamily: "'DM Sans', sans-serif",
  outline: "none", boxSizing: "border-box",
};

const labelStyle: React.CSSProperties = {
  fontSize: "13px", fontWeight: 600, color: "hsl(var(--foreground))",
  marginBottom: "6px", display: "block",
};

const errorStyle: React.CSSProperties = {
  fontSize: "11px", color: "#ef4444", marginTop: "4px",
};

const card: React.CSSProperties = {
  background: "hsl(var(--card))", borderRadius: "20px",
  border: "1px solid hsl(var(--border))",
  boxShadow: "0 4px 20px rgba(79,53,232,0.08)", padding: "24px",
  marginBottom: "20px",
};

export default function InstructorCourseForm() {
  const { id }   = useParams<{ id: string }>();
  const navigate = useNavigate();
  const creating = !id || id === "new";

  const [loading, setLoading]         = useState(!creating);
  const [serverError, setServerError] = useState("");
  const [isPublished, setIsPublished] = useState(false);
  const [publishing, setPublishing]   = useState(false);
  const [previewUrl, setPreviewUrl]   = useState<string>("");
  const fileInputRef                  = useRef<HTMLInputElement>(null);

  const { register, handleSubmit, setValue, watch, reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { difficultyLevel: "Beginner" },
  });

  useEffect(() => {
    if (creating) return;
    courseService.getInstructorCourse(Number(id))
      .then(course => {
        reset({
          courseTitle:     course.courseTitle,
          description:     course.description ?? "",
          category:        course.category ?? "",
          difficultyLevel: course.difficultyLevel ?? "Beginner",
          thumbnailUrl:    course.thumbnailUrl ?? "",
        });
        setPreviewUrl(course.thumbnailUrl ?? "");
        setIsPublished(course.isPublished);
      })
      .catch(() => navigate("/instructor/courses"))
      .finally(() => setLoading(false));
  }, [id, creating]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const localUrl = URL.createObjectURL(file);
    setPreviewUrl(localUrl);
    try {
      const uploadedUrl = await courseService.uploadImage(file);
      setValue("thumbnailUrl", uploadedUrl);
    } catch {
      setServerError('Failed to upload image. Please try again.');
      setPreviewUrl('');
    }
  };

  const handleRemoveThumbnail = () => {
    setPreviewUrl("");
    setValue("thumbnailUrl", "");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const onSubmit = async (data: FormData) => {
    setServerError("");
    try {
      if (creating) {
        const created = await courseService.create({
          courseTitle:     data.courseTitle,
          description:     data.description,
          category:        data.category,
          difficultyLevel: data.difficultyLevel as DifficultyLevel,
          thumbnailUrl:    data.thumbnailUrl,
        });
        navigate(`/instructor/courses/${created.id}`, { replace: true });
      } else {
        await courseService.update(Number(id), {
          courseTitle:     data.courseTitle,
          description:     data.description,
          category:        data.category,
          difficultyLevel: data.difficultyLevel as DifficultyLevel,
          thumbnailUrl:    data.thumbnailUrl,
        });
      }
    } catch (err: any) {
      setServerError(err?.response?.data?.message ?? "Failed to save. Please try again.");
    }
  };

  const handleTogglePublish = async () => {
    if (!id) return;
    setPublishing(true);
    try {
      if (isPublished) { await courseService.unpublish(Number(id)); }
      else { await courseService.publish(Number(id)); }
      setIsPublished(prev => !prev);
    } finally { setPublishing(false); }
  };

  if (loading) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "60vh", flexDirection: "column", gap: "12px" }}>
      <Loader2 size={32} color="#4f35e8" style={{ animation: "spin 1s linear infinite" }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  return (
    <div style={{ fontFamily: "'DM Sans', sans-serif", color: "hsl(var(--foreground))", maxWidth: "760px" }}>

      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "28px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <button onClick={() => navigate("/instructor/courses")}
            style={{ width: "36px", height: "36px", borderRadius: "10px", border: "1px solid hsl(var(--border))", background: "hsl(var(--card))", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "hsl(var(--foreground))" }}>
            <ArrowLeft size={16} />
          </button>
          <div>
            <h1 style={{ fontFamily: "'Syne', sans-serif", fontSize: "24px", fontWeight: 700, margin: 0, letterSpacing: "-0.4px" }}>
              {creating ? "Create New Course" : "Edit Course"}
            </h1>
            {!creating && (
              <span style={{ display: "inline-block", marginTop: "4px", padding: "2px 10px", borderRadius: "999px", fontSize: "11px", fontWeight: 700, background: isPublished ? "rgba(16,185,129,0.12)" : "rgba(107,114,128,0.12)", color: isPublished ? "#10b981" : "#6b7280" }}>
                {isPublished ? "Published" : "Draft"}
              </span>
            )}
          </div>
        </div>

        {!creating && (
          <button onClick={handleTogglePublish} disabled={publishing || isDirty}
            style={{ display: "flex", alignItems: "center", gap: "8px", padding: "9px 18px", borderRadius: "10px", border: `1px solid ${isPublished ? "hsl(var(--border))" : "#4f35e8"}`, background: isPublished ? "transparent" : "#4f35e8", color: isPublished ? "hsl(var(--foreground))" : "#fff", fontSize: "13px", fontWeight: 600, cursor: publishing || isDirty ? "not-allowed" : "pointer", opacity: publishing || isDirty ? 0.6 : 1, fontFamily: "'DM Sans', sans-serif" }}>
            {publishing ? <Loader2 size={14} style={{ animation: "spin 1s linear infinite" }} /> : isPublished ? <EyeOff size={14} /> : <Eye size={14} />}
            {isPublished ? "Unpublish" : "Publish"}
          </button>
        )}
      </div>

      {isDirty && !creating && (
        <div style={{ background: "rgba(245,158,11,0.10)", border: "1px solid rgba(245,158,11,0.25)", borderRadius: "10px", padding: "10px 14px", fontSize: "12px", color: "#d97706", marginBottom: "20px" }}>
          You have unsaved changes. Save before publishing.
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)}>

        {/* Basic Info */}
        <div style={card}>
          <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: "16px", fontWeight: 700, margin: "0 0 20px" }}>Basic Information</h2>

          <div style={{ marginBottom: "16px" }}>
            <label style={labelStyle}>Course Title *</label>
            <input {...register("courseTitle")} placeholder="e.g. Complete React Development" style={inputStyle} />
            {errors.courseTitle && <p style={errorStyle}>{errors.courseTitle.message}</p>}
          </div>

          <div style={{ marginBottom: "16px" }}>
            <label style={labelStyle}>Description *</label>
            <textarea {...register("description")} placeholder="What will students learn? What is included?" rows={4}
              style={{ ...inputStyle, resize: "vertical", lineHeight: 1.6 }} />
            {errors.description && <p style={errorStyle}>{errors.description.message}</p>}
          </div>

          <div className="ui-grid-two" style={{ display: "grid", gap: "16px" }}>
            <div>
              <label style={labelStyle}>Category *</label>
              <select {...register("category")} style={inputStyle}>
                <option value="">Select category</option>
                {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
              </select>
              {errors.category && <p style={errorStyle}>{errors.category.message}</p>}
            </div>
            <div>
              <label style={labelStyle}>Difficulty Level *</label>
              <select {...register("difficultyLevel")} style={inputStyle}>
                {["Beginner", "Intermediate", "Advanced"].map(l => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* Thumbnail */}
        <div style={card}>
          <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: "16px", fontWeight: 700, margin: "0 0 6px" }}>Course Thumbnail</h2>
          <p style={{ fontSize: "12px", color: "hsl(var(--muted-foreground))", margin: "0 0 20px" }}>Upload an image from your computer (JPG, PNG, WEBP)</p>

          <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileChange} style={{ display: "none" }} />

          {previewUrl ? (
            <div style={{ position: "relative", width: "240px", height: "150px", borderRadius: "12px", overflow: "hidden", border: "1px solid hsl(var(--border))" }}>
              <img src={previewUrl} alt="Thumbnail preview" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              <button type="button" onClick={handleRemoveThumbnail}
                style={{ position: "absolute", top: "8px", right: "8px", width: "26px", height: "26px", borderRadius: "50%", background: "rgba(0,0,0,0.6)", border: "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
                <X size={13} color="#fff" />
              </button>
              <button type="button" onClick={() => fileInputRef.current?.click()}
                style={{ position: "absolute", bottom: "8px", right: "8px", padding: "5px 10px", borderRadius: "8px", background: "rgba(0,0,0,0.6)", border: "none", color: "#fff", fontSize: "11px", fontWeight: 600, cursor: "pointer", fontFamily: "'DM Sans', sans-serif" }}>
                Change
              </button>
            </div>
          ) : (
            <button type="button" onClick={() => fileInputRef.current?.click()}
              style={{ width: "240px", height: "150px", borderRadius: "12px", border: "2px dashed hsl(var(--border))", background: "hsl(var(--muted))", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "10px", cursor: "pointer", transition: "all 0.15s" }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = "#4f35e8"; (e.currentTarget as HTMLElement).style.background = "rgba(79,53,232,0.04)"; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = "hsl(var(--border))"; (e.currentTarget as HTMLElement).style.background = "hsl(var(--muted))"; }}>
              <div style={{ width: "44px", height: "44px", borderRadius: "12px", background: "rgba(79,53,232,0.10)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Upload size={20} color="#4f35e8" />
              </div>
              <div style={{ textAlign: "center" }}>
                <p style={{ fontSize: "13px", fontWeight: 600, color: "hsl(var(--foreground))", margin: "0 0 2px" }}>Click to upload</p>
                <p style={{ fontSize: "11px", color: "hsl(var(--muted-foreground))", margin: 0 }}>JPG, PNG, WEBP up to 10MB</p>
              </div>
            </button>
          )}
        </div>

        {serverError && (
          <div style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.20)", borderRadius: "10px", padding: "10px 14px", fontSize: "13px", color: "#ef4444", marginBottom: "20px" }}>
            {serverError}
          </div>
        )}

        {/* Footer */}
        <div style={{ display: "flex", justifyContent: "flex-end", gap: "12px" }}>
          <button type="button" onClick={() => navigate("/instructor/courses")}
            style={{ padding: "10px 20px", borderRadius: "10px", border: "1px solid hsl(var(--border))", background: "transparent", color: "hsl(var(--foreground))", fontSize: "13px", fontWeight: 500, cursor: "pointer", fontFamily: "'DM Sans', sans-serif" }}>
            Cancel
          </button>
          <button type="submit" disabled={isSubmitting}
            style={{ display: "flex", alignItems: "center", gap: "8px", padding: "10px 24px", borderRadius: "10px", background: "#4f35e8", color: "#fff", fontSize: "13px", fontWeight: 600, cursor: isSubmitting ? "not-allowed" : "pointer", opacity: isSubmitting ? 0.7 : 1, border: "none", boxShadow: "0 4px 14px rgba(79,53,232,0.30)", fontFamily: "'DM Sans', sans-serif" }}>
            {isSubmitting ? <Loader2 size={14} style={{ animation: "spin 1s linear infinite" }} /> : <Save size={14} />}
            {creating ? "Create Course" : "Save Changes"}
          </button>
        </div>
      </form>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

