import { useEffect, useState, useRef } from 'react';
import { courseService } from '@/services/courseService';
import type { CourseResponse, LessonResponse } from '@/types';
import {
  Plus, Video, FileText, Trash2, Pencil, ChevronUp, ChevronDown,
  Loader2, BookOpen, Search, X, Save, Upload, GripVertical,
} from 'lucide-react';

const card: React.CSSProperties = {
  background: 'hsl(var(--card))',
  borderRadius: '16px',
  border: '1px solid hsl(var(--border))',
  overflow: 'hidden',
};

const inputStyle: React.CSSProperties = {
  width: '100%', padding: '9px 13px', borderRadius: '10px',
  border: '1px solid hsl(var(--border))', background: 'hsl(var(--background))',
  color: 'hsl(var(--foreground))', fontSize: '14px',
  fontFamily: "'DM Sans', sans-serif", outline: 'none', boxSizing: 'border-box',
};

type LessonForm = { title: string; description: string };

export default function LessonManagementPage() {
  const [courses, setCourses] = useState<CourseResponse[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<number | null>(null);
  const [publishingLesson, setPublishingLesson] = useState<number | null>(null);
  const [lessons, setLessons] = useState<LessonResponse[]>([]);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [loadingLessons, setLoadingLessons] = useState(false);
  const [search, setSearch] = useState('');
  const [saving, setSaving] = useState(false);
  const [reordering, setReordering] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);
  const [uploading, setUploading] = useState(false);
  const videoRef = useRef<HTMLInputElement>(null);
  const pdfRef = useRef<HTMLInputElement>(null);
  const uploadLessonIdRef = useRef<number | null>(null);

  // Panel state
  const [panelOpen, setPanelOpen] = useState(false);
  const [editingLesson, setEditingLesson] = useState<LessonResponse | null>(null);
  const [form, setForm] = useState<LessonForm>({ title: '', description: '' });
  const [formError, setFormError] = useState('');

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Load instructor's courses
  useEffect(() => {
    courseService.getMyCourses()
      .then(res => {
        setCourses(res.items);
        if (res.items.length > 0) setSelectedCourseId(res.items[0].id);
      })
      .catch(() => setCourses([]))
      .finally(() => setLoadingCourses(false));
  }, []);

  // Load lessons whenever selected course changes
  useEffect(() => {
    if (!selectedCourseId) return;
    setLoadingLessons(true);
    courseService.getInstructorLessons(selectedCourseId)
      .then(data => setLessons(data.sort((a, b) => a.lessonOrder - b.lessonOrder)))
      .catch(() => setLessons([]))
      .finally(() => setLoadingLessons(false));
  }, [selectedCourseId]);

  const filtered = lessons.filter(l =>
    l.title.toLowerCase().includes(search.toLowerCase())
  );

  const openCreate = () => {
    setEditingLesson(null);
    setForm({ title: '', description: '' });
    setFormError('');
    setPanelOpen(true);
  };

  const openEdit = (lesson: LessonResponse) => {
    setEditingLesson(lesson);
    setForm({ title: lesson.title, description: lesson.description ?? '' });
    setFormError('');
    setPanelOpen(true);
  };

  const handleSave = async () => {
    if (!selectedCourseId) return;
    if (!form.title.trim()) { setFormError('Title is required'); return; }
    setSaving(true);
    setFormError('');
    try {
      if (editingLesson) {
        const updated = await courseService.updateInstructorLesson(editingLesson.id, {
          title: form.title.trim(),
          description: form.description.trim() || undefined,
        });
        setLessons(prev => prev.map(l => l.id === updated.id ? updated : l));
        showToast('Lesson updated!');
      } else {
        const next = (lessons.length > 0 ? Math.max(...lessons.map(l => l.lessonOrder)) : 0) + 1;
        const created = await courseService.createInstructorLesson(selectedCourseId, {
          title: form.title.trim(),
          description: form.description.trim() || undefined,
          lessonOrder: next,
        });
        setLessons(prev => [...prev, created]);
        showToast('Lesson created!');
      }
      setPanelOpen(false);
    } catch (e: any) {
      setFormError(e?.response?.data?.message ?? 'Failed to save lesson.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await courseService.deleteInstructorLesson(deleteId);
      setLessons(prev => prev.filter(l => l.id !== deleteId));
      showToast('Lesson deleted.');
    } catch {
      showToast('Failed to delete lesson.', 'error');
    } finally {
      setDeleting(false);
      setDeleteId(null);
    }
  };

  const handleReorder = async (index: number, direction: 'up' | 'down') => {
    if (!selectedCourseId) return;
    const arr = [...lessons];
    const swap = direction === 'up' ? index - 1 : index + 1;
    if (swap < 0 || swap >= arr.length) return;
    [arr[index], arr[swap]] = [arr[swap], arr[index]];
    const reordered = arr.map((l, i) => ({ ...l, lessonOrder: i + 1 }));
    setLessons(reordered);
    setReordering(true);
    try {
      await courseService.reorderLessons(selectedCourseId, reordered.map(l => l.id));
    } catch {
      showToast('Failed to reorder lessons.', 'error');
    } finally {
      setReordering(false);
    }
  };

  const triggerUpload = (lessonId: number, type: 'video' | 'pdf') => {
    uploadLessonIdRef.current = lessonId;
    if (type === 'video') videoRef.current?.click();
    else pdfRef.current?.click();
  };

  const setPublication = async (lessonId: number, published: boolean) => {
    setPublishingLesson(lessonId);
    try {
      await courseService.setLessonPublished(lessonId, published);
      setLessons(previous => previous.map(lesson =>
        lesson.id === lessonId ? { ...lesson, isPublished: published } : lesson));
    } catch {
      showToast('Lesson publication could not be updated.', 'error');
    } finally {
      setPublishingLesson(null);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const lessonId = uploadLessonIdRef.current;
    if (!file || !lessonId) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('materialType', file.type.startsWith('video') ? 'Video' : 'PDF');
      await courseService.uploadMaterial(lessonId, fd);
      // refresh lessons
      const updated = await courseService.getInstructorLessons(selectedCourseId!);
      setLessons(updated.sort((a, b) => a.lessonOrder - b.lessonOrder));
      showToast('File uploaded successfully!');
    } catch {
      showToast('Upload failed. Please try again.', 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  if (loadingCourses) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', flexDirection: 'column', gap: '12px' }}>
      <Loader2 size={32} color="#4f35e8" style={{ animation: 'spin 1s linear infinite' }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  const selectedCourse = courses.find(c => c.id === selectedCourseId);

  return (
    <div style={{ fontFamily: "'DM Sans', sans-serif", color: 'hsl(var(--foreground))' }}>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } } @keyframes slideIn { from { opacity:0; transform: translateX(20px); } to { opacity:1; transform: translateX(0); } }`}</style>

      {/* Toast */}
      {toast && (
        <div style={{ position: 'fixed', top: '24px', right: '24px', zIndex: 200, padding: '12px 20px', borderRadius: '12px', background: toast.type === 'success' ? '#10b981' : '#ef4444', color: '#fff', fontSize: '13px', fontWeight: 600, boxShadow: '0 8px 24px rgba(0,0,0,0.2)', animation: 'slideIn 0.2s ease' }}>
          {toast.msg}
        </div>
      )}

      {/* Delete Confirm Dialog */}
      {deleteId && (
        <div className="ui-modal-overlay" style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 150, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: 'hsl(var(--card))', borderRadius: '20px', border: '1px solid hsl(var(--border))', padding: '32px', width: '100%', maxWidth: '400px', boxShadow: '0 24px 60px rgba(0,0,0,0.3)' }}>
            <h3 style={{ fontFamily: "'Syne', sans-serif", fontSize: '18px', fontWeight: 700, margin: '0 0 10px' }}>Delete Lesson?</h3>
            <p style={{ fontSize: '14px', color: 'hsl(var(--muted-foreground))', margin: '0 0 24px' }}>This action cannot be undone.</p>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={() => setDeleteId(null)} disabled={deleting} style={{ flex: 1, padding: '11px', borderRadius: '10px', border: '1px solid hsl(var(--border))', background: 'transparent', color: 'hsl(var(--foreground))', fontSize: '13px', fontWeight: 500, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}>Cancel</button>
              <button onClick={handleDelete} disabled={deleting} style={{ flex: 1, padding: '11px', borderRadius: '10px', border: 'none', background: '#ef4444', color: '#fff', fontSize: '13px', fontWeight: 600, cursor: deleting ? 'not-allowed' : 'pointer', fontFamily: "'DM Sans', sans-serif", display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                {deleting ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> : null} Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="ui-page-header" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '28px' }}>
        <div>
          <h1 style={{ fontFamily: "'Syne', sans-serif", fontSize: '28px', fontWeight: 700, margin: 0 }}>Lesson Management</h1>
          <p style={{ color: 'hsl(var(--muted-foreground))', fontSize: '14px', margin: '6px 0 0' }}>
            {selectedCourse ? `${lessons.length} lesson${lessons.length !== 1 ? 's' : ''} in "${selectedCourse.courseTitle}"` : 'Select a course to manage lessons'}
          </p>
        </div>
        <button onClick={openCreate} disabled={!selectedCourseId}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '10px 18px', borderRadius: '10px', background: '#4f35e8', color: '#fff', fontWeight: 600, fontSize: '13px', border: 'none', cursor: selectedCourseId ? 'pointer' : 'not-allowed', opacity: selectedCourseId ? 1 : 0.5, fontFamily: "'DM Sans', sans-serif", boxShadow: '0 4px 14px rgba(79,53,232,0.30)' }}>
          <Plus size={15} /> Add Lesson
        </button>
      </div>

      {/* Course Selector + Search */}
      <div className="ui-filter-bar" style={{ display: 'flex', gap: '12px', marginBottom: '20px' }}>
        <select value={selectedCourseId ?? ''} onChange={e => setSelectedCourseId(Number(e.target.value))}
          style={{ ...inputStyle, width: '260px', flexShrink: 0 }}>
          {courses.map(c => <option key={c.id} value={c.id}>{c.courseTitle}</option>)}
        </select>
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '10px', background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '14px', padding: '11px 16px' }}>
          <Search size={15} color="hsl(var(--muted-foreground))" />
          <input placeholder="Search lessons..." value={search} onChange={e => setSearch(e.target.value)}
            style={{ border: 'none', background: 'transparent', outline: 'none', fontSize: '14px', color: 'hsl(var(--foreground))', flex: 1, fontFamily: "'DM Sans', sans-serif" }} />
        </div>
      </div>

      {/* Hidden file inputs */}
      <input ref={videoRef} type="file" accept=".mp4,.webm" style={{ display: 'none' }} onChange={handleFileUpload} />
      <input ref={pdfRef} type="file" accept=".pdf" style={{ display: 'none' }} onChange={handleFileUpload} />

      {/* Lessons List */}
      {loadingLessons ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}>
          <Loader2 size={28} color="#4f35e8" style={{ animation: 'spin 1s linear infinite' }} />
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ ...card, padding: '60px 24px', textAlign: 'center' }}>
          <BookOpen size={36} color="rgba(79,53,232,0.2)" style={{ margin: '0 auto 12px' }} />
          <p style={{ fontWeight: 600, fontSize: '15px', margin: '0 0 6px' }}>
            {search ? 'No lessons match your search' : 'No lessons yet'}
          </p>
          {!search && <p style={{ fontSize: '13px', color: 'hsl(var(--muted-foreground))', margin: 0 }}>Click "Add Lesson" to get started</p>}
        </div>
      ) : (
        <div style={card}>
          {/* Table Header */}
          <div className="ui-lesson-row ui-lesson-heading" style={{ padding: '12px 20px', borderBottom: '1px solid hsl(var(--border))', display: 'grid', gap: '12px', alignItems: 'center' }}>
            {['', '#', 'Lesson', 'Materials', 'Duration', ''].map((h, i) => (
              <span key={i} style={{ fontSize: '11px', fontWeight: 600, color: 'hsl(var(--muted-foreground))', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</span>
            ))}
          </div>

          {filtered.map((lesson, idx) => (
            <div key={lesson.id} className="ui-lesson-row"
              style={{ display: 'grid', gap: '12px', padding: '14px 20px', borderBottom: idx < filtered.length - 1 ? '1px solid hsl(var(--border))' : 'none', alignItems: 'center', transition: 'background 0.15s' }}
              onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'hsl(var(--muted))'}
              onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}>

              {/* Drag handle / reorder */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', alignItems: 'center' }}>
                <button onClick={() => handleReorder(idx, 'up')} disabled={idx === 0 || reordering}
                  style={{ width: '20px', height: '20px', border: 'none', background: 'transparent', cursor: idx === 0 ? 'not-allowed' : 'pointer', opacity: idx === 0 ? 0.3 : 0.7, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0 }}>
                  <ChevronUp size={14} />
                </button>
                <button onClick={() => handleReorder(idx, 'down')} disabled={idx === filtered.length - 1 || reordering}
                  style={{ width: '20px', height: '20px', border: 'none', background: 'transparent', cursor: idx === filtered.length - 1 ? 'not-allowed' : 'pointer', opacity: idx === filtered.length - 1 ? 0.3 : 0.7, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0 }}>
                  <ChevronDown size={14} />
                </button>
              </div>

              {/* Order number */}
              <span style={{ fontSize: '13px', fontWeight: 700, color: '#4f35e8', textAlign: 'center' }}>{lesson.lessonOrder}</span>

              {/* Title + description */}
              <div style={{ minWidth: 0 }}>
                <p style={{ fontSize: '14px', fontWeight: 600, margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{lesson.title}</p>
                <button type="button" className="mt-1 text-xs text-primary underline"
                  disabled={publishingLesson !== null}
                  onClick={() => void setPublication(lesson.id, !lesson.isPublished)}>
                  {publishingLesson === lesson.id ? 'Saving…' : lesson.isPublished ? 'Unpublish lesson' : 'Publish lesson'}
                </button>
                {lesson.description && <p style={{ fontSize: '11px', color: 'hsl(var(--muted-foreground))', margin: '2px 0 0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{lesson.description}</p>}
              </div>

              {/* Material badges */}
              <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                {lesson.materials.length === 0 ? (
                  <span style={{ fontSize: '11px', color: 'hsl(var(--muted-foreground))' }}>No files</span>
                ) : lesson.materials.slice(0, 2).map(m => (
                  <span key={m.id} style={{ display: 'flex', alignItems: 'center', gap: '3px', padding: '2px 8px', borderRadius: '999px', fontSize: '10px', fontWeight: 600, background: m.materialType === 'Video' ? 'rgba(79,53,232,0.10)' : 'rgba(16,185,129,0.10)', color: m.materialType === 'Video' ? '#4f35e8' : '#10b981' }}>
                    {m.materialType === 'Video' ? <Video size={10} /> : <FileText size={10} />}
                    {m.materialType}
                  </span>
                ))}
              </div>

              {/* Duration */}
              <span style={{ fontSize: '12px', color: 'hsl(var(--muted-foreground))' }}>
                {lesson.duration ? `${lesson.duration} min` : '—'}
              </span>

              {/* Actions */}
              <div style={{ display: 'flex', gap: '4px', justifyContent: 'flex-end' }}>
                <button onClick={() => triggerUpload(lesson.id, 'video')} title="Upload video" disabled={uploading}
                  style={{ width: '28px', height: '28px', borderRadius: '7px', border: '1px solid hsl(var(--border))', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Upload size={11} color="hsl(var(--muted-foreground))" />
                </button>
                <button onClick={() => openEdit(lesson)}
                  style={{ width: '28px', height: '28px', borderRadius: '7px', border: '1px solid hsl(var(--border))', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Pencil size={11} color="hsl(var(--muted-foreground))" />
                </button>
                <button onClick={() => setDeleteId(lesson.id)}
                  style={{ width: '28px', height: '28px', borderRadius: '7px', border: '1px solid rgba(239,68,68,0.3)', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Trash2 size={11} color="#ef4444" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Slide-in Edit Panel */}
      {panelOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 100, display: 'flex' }} onClick={e => { if (e.target === e.currentTarget) setPanelOpen(false); }}>
          <div style={{ flex: 1, background: 'rgba(0,0,0,0.4)' }} onClick={() => setPanelOpen(false)} />
          <div className="ui-lesson-editor" style={{ width: '400px', background: 'hsl(var(--card))', borderLeft: '1px solid hsl(var(--border))', padding: '32px', display: 'flex', flexDirection: 'column', gap: '20px', animation: 'slideIn 0.2s ease', boxShadow: '-8px 0 40px rgba(0,0,0,0.15)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: '20px', fontWeight: 700, margin: 0 }}>
                {editingLesson ? 'Edit Lesson' : 'New Lesson'}
              </h2>
              <button onClick={() => setPanelOpen(false)} style={{ width: '32px', height: '32px', borderRadius: '8px', border: '1px solid hsl(var(--border))', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <X size={15} />
              </button>
            </div>

            <div>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'hsl(var(--foreground))', display: 'block', marginBottom: '6px' }}>Title *</label>
              <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                placeholder="e.g. Introduction to React" style={inputStyle} />
            </div>

            <div>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'hsl(var(--foreground))', display: 'block', marginBottom: '6px' }}>Description</label>
              <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                placeholder="Brief overview of this lesson..." rows={4}
                style={{ ...inputStyle, resize: 'vertical', lineHeight: 1.6 }} />
            </div>

            {formError && (
              <div style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '10px', padding: '10px 14px', fontSize: '13px', color: '#ef4444' }}>
                {formError}
              </div>
            )}

            <div style={{ display: 'flex', gap: '10px', marginTop: '24px' }}>
              <button onClick={() => setPanelOpen(false)} style={{ flex: 1, padding: '11px', borderRadius: '10px', border: '1px solid hsl(var(--border))', background: 'transparent', color: 'hsl(var(--foreground))', fontSize: '13px', fontWeight: 500, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}>Cancel</button>
              <button onClick={handleSave} disabled={saving}
                style={{ flex: 1, padding: '11px', borderRadius: '10px', border: 'none', background: '#4f35e8', color: '#fff', fontSize: '13px', fontWeight: 600, cursor: saving ? 'not-allowed' : 'pointer', fontFamily: "'DM Sans', sans-serif", display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', boxShadow: '0 4px 14px rgba(79,53,232,0.30)' }}>
                {saving ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> : <Save size={14} />}
                {editingLesson ? 'Save Changes' : 'Create Lesson'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

