import CourseBatches from './CourseBatches';
import { useEffect, useState } from 'react';
import { analyticsService, type QuestionInsights } from '@/services/analyticsService';
import type {
  InstructorAnalyticsSummary,
  CourseAnalytics,
  StudentProgressItem,
  MonthlyEnrollment,
} from '@/types';
import {
  Users, BookOpen, Star, TrendingUp, Award, BarChart2,
  Loader2, ChevronDown, ChevronRight, RefreshCw,
} from 'lucide-react';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';

const card: React.CSSProperties = {
  background: 'hsl(var(--card))',
  borderRadius: '16px',
  border: '1px solid hsl(var(--border))',
  padding: '24px',
};

const FALLBACK_SUMMARY: InstructorAnalyticsSummary = {
  totalStudents: 0, totalCourses: 0, publishedCourses: 0,
  completionRate: 0, enrollmentsThisMonth: 0,
};

export default function InstructorAnalyticsPage() {
  const [summary, setSummary] = useState<InstructorAnalyticsSummary>(FALLBACK_SUMMARY);
  const [courseAnalytics, setCourseAnalytics] = useState<CourseAnalytics[]>([]);
  const [monthlyData, setMonthlyData] = useState<MonthlyEnrollment[]>([]);
  const [students, setStudents] = useState<StudentProgressItem[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [insightsBatch, setInsightsBatch] = useState<{ id: number; name: string }>();
  const [questionInsights, setQuestionInsights] = useState<QuestionInsights | null>(null);
  const [insightsError, setInsightsError] = useState(false);
  const [studentError, setStudentError] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [sum, courses, monthly] = await Promise.all([
        analyticsService.getSummary(),
        analyticsService.getCourseAnalytics(),
        analyticsService.getMonthlyEnrollments(),
      ]);
      setSummary(sum);
      setCourseAnalytics(courses);
      setMonthlyData(monthly);

    } catch {
      setError('Failed to load analytics. Try refreshing.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  useEffect(() => {
    if (!selectedCourseId) return;
    let active = true;
    analyticsService.getEnrolledStudents(selectedCourseId)
      .then(data => { if (active) setStudents(data); })
      .catch(() => { if (active) setStudentError(true); })
      .finally(() => { if (active) setLoadingStudents(false); });
    return () => { active = false; };
  }, [selectedCourseId]);

  useEffect(() => {
    if (selectedCourseId === null) return;
    const controller = new AbortController();
    analyticsService.getQuestionInsights(selectedCourseId, controller.signal, insightsBatch?.id)
      .then(data => { if (!controller.signal.aborted) setQuestionInsights(data); })
      .catch(() => { if (!controller.signal.aborted) setInsightsError(true); });
    return () => controller.abort();
  }, [selectedCourseId, insightsBatch]);

  const toggleExpand = (id: number) => {
    const opening = id !== selectedCourseId;
    setLoadingStudents(opening);
    setStudentError(false);
    setInsightsBatch(undefined);
    setQuestionInsights(null);
    setInsightsError(false);
    setStudents([]);
    setSelectedCourseId(opening ? id : null);
  };

  const stats = [
    { label: 'Total Students', value: summary.totalStudents.toLocaleString(), sub: `+${summary.enrollmentsThisMonth} this month`, icon: Users, color: '#4f35e8' },
    { label: 'Active Courses', value: summary.totalCourses, sub: `${summary.publishedCourses} published`, icon: BookOpen, color: '#06b6d4' },
    { label: 'Completion Rate', value: `${summary.completionRate.toFixed(0)}%`, sub: 'Across all courses', icon: Award, color: '#10b981' },
    { label: 'Enrolled Students', value: summary.enrollmentsThisMonth.toLocaleString(), sub: 'This month', icon: BarChart2, color: '#7c5cff' },
  ];

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', flexDirection: 'column', gap: '12px' }}>
      <Loader2 size={32} color="#4f35e8" style={{ animation: 'spin 1s linear infinite' }} />
      <p style={{ color: 'hsl(var(--muted-foreground))', fontSize: '14px', margin: 0 }}>Loading analytics...</p>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  return (
    <div style={{ fontFamily: "'DM Sans', sans-serif", color: 'hsl(var(--foreground))' }}>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>

      {/* Header */}
      <div className="ui-page-header" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '28px' }}>
        <div>
          <h1 style={{ fontFamily: "'Syne', sans-serif", fontSize: '28px', fontWeight: 700, margin: 0 }}>Analytics Dashboard</h1>
          <p style={{ color: 'hsl(var(--muted-foreground))', fontSize: '14px', margin: '6px 0 0' }}>Track your teaching performance and student engagement</p>
        </div>
        <button onClick={load}
          style={{ display: 'flex', alignItems: 'center', gap: '7px', padding: '9px 16px', borderRadius: '10px', border: '1px solid hsl(var(--border))', background: 'hsl(var(--card))', color: 'hsl(var(--foreground))', fontSize: '13px', fontWeight: 500, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}>
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {/* Error Banner */}
      {error && (
        <div style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.25)', borderRadius: '12px', padding: '12px 16px', fontSize: '13px', color: '#d97706', marginBottom: '24px' }}>
          ⚠️ {error}
        </div>
      )}

      {/* Stats Grid */}
      <div className="ui-grid-three" style={{ display: 'grid', gap: '16px', marginBottom: '24px' }}>
        {!error && stats.map(s => {
          const Icon = s.icon;
          return (
            <div key={s.label} style={card}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                <p style={{ fontSize: '13px', color: 'hsl(var(--muted-foreground))', fontWeight: 500, margin: 0 }}>{s.label}</p>
                <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: `${s.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Icon size={16} color={s.color} />
                </div>
              </div>
              <p style={{ fontFamily: "'Syne', sans-serif", fontSize: '26px', fontWeight: 700, margin: '0 0 4px' }}>{s.value}</p>
              <p style={{ fontSize: '12px', color: 'hsl(var(--muted-foreground))', margin: 0 }}>{s.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="ui-grid-two" style={{ display: 'grid', gap: '20px', marginBottom: '20px' }}>
        <div style={card}>
          <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: '16px', fontWeight: 700, margin: '0 0 20px' }}>Monthly Enrollments</h2>
          {monthlyData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
                <Tooltip />
                <Line type="monotone" dataKey="count" stroke="#4f35e8" strokeWidth={2} dot={{ fill: '#4f35e8', r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ height: '220px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'hsl(var(--muted-foreground))', fontSize: '14px' }}>
              No enrollment data yet
            </div>
          )}
        </div>

        <div style={card}>
          <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: '16px', fontWeight: 700, margin: '0 0 20px' }}>Students per Course</h2>
          {courseAnalytics.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={courseAnalytics.map(c => ({ name: c.courseTitle.length > 16 ? c.courseTitle.slice(0, 14) + '…' : c.courseTitle, students: c.totalStudents }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="students" fill="#4f35e8" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ height: '220px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'hsl(var(--muted-foreground))', fontSize: '14px' }}>
              No course data yet
            </div>
          )}
        </div>
      </div>

      {/* Course Performance Table */}
      <div style={{ ...card, marginBottom: '20px' }}>
        <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: '16px', fontWeight: 700, margin: '0 0 20px' }}>Course Performance</h2>
        {courseAnalytics.length === 0 ? (
          <p style={{ fontSize: '14px', color: 'hsl(var(--muted-foreground))', textAlign: 'center', padding: '20px 0', margin: 0 }}>No courses yet. Create and publish a course to see analytics.</p>
        ) : (
          <>
            <div className="ui-course-metrics ui-metrics-heading" style={{ display: 'grid', gap: '16px', padding: '8px 0', borderBottom: '1px solid hsl(var(--border))', marginBottom: '8px' }}>
              {['Course', 'Students', 'Quiz score', 'Completion', 'Lessons'].map(h => (
                <span key={h} style={{ fontSize: '11px', fontWeight: 600, color: 'hsl(var(--muted-foreground))', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</span>
              ))}
            </div>
            {courseAnalytics.map((course, i) => (
              <div key={course.courseId}>
                <div className="ui-course-metrics"
                  style={{ display: 'grid', gap: '16px', padding: '14px 0', borderBottom: i < courseAnalytics.length - 1 && selectedCourseId !== course.courseId ? '1px solid hsl(var(--border))' : 'none', alignItems: 'center', cursor: 'pointer' }}
                  >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                    <button type="button" aria-label={`Show or hide learners for ${course.courseTitle}`}
                      aria-expanded={selectedCourseId === course.courseId}
                      onClick={() => toggleExpand(course.courseId)} style={{ width: '20px', height: '20px', border: 'none', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, padding: 0 }}>
                      {selectedCourseId === course.courseId ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                    </button>
                    <span style={{ fontSize: '14px', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{course.courseTitle}</span>
                  </div>
                  <span style={{ fontSize: '14px' }}><span className="ui-metric-label">Students</span>{course.totalStudents}</span>
                  <span style={{ fontSize: '14px', color: '#f59e0b', fontWeight: 600 }}>
                    <span className="ui-metric-label">Quiz score</span>{course.avgScore == null ? '—' : `${course.avgScore.toFixed(0)}%`}
                  </span>
                  <div>
                      <span className="ui-metric-label">Completion</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ flex: 1, background: 'hsl(var(--muted))', borderRadius: '999px', height: '6px', overflow: 'hidden' }}>
                      <div style={{ height: '100%', background: '#4f35e8', borderRadius: '999px', width: `${course.completionRate}%`, transition: 'width 0.5s ease' }} />
                    </div>
                    <span style={{ fontSize: '12px', fontWeight: 600, color: '#4f35e8', minWidth: '32px' }}>{course.completionRate.toFixed(0)}%</span>
                  </div>
                    </div>
                  <span style={{ fontSize: '14px' }}><span className="ui-metric-label">Lessons</span>{course.totalLessons}</span>
                </div>

                {/* Expanded: Student List */}
                {selectedCourseId === course.courseId && (
                  <div style={{ background: 'hsl(var(--muted))', borderRadius: '12px', padding: '16px', marginBottom: '8px', border: '1px solid hsl(var(--border))' }}>
                    <CourseBatches key={course.courseId} courseId={course.courseId} students={students} onSelection={batch => {
                      setQuestionInsights(null);
                      setInsightsError(false);
                      setInsightsBatch(batch);
                    }} />
                    <section className="mb-5 space-y-2" aria-label="Questions to revisit">
                      <h3 className="text-sm font-semibold">Questions to revisit{insightsBatch ? " · " + insightsBatch.name : " · Entire course"}</h3>
                      {insightsError ? <p role="alert">Question insights are unavailable.</p>
                        : !questionInsights ? <p role="status">Loading question insights…</p>
                        : questionInsights.status === 'capacity' ? <p>This course exceeds the reporting limit.</p>
                        : questionInsights.status === 'insufficient' ? <p>Each assessment version needs at least {questionInsights.minimumLearners} learners with recorded answers in the last {questionInsights.windowDays} days.</p>
                        : questionInsights.questions.length === 0 ? <p>No questions fell below {questionInsights.accuracyThreshold}% accuracy.</p>
                        : <ul className="space-y-2">
                            {questionInsights.questions.map((item, index) => (
                              <li key={item.quizId + ':' + item.questionId + ':' + index} className="rounded-md border bg-card p-3">
                                <p>{item.question}</p>
                                <p className="text-sm text-muted-foreground">{item.quizTitle} · {item.correct} of {item.learners} correct ({item.accuracy.toFixed(0)}%)</p>
                              </li>
                            ))}
                          </ul>}
                    </section>
                    <p style={{ fontSize: '12px', fontWeight: 600, color: 'hsl(var(--muted-foreground))', textTransform: 'uppercase', letterSpacing: '0.05em', margin: '0 0 12px' }}>Enrolled Students</p>
                    {loadingStudents ? (
                      <div style={{ display: 'flex', justifyContent: 'center', padding: '20px' }}>
                        <Loader2 size={20} color="#4f35e8" style={{ animation: 'spin 1s linear infinite' }} />
                      </div>
                    ) : studentError ? (
                      <p role="alert">Student progress is unavailable.</p>
                    ) : students.length === 0 ? (
                      <p style={{ fontSize: '13px', color: 'hsl(var(--muted-foreground))', textAlign: 'center', margin: 0, padding: '12px 0' }}>No students enrolled yet</p>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {/* Student table header */}
                        <div className="ui-student-metrics ui-metrics-heading" style={{ display: 'grid', gap: '12px', padding: '4px 0' }}>
                          {['Student', 'Enrolled', 'Progress', 'Quiz Avg'].map(h => (
                            <span key={h} style={{ fontSize: '10px', fontWeight: 600, color: 'hsl(var(--muted-foreground))', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</span>
                          ))}
                        </div>
                        {students.map(s => (
                          <div key={s.userId} className="ui-student-metrics" style={{ display: 'grid', gap: '12px', background: 'hsl(var(--card))', borderRadius: '10px', padding: '10px 14px', alignItems: 'center', border: '1px solid hsl(var(--border))' }}>
                            <div style={{ minWidth: 0 }}>
                              <p style={{ fontSize: '13px', fontWeight: 600, margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.fullName}</p>
                              <p style={{ fontSize: '11px', color: 'hsl(var(--muted-foreground))', margin: '2px 0 0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.email}</p>
                            </div>
                            <span style={{ fontSize: '12px', color: 'hsl(var(--muted-foreground))' }}>
                              <span className="ui-metric-label">Enrolled</span>{new Date(s.enrollmentDate).toLocaleDateString()}
                            </span>
                            <div>
                      <span className="ui-metric-label">Progress</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <div style={{ flex: 1, background: 'hsl(var(--muted))', borderRadius: '999px', height: '5px', overflow: 'hidden' }}>
                                <div style={{ height: '100%', background: s.progressPercentage >= 100 ? '#10b981' : '#4f35e8', borderRadius: '999px', width: `${s.progressPercentage}%` }} />
                              </div>
                              <span style={{ fontSize: '11px', fontWeight: 600, color: s.progressPercentage >= 100 ? '#10b981' : 'hsl(var(--foreground))', minWidth: '28px' }}>{s.progressPercentage.toFixed(0)}%</span>
                            </div>
                    </div>
                            <span style={{ fontSize: '12px', fontWeight: 600, color: s.avgQuizScore != null ? (s.avgQuizScore >= 80 ? '#10b981' : s.avgQuizScore >= 60 ? '#f59e0b' : '#ef4444') : 'hsl(var(--muted-foreground))' }}>
                              <span className="ui-metric-label">Quiz average</span>{s.avgQuizScore != null ? `${s.avgQuizScore.toFixed(0)}%` : '—'}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}