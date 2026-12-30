import { useEffect, useState, useCallback } from 'react';
import { courseService } from '@/services/courseService';
import type { CourseResponse, PagedResult, DifficultyLevel } from '@/types';
import { Search, Eye, EyeOff, Trash2, ChevronLeft, ChevronRight, RefreshCw, AlertTriangle, BookOpen, Star, Users } from 'lucide-react';

const PAGE_SIZE = 10;
const STATUS_FILTERS = ['All', 'Published', 'Draft'];

export default function AdminCoursesPage() {
  const [data, setData] = useState<PagedResult<CourseResponse> | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const fetchCourses = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const result = await courseService.getAllAdmin({ search: search || undefined, isPublished: statusFilter === 'All' ? undefined : statusFilter === 'Published', page, pageSize: PAGE_SIZE });
      setData(result);
    } catch { setError('Failed to load courses.'); }
    finally { setLoading(false); }
  }, [search, statusFilter, page]);

  useEffect(() => { fetchCourses(); }, [fetchCourses]);
  useEffect(() => {
    const t = setTimeout(() => { setSearch(searchInput); setPage(1); }, 400);
    return () => clearTimeout(t);
  }, [searchInput]);

  const showSuccess = (msg: string) => { setSuccessMsg(msg); setTimeout(() => setSuccessMsg(null), 3000); };

  const handlePublish = async (course: CourseResponse) => {
    setActionLoading(course.id);
    try {
      if (course.isPublished) { await courseService.unpublishAdmin(course.id); showSuccess(`"${course.courseTitle}" unpublished`); }
      else { await courseService.publishAdmin(course.id); showSuccess(`"${course.courseTitle}" is now live`); }
      fetchCourses();
    } catch { setError('Failed to update course status.'); }
    finally { setActionLoading(null); }
  };

  const handleDelete = async (course: CourseResponse) => {
    if (!confirm(`Delete "${course.courseTitle}"?`)) return;
    setActionLoading(course.id);
    try { await courseService.deleteAdmin(course.id); showSuccess(`Deleted`); fetchCourses(); }
    catch { setError('Failed to delete course.'); }
    finally { setActionLoading(null); }
  };

  const courses = data?.items ?? [];
  const card: React.CSSProperties = { background: 'hsl(var(--card))', borderRadius: '16px', border: '1px solid hsl(var(--border))', overflow: 'hidden' };

  return (
    <div style={{ fontFamily: "'DM Sans', sans-serif", color: 'hsl(var(--foreground))' }}>
      <div className="ui-page-header" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '28px' }}>
        <div>
          <h1 style={{ fontFamily: "'Syne', sans-serif", fontSize: '28px', fontWeight: 700, margin: 0 }}>Course Moderation</h1>
          <p style={{ color: 'hsl(var(--muted-foreground))', fontSize: '14px', margin: '6px 0 0' }}>{data ? `${data.totalCount} total courses` : 'Loading...'}</p>
        </div>
        <button onClick={fetchCourses} disabled={loading} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '9px 16px', borderRadius: '10px', border: '1px solid hsl(var(--border))', background: 'hsl(var(--card))', color: 'hsl(var(--foreground))', fontSize: '13px', cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}>
          <RefreshCw size={13} style={{ animation: loading ? 'spin 1s linear infinite' : 'none' }} /> Refresh
        </button>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>

      {error && <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 16px', borderRadius: '10px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#ef4444', fontSize: '13px', marginBottom: '16px' }}><AlertTriangle size={15} />{error}<button style={{ marginLeft: 'auto', background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }} onClick={() => setError(null)}>Dismiss</button></div>}
      {successMsg && <div style={{ padding: '12px 16px', borderRadius: '10px', background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)', color: '#10b981', fontSize: '13px', marginBottom: '16px' }}>✓ {successMsg}</div>}

      <div className="ui-filter-bar" style={{ display: 'flex', gap: '12px', marginBottom: '20px', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: 1 }}>
          <Search size={15} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'hsl(var(--muted-foreground))' }} />
          <input placeholder="Search courses..." value={searchInput} onChange={e => setSearchInput(e.target.value)}
            style={{ width: '100%', padding: '10px 14px 10px 40px', borderRadius: '10px', border: '1px solid hsl(var(--border))', background: 'hsl(var(--card))', color: 'hsl(var(--foreground))', fontSize: '13px', fontFamily: "'DM Sans', sans-serif", outline: 'none', boxSizing: 'border-box' }} />
        </div>
        <div style={{ display: 'flex', gap: '4px', background: 'hsl(var(--muted))', padding: '4px', borderRadius: '10px' }}>
          {STATUS_FILTERS.map(s => (
            <button key={s} onClick={() => { setStatusFilter(s); setPage(1); }}
              style={{ padding: '6px 14px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontSize: '12px', fontWeight: 500, fontFamily: "'DM Sans', sans-serif", background: statusFilter === s ? 'hsl(var(--card))' : 'transparent', color: statusFilter === s ? 'hsl(var(--foreground))' : 'hsl(var(--muted-foreground))', boxShadow: statusFilter === s ? '0 1px 4px rgba(0,0,0,0.1)' : 'none', transition: 'all 0.15s' }}>
              {s}
            </button>
          ))}
        </div>
      </div>

      <div style={card}>
        <div style={{ padding: '16px 24px', borderBottom: '1px solid hsl(var(--border))' }}>
          <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: '15px', fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}><BookOpen size={16} /> All Courses</h2>
        </div>
        {loading ? (
          <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {Array.from({ length: 5 }).map((_, i) => <div key={i} style={{ height: '56px', borderRadius: '10px', background: 'hsl(var(--muted))' }} />)}
          </div>
        ) : courses.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px', color: 'hsl(var(--muted-foreground))' }}>No courses found</div>
        ) : (
          courses.map((course, i) => {
            const isActioning = actionLoading === course.id;
            const statusColor = course.isPublished ? '#10b981' : '#f59e0b';
            const statusLabel = course.isPublished ? 'Published' : 'Pending';
            return (
              <div key={course.id} className="ui-course-row" style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '16px 24px', borderBottom: i < courses.length - 1 ? '1px solid hsl(var(--border))' : 'none', opacity: isActioning ? 0.5 : 1, transition: 'background 0.15s' }}
                onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'hsl(var(--muted))'}
                onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}>
                <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: 'hsl(var(--muted))', flexShrink: 0, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {course.thumbnailUrl ? <img src={course.thumbnailUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <BookOpen size={16} color="#4f35e8" />}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: '14px', fontWeight: 600, margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{course.courseTitle}</p>
                  <p style={{ fontSize: '12px', color: 'hsl(var(--muted-foreground))', margin: '2px 0 0' }}>by {course.instructorName}</p>
                </div>
                <span style={{ fontSize: '12px', color: 'hsl(var(--muted-foreground))', display: 'flex', alignItems: 'center', gap: '4px' }}><Users size={12} />{(course.totalStudents ?? 0).toLocaleString()} students</span>
                <span style={{ padding: '3px 12px', borderRadius: '999px', fontSize: '11px', fontWeight: 700, background: `${statusColor}18`, color: statusColor }}>{statusLabel}</span>
                <button aria-label={(course.isPublished ? "Unpublish " : "Publish ") + course.courseTitle} onClick={() => handlePublish(course)} style={{ padding: '6px 10px', borderRadius: '8px', border: '1px solid hsl(var(--border))', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                  {course.isPublished ? <EyeOff size={14} color="hsl(var(--muted-foreground))" /> : <Eye size={14} color="hsl(var(--muted-foreground))" />}
                </button>
                <button aria-label={"Delete " + course.courseTitle} onClick={() => handleDelete(course)} style={{ padding: '6px 10px', borderRadius: '8px', border: '1px solid rgba(239,68,68,0.3)', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                  <Trash2 size={14} color="#ef4444" />
                </button>
              </div>
            );
          })
        )}
        {data && data.totalPages > 1 && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 24px', borderTop: '1px solid hsl(var(--border))' }}>
            <span style={{ fontSize: '12px', color: 'hsl(var(--muted-foreground))' }}>Page {data.page} of {data.totalPages}</span>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button disabled={!data.hasPrev} onClick={() => setPage(p => p - 1)} style={{ padding: '6px 10px', borderRadius: '8px', border: '1px solid hsl(var(--border))', background: 'hsl(var(--card))', cursor: 'pointer', opacity: data.hasPrev ? 1 : 0.4 }}><ChevronLeft size={14} /></button>
              <button disabled={!data.hasNext} onClick={() => setPage(p => p + 1)} style={{ padding: '6px 10px', borderRadius: '8px', border: '1px solid hsl(var(--border))', background: 'hsl(var(--card))', cursor: 'pointer', opacity: data.hasNext ? 1 : 0.4 }}><ChevronRight size={14} /></button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

