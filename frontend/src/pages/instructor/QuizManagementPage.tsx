import { useEffect, useState } from 'react';
import { courseService } from '@/services/courseService';
import { quizService } from '@/services/quizService';
import type {
  CourseResponse, InstructorQuizResponse, InstructorQuestionResponse,
  CreateQuizRequest, CreateQuestionRequest,
} from '@/types';
import {
  Plus, FileQuestion, Trash2, Pencil, Clock, CheckCircle, BarChart2,
  Loader2, X, Save, Eye, EyeOff, ChevronDown, ChevronRight,
} from 'lucide-react';

const card: React.CSSProperties = {
  background: 'hsl(var(--card))',
  borderRadius: '16px',
  border: '1px solid hsl(var(--border))',
  padding: '20px',
};

const inputStyle: React.CSSProperties = {
  width: '100%', padding: '9px 13px', borderRadius: '10px',
  border: '1px solid hsl(var(--border))', background: 'hsl(var(--background))',
  color: 'hsl(var(--foreground))', fontSize: '14px',
  fontFamily: "'DM Sans', sans-serif", outline: 'none', boxSizing: 'border-box',
};

type QuizFormData = {
  title: string; topic: string; description: string; passingScore: string;
  timeLimitMinutes: string; attemptLimit: string;
};

type QuestionFormData = {
  questionText: string;
  questionType: 'MultipleChoice' | 'TrueFalse' | 'Identification';
  points: string;
  answers: { answerText: string; isCorrect: boolean }[];
};

const defaultQuizForm: QuizFormData = {
  title: '', topic: '', description: '', passingScore: '70', timeLimitMinutes: '30', attemptLimit: '',
};

const defaultAnswers = {
  MultipleChoice: [
    { answerText: '', isCorrect: true },
    { answerText: '', isCorrect: false },
    { answerText: '', isCorrect: false },
    { answerText: '', isCorrect: false },
  ],
  TrueFalse: [
    { answerText: 'True', isCorrect: true },
    { answerText: 'False', isCorrect: false },
  ],
  Identification: [],
};

export default function QuizManagementPage() {
  const [courses, setCourses] = useState<CourseResponse[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<number | null>(null);
  const [quizzes, setQuizzes] = useState<InstructorQuizResponse[]>([]);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [loadingQuizzes, setLoadingQuizzes] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  // Quiz Modal
  const [quizModal, setQuizModal] = useState<'create' | 'edit' | null>(null);
  const [editingQuiz, setEditingQuiz] = useState<InstructorQuizResponse | null>(null);
  const [quizForm, setQuizForm] = useState<QuizFormData>(defaultQuizForm);
  const [quizSaving, setQuizSaving] = useState(false);
  const [quizError, setQuizError] = useState('');

  // Question Modal
  const [questionModal, setQuestionModal] = useState<{ quizId: number; editing?: InstructorQuestionResponse } | null>(null);
  const [qForm, setQForm] = useState<QuestionFormData>({
    questionText: '', questionType: 'MultipleChoice', points: '1',
    answers: defaultAnswers.MultipleChoice,
  });
  const [qSaving, setQSaving] = useState(false);
  const [qError, setQError] = useState('');

  // Expanded quizzes
  const [expanded, setExpanded] = useState<Set<number>>(new Set());

  // Delete targets
  const [deleteQuizId, setDeleteQuizId] = useState<number | null>(null);
  const [deleteQId, setDeleteQId] = useState<{ quizId: number; questionId: number } | null>(null);
  const [deleting, setDeleting] = useState(false);

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    courseService.getMyCourses()
      .then(res => {
        setCourses(res.items);
        if (res.items.length > 0) setSelectedCourseId(res.items[0].id);
      })
      .catch(() => setCourses([]))
      .finally(() => setLoadingCourses(false));
  }, []);

  useEffect(() => {
    if (!selectedCourseId) return;
    setLoadingQuizzes(true);
    quizService.getQuizzes(selectedCourseId)
      .then(data => setQuizzes(data))
      .catch(() => setQuizzes([]))
      .finally(() => setLoadingQuizzes(false));
  }, [selectedCourseId]);

  // ─── Quiz CRUD ─────────────────────────────────────────────────────────────
  const openCreateQuiz = () => {
    setEditingQuiz(null);
    setQuizForm(defaultQuizForm);
    setQuizError('');
    setQuizModal('create');
  };

  const openEditQuiz = (quiz: InstructorQuizResponse) => {
    setEditingQuiz(quiz);
    setQuizForm({
      title: quiz.title, topic: quiz.topic ?? '', description: quiz.description ?? '',
      passingScore: String(quiz.passingScore),
      timeLimitMinutes: String(quiz.timeLimitMinutes ?? ''),
      attemptLimit: String(quiz.attemptLimit ?? ''),
    });
    setQuizError('');
    setQuizModal('edit');
  };

  const handleSaveQuiz = async () => {
    if (!selectedCourseId) return;
    if (!quizForm.title.trim()) { setQuizError('Quiz title is required'); return; }
    const passingScore = Number(quizForm.passingScore);
    if (isNaN(passingScore) || passingScore < 0 || passingScore > 100) {
      setQuizError('Passing score must be 0–100');
      return;
    }
    setQuizSaving(true);
    setQuizError('');
    try {
      if (quizModal === 'create') {
        const payload: CreateQuizRequest = {
          courseId: selectedCourseId,
          title: quizForm.title.trim(),
          topic: quizForm.topic.trim() || null,
          description: quizForm.description.trim() || undefined,
          passingScore,
          timeLimitMinutes: quizForm.timeLimitMinutes ? Number(quizForm.timeLimitMinutes) : undefined,
          attemptLimit: quizForm.attemptLimit ? Number(quizForm.attemptLimit) : undefined,
        };
        const created = await quizService.createQuiz(payload);
        setQuizzes(prev => [...prev, created]);
        showToast('Quiz created!');
      } else if (editingQuiz) {
        const updated = await quizService.updateQuiz(editingQuiz.id, {
          title: quizForm.title.trim(),
          topic: quizForm.topic.trim() || null,
          description: quizForm.description.trim() || undefined,
          passingScore,
          timeLimitMinutes: quizForm.timeLimitMinutes ? Number(quizForm.timeLimitMinutes) : undefined,
          attemptLimit: quizForm.attemptLimit ? Number(quizForm.attemptLimit) : undefined,
        });
        setQuizzes(prev => prev.map(q => q.id === updated.id ? updated : q));
        showToast('Quiz updated!');
      }
      setQuizModal(null);
    } catch (e: any) {
      setQuizError(e?.response?.data?.message ?? 'Failed to save quiz.');
    } finally {
      setQuizSaving(false);
    }
  };

  const handleDeleteQuiz = async () => {
    if (!deleteQuizId) return;
    setDeleting(true);
    try {
      await quizService.deleteQuiz(deleteQuizId);
      setQuizzes(prev => prev.filter(q => q.id !== deleteQuizId));
      showToast('Quiz deleted.');
    } catch {
      showToast('Failed to delete quiz.', 'error');
    } finally {
      setDeleting(false);
      setDeleteQuizId(null);
    }
  };

  const handleTogglePublish = async (quiz: InstructorQuizResponse) => {
    try {
      if (quiz.isPublished) await quizService.unpublishQuiz(quiz.id);
      else await quizService.publishQuiz(quiz.id);
      setQuizzes(prev => prev.map(q => q.id === quiz.id ? { ...q, isPublished: !q.isPublished } : q));
      showToast(quiz.isPublished ? 'Quiz unpublished.' : 'Quiz published!');
    } catch {
      showToast('Failed to update publish status.', 'error');
    }
  };

  // ─── Question CRUD ─────────────────────────────────────────────────────────
  const openAddQuestion = (quizId: number) => {
    setQuestionModal({ quizId });
    setQForm({ questionText: '', questionType: 'MultipleChoice', points: '1', answers: [...defaultAnswers.MultipleChoice.map(a => ({ ...a }))] });
    setQError('');
  };

  const openEditQuestion = (quizId: number, q: InstructorQuestionResponse) => {
    setQuestionModal({ quizId, editing: q });
    setQForm({
      questionText: q.questionText,
      questionType: q.questionType,
      points: String(q.points),
      answers: q.answers.map(a => ({ answerText: a.answerText, isCorrect: a.isCorrect })),
    });
    setQError('');
  };

  const handleTypeChange = (type: QuestionFormData['questionType']) => {
    setQForm(f => ({
      ...f, questionType: type,
      answers: [...defaultAnswers[type].map(a => ({ ...a }))],
    }));
  };

  const handleSaveQuestion = async () => {
    if (!questionModal) return;
    if (!qForm.questionText.trim()) { setQError('Question text is required'); return; }
    if (qForm.questionType !== 'Identification' && qForm.answers.filter(a => a.isCorrect).length === 0) {
      setQError('At least one correct answer is required');
      return;
    }
    setQSaving(true);
    setQError('');
    try {
      const payload: CreateQuestionRequest = {
        questionText: qForm.questionText.trim(),
        questionType: qForm.questionType,
        orderIndex: 0,
        points: Number(qForm.points) || 1,
        answers: qForm.answers.filter(a => a.answerText.trim() || qForm.questionType === 'TrueFalse'),
      };
      if (questionModal.editing) {
        const updated = await quizService.updateQuestion(questionModal.quizId, questionModal.editing.id, payload);
        setQuizzes(prev => prev.map(q => q.id === questionModal.quizId
          ? { ...q, questions: q.questions.map(qq => qq.id === updated.id ? updated : qq) }
          : q));
        showToast('Question updated!');
      } else {
        const created = await quizService.addQuestion(questionModal.quizId, payload);
        setQuizzes(prev => prev.map(q => q.id === questionModal.quizId
          ? { ...q, questions: [...q.questions, created] }
          : q));
        showToast('Question added!');
      }
      setQuestionModal(null);
    } catch (e: any) {
      setQError(e?.response?.data?.message ?? 'Failed to save question.');
    } finally {
      setQSaving(false);
    }
  };

  const handleDeleteQuestion = async () => {
    if (!deleteQId) return;
    setDeleting(true);
    try {
      await quizService.deleteQuestion(deleteQId.quizId, deleteQId.questionId);
      setQuizzes(prev => prev.map(q => q.id === deleteQId.quizId
        ? { ...q, questions: q.questions.filter(qq => qq.id !== deleteQId.questionId) }
        : q));
      showToast('Question deleted.');
    } catch {
      showToast('Failed to delete question.', 'error');
    } finally {
      setDeleting(false);
      setDeleteQId(null);
    }
  };

  const toggleExpand = (id: number) =>
    setExpanded(prev => { const s = new Set(prev); s.has(id) ? s.delete(id) : s.add(id); return s; });

  if (loadingCourses) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
      <Loader2 size={32} color="#4f35e8" style={{ animation: 'spin 1s linear infinite' }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  const totalAttempts = quizzes.reduce((s, q) => s + q.totalAttempts, 0);
  const avgScore = quizzes.length > 0
    ? Math.round(quizzes.filter(q => q.avgScore).reduce((s, q) => s + (q.avgScore ?? 0), 0) / quizzes.filter(q => q.avgScore).length || 0)
    : 0;

  return (
    <div style={{ fontFamily: "'DM Sans', sans-serif", color: 'hsl(var(--foreground))' }}>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } } @keyframes slideIn { from { opacity:0; transform: translateY(-8px); } to { opacity:1; transform: translateY(0); } }`}</style>

      {/* Toast */}
      {toast && (
        <div style={{ position: 'fixed', top: '24px', right: '24px', zIndex: 300, padding: '12px 20px', borderRadius: '12px', background: toast.type === 'success' ? '#10b981' : '#ef4444', color: '#fff', fontSize: '13px', fontWeight: 600, boxShadow: '0 8px 24px rgba(0,0,0,0.2)', animation: 'slideIn 0.2s ease' }}>
          {toast.msg}
        </div>
      )}

      {/* Confirm Delete Quiz */}
      {deleteQuizId && (
        <div className="ui-modal-overlay" style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: 'hsl(var(--card))', borderRadius: '20px', border: '1px solid hsl(var(--border))', padding: '32px', width: '100%', maxWidth: '400px' }}>
            <h3 style={{ fontFamily: "'Syne', sans-serif", fontSize: '18px', fontWeight: 700, margin: '0 0 10px' }}>Delete Quiz?</h3>
            <p style={{ fontSize: '14px', color: 'hsl(var(--muted-foreground))', margin: '0 0 24px' }}>All questions and student attempts will be deleted permanently.</p>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={() => setDeleteQuizId(null)} disabled={deleting} style={{ flex: 1, padding: '11px', borderRadius: '10px', border: '1px solid hsl(var(--border))', background: 'transparent', color: 'hsl(var(--foreground))', fontSize: '13px', fontWeight: 500, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}>Cancel</button>
              <button onClick={handleDeleteQuiz} disabled={deleting} style={{ flex: 1, padding: '11px', borderRadius: '10px', border: 'none', background: '#ef4444', color: '#fff', fontSize: '13px', fontWeight: 600, cursor: deleting ? 'not-allowed' : 'pointer', fontFamily: "'DM Sans', sans-serif", display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                {deleting ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> : null} Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Delete Question */}
      {deleteQId && (
        <div className="ui-modal-overlay" style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: 'hsl(var(--card))', borderRadius: '20px', border: '1px solid hsl(var(--border))', padding: '32px', width: '100%', maxWidth: '400px' }}>
            <h3 style={{ fontFamily: "'Syne', sans-serif", fontSize: '18px', fontWeight: 700, margin: '0 0 10px' }}>Delete Question?</h3>
            <p style={{ fontSize: '14px', color: 'hsl(var(--muted-foreground))', margin: '0 0 24px' }}>This cannot be undone.</p>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={() => setDeleteQId(null)} disabled={deleting} style={{ flex: 1, padding: '11px', borderRadius: '10px', border: '1px solid hsl(var(--border))', background: 'transparent', color: 'hsl(var(--foreground))', fontSize: '13px', fontWeight: 500, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}>Cancel</button>
              <button onClick={handleDeleteQuestion} disabled={deleting} style={{ flex: 1, padding: '11px', borderRadius: '10px', border: 'none', background: '#ef4444', color: '#fff', fontSize: '13px', fontWeight: 600, cursor: deleting ? 'not-allowed' : 'pointer', fontFamily: "'DM Sans', sans-serif", display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                {deleting ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> : null} Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quiz Modal */}
      {quizModal && (
        <div className="ui-modal-overlay" style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 150, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}
          onClick={e => { if (e.target === e.currentTarget) setQuizModal(null); }}>
          <div style={{ background: 'hsl(var(--card))', borderRadius: '20px', border: '1px solid hsl(var(--border))', padding: '32px', width: '100%', maxWidth: '500px', boxShadow: '0 24px 60px rgba(0,0,0,0.3)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: '20px', fontWeight: 700, margin: 0 }}>
                {quizModal === 'create' ? 'Create Quiz' : 'Edit Quiz'}
              </h2>
              <button onClick={() => setQuizModal(null)} style={{ width: '32px', height: '32px', borderRadius: '8px', border: '1px solid hsl(var(--border))', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <X size={15} />
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {[
                { label: 'Quiz Title *', key: 'title', placeholder: 'e.g. React Fundamentals Quiz' },
                { label: 'Mastery topic', key: 'topic', placeholder: 'e.g. React Hooks' },
                { label: 'Description', key: 'description', placeholder: 'Brief description...' },
              ].map(({ label, key, placeholder }) => (
                <div key={key}>
                  <label style={{ fontSize: '12px', fontWeight: 600, color: 'hsl(var(--foreground))', display: 'block', marginBottom: '6px' }}>{label}</label>
                  <input value={quizForm[key as keyof QuizFormData]}
                    onChange={e => setQuizForm(f => ({ ...f, [key]: e.target.value }))}
                    placeholder={placeholder} style={inputStyle} />
                </div>
              ))}
              <div className="ui-grid-three" style={{ display: 'grid', gap: '12px' }}>
                {[
                  { label: 'Passing Score (%)', key: 'passingScore', placeholder: '70' },
                  { label: 'Time Limit (min)', key: 'timeLimitMinutes', placeholder: 'Optional' },
                  { label: 'Max Attempts', key: 'attemptLimit', placeholder: 'Unlimited' },
                ].map(({ label, key, placeholder }) => (
                  <div key={key}>
                    <label style={{ fontSize: '11px', fontWeight: 600, color: 'hsl(var(--muted-foreground))', display: 'block', marginBottom: '6px' }}>{label}</label>
                    <input value={quizForm[key as keyof QuizFormData]} type="number"
                      onChange={e => setQuizForm(f => ({ ...f, [key]: e.target.value }))}
                      placeholder={placeholder} style={{ ...inputStyle, fontSize: '13px' }} />
                  </div>
                ))}
              </div>
            </div>
            {quizError && <div style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '10px', padding: '10px 14px', fontSize: '13px', color: '#ef4444', marginTop: '16px' }}>{quizError}</div>}
            <div style={{ display: 'flex', gap: '10px', marginTop: '24px' }}>
              <button onClick={() => setQuizModal(null)} style={{ flex: 1, padding: '11px', borderRadius: '10px', border: '1px solid hsl(var(--border))', background: 'transparent', color: 'hsl(var(--foreground))', fontSize: '13px', fontWeight: 500, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}>Cancel</button>
              <button onClick={handleSaveQuiz} disabled={quizSaving}
                style={{ flex: 1, padding: '11px', borderRadius: '10px', border: 'none', background: '#4f35e8', color: '#fff', fontSize: '13px', fontWeight: 600, cursor: quizSaving ? 'not-allowed' : 'pointer', fontFamily: "'DM Sans', sans-serif", display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', boxShadow: '0 4px 14px rgba(79,53,232,0.30)' }}>
                {quizSaving ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> : <Save size={14} />}
                {quizModal === 'create' ? 'Create Quiz' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Question Modal */}
      {questionModal && (
        <div className="ui-modal-overlay" style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 150, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}
          onClick={e => { if (e.target === e.currentTarget) setQuestionModal(null); }}>
          <div style={{ background: 'hsl(var(--card))', borderRadius: '20px', border: '1px solid hsl(var(--border))', padding: '32px', width: '100%', maxWidth: '560px', boxShadow: '0 24px 60px rgba(0,0,0,0.3)', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: '20px', fontWeight: 700, margin: 0 }}>
                {questionModal.editing ? 'Edit Question' : 'Add Question'}
              </h2>
              <button onClick={() => setQuestionModal(null)} style={{ width: '32px', height: '32px', borderRadius: '8px', border: '1px solid hsl(var(--border))', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <X size={15} />
              </button>
            </div>

            {/* Question Type */}
            <div style={{ marginBottom: '16px' }}>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'hsl(var(--foreground))', display: 'block', marginBottom: '8px' }}>Question Type</label>
              <div style={{ display: 'flex', gap: '8px' }}>
                {(['MultipleChoice', 'TrueFalse', 'Identification'] as const).map(type => (
                  <button key={type} onClick={() => handleTypeChange(type)}
                    style={{ flex: 1, padding: '8px 12px', borderRadius: '10px', border: `2px solid ${qForm.questionType === type ? '#4f35e8' : 'hsl(var(--border))'}`, background: qForm.questionType === type ? 'rgba(79,53,232,0.08)' : 'transparent', color: qForm.questionType === type ? '#4f35e8' : 'hsl(var(--foreground))', fontSize: '12px', fontWeight: 600, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}>
                    {type === 'MultipleChoice' ? 'Multiple Choice' : type === 'TrueFalse' ? 'True / False' : 'Identification'}
                  </button>
                ))}
              </div>
            </div>

            {/* Question Text */}
            <div style={{ marginBottom: '16px' }}>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'hsl(var(--foreground))', display: 'block', marginBottom: '6px' }}>Question *</label>
              <textarea value={qForm.questionText} onChange={e => setQForm(f => ({ ...f, questionText: e.target.value }))}
                placeholder="Type your question here..." rows={3}
                style={{ ...inputStyle, resize: 'vertical', lineHeight: 1.6 }} />
            </div>

            {/* Points */}
            <div style={{ marginBottom: '16px' }}>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'hsl(var(--foreground))', display: 'block', marginBottom: '6px' }}>Points</label>
              <input value={qForm.points} type="number" min="1" onChange={e => setQForm(f => ({ ...f, points: e.target.value }))}
                style={{ ...inputStyle, width: '100px' }} />
            </div>

            {/* Answers */}
            {qForm.questionType === 'Identification' ? (
              <div style={{ background: 'rgba(79,53,232,0.06)', borderRadius: '10px', padding: '14px', fontSize: '13px', color: 'hsl(var(--muted-foreground))' }}>
                Students will type their answer. Grading is handled manually or by exact-match comparison.
              </div>
            ) : (
              <div>
                <label style={{ fontSize: '12px', fontWeight: 600, color: 'hsl(var(--foreground))', display: 'block', marginBottom: '8px' }}>
                  Answers {qForm.questionType === 'MultipleChoice' && '(check correct)'}
                </label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {qForm.answers.map((ans, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <input type="checkbox" checked={ans.isCorrect}
                        disabled={qForm.questionType === 'TrueFalse'}
                        onChange={e => {
                          const updated = qForm.answers.map((a, j) => ({
                            ...a,
                            isCorrect: qForm.questionType === 'MultipleChoice'
                              ? (j === i ? e.target.checked : a.isCorrect)
                              : j === i,
                          }));
                          setQForm(f => ({ ...f, answers: updated }));
                        }}
                        style={{ width: '16px', height: '16px', accentColor: '#4f35e8', cursor: qForm.questionType === 'TrueFalse' ? 'default' : 'pointer' }} />
                      <input
                        value={ans.answerText}
                        disabled={qForm.questionType === 'TrueFalse'}
                        onChange={e => {
                          const updated = qForm.answers.map((a, j) => j === i ? { ...a, answerText: e.target.value } : a);
                          setQForm(f => ({ ...f, answers: updated }));
                        }}
                        placeholder={`Option ${i + 1}`}
                        style={{ ...inputStyle, flex: 1, opacity: qForm.questionType === 'TrueFalse' ? 0.7 : 1 }} />
                      {qForm.questionType === 'MultipleChoice' && qForm.answers.length > 2 && (
                        <button onClick={() => setQForm(f => ({ ...f, answers: f.answers.filter((_, j) => j !== i) }))}
                          style={{ width: '28px', height: '28px', borderRadius: '7px', border: '1px solid rgba(239,68,68,0.3)', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          <X size={12} color="#ef4444" />
                        </button>
                      )}
                    </div>
                  ))}
                  {qForm.questionType === 'MultipleChoice' && qForm.answers.length < 6 && (
                    <button onClick={() => setQForm(f => ({ ...f, answers: [...f.answers, { answerText: '', isCorrect: false }] }))}
                      style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', borderRadius: '10px', border: '1px dashed hsl(var(--border))', background: 'transparent', color: 'hsl(var(--muted-foreground))', fontSize: '13px', cursor: 'pointer', fontFamily: "'DM Sans', sans-serif", marginTop: '4px' }}>
                      <Plus size={13} /> Add Option
                    </button>
                  )}
                </div>
              </div>
            )}

            {qError && <div style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '10px', padding: '10px 14px', fontSize: '13px', color: '#ef4444', marginTop: '16px' }}>{qError}</div>}
            <div style={{ display: 'flex', gap: '10px', marginTop: '24px' }}>
              <button onClick={() => setQuestionModal(null)} style={{ flex: 1, padding: '11px', borderRadius: '10px', border: '1px solid hsl(var(--border))', background: 'transparent', color: 'hsl(var(--foreground))', fontSize: '13px', fontWeight: 500, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}>Cancel</button>
              <button onClick={handleSaveQuestion} disabled={qSaving}
                style={{ flex: 1, padding: '11px', borderRadius: '10px', border: 'none', background: '#4f35e8', color: '#fff', fontSize: '13px', fontWeight: 600, cursor: qSaving ? 'not-allowed' : 'pointer', fontFamily: "'DM Sans', sans-serif", display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', boxShadow: '0 4px 14px rgba(79,53,232,0.30)' }}>
                {qSaving ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> : <Save size={14} />}
                {questionModal.editing ? 'Save Changes' : 'Add Question'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Page Header */}
      <div className="ui-page-header" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '28px' }}>
        <div>
          <h1 style={{ fontFamily: "'Syne', sans-serif", fontSize: '28px', fontWeight: 700, margin: 0 }}>Quiz Management</h1>
          <p style={{ color: 'hsl(var(--muted-foreground))', fontSize: '14px', margin: '6px 0 0' }}>
            {quizzes.length} quiz{quizzes.length !== 1 ? 'zes' : ''} • Create and manage assessments
          </p>
        </div>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <select value={selectedCourseId ?? ''} onChange={e => setSelectedCourseId(Number(e.target.value))}
            style={{ padding: '9px 13px', borderRadius: '10px', border: '1px solid hsl(var(--border))', background: 'hsl(var(--card))', color: 'hsl(var(--foreground))', fontSize: '13px', fontFamily: "'DM Sans', sans-serif", outline: 'none' }}>
            {courses.map(c => <option key={c.id} value={c.id}>{c.courseTitle}</option>)}
          </select>
          <button onClick={openCreateQuiz} disabled={!selectedCourseId}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '10px 18px', borderRadius: '10px', background: '#4f35e8', color: '#fff', fontWeight: 600, fontSize: '13px', border: 'none', cursor: selectedCourseId ? 'pointer' : 'not-allowed', opacity: selectedCourseId ? 1 : 0.5, fontFamily: "'DM Sans', sans-serif", boxShadow: '0 4px 14px rgba(79,53,232,0.30)' }}>
            <Plus size={15} /> Create Quiz
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="ui-grid-three" style={{ display: 'grid', gap: '16px', marginBottom: '24px' }}>
        {[
          { label: 'Total Quizzes', value: quizzes.length, icon: FileQuestion, color: '#4f35e8' },
          { label: 'Total Attempts', value: totalAttempts.toLocaleString(), icon: CheckCircle, color: '#10b981' },
          { label: 'Avg. Score', value: avgScore ? `${avgScore}%` : '—', icon: BarChart2, color: '#f59e0b' },
        ].map(s => {
          const Icon = s.icon;
          return (
            <div key={s.label} style={card}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                <p style={{ fontSize: '13px', color: 'hsl(var(--muted-foreground))', fontWeight: 500, margin: 0 }}>{s.label}</p>
                <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: `${s.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Icon size={16} color={s.color} />
                </div>
              </div>
              <p style={{ fontFamily: "'Syne', sans-serif", fontSize: '26px', fontWeight: 700, margin: 0 }}>{s.value}</p>
            </div>
          );
        })}
      </div>

      {/* Quiz List */}
      {loadingQuizzes ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}>
          <Loader2 size={28} color="#4f35e8" style={{ animation: 'spin 1s linear infinite' }} />
        </div>
      ) : quizzes.length === 0 ? (
        <div style={{ ...card, padding: '60px 24px', textAlign: 'center' }}>
          <FileQuestion size={36} color="rgba(79,53,232,0.2)" style={{ margin: '0 auto 12px' }} />
          <p style={{ fontWeight: 600, fontSize: '15px', margin: '0 0 6px' }}>No quizzes yet</p>
          <p style={{ fontSize: '13px', color: 'hsl(var(--muted-foreground))', margin: 0 }}>Create your first quiz for this course</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {quizzes.map(quiz => (
            <div key={quiz.id} style={{ ...card, padding: 0, overflow: 'hidden' }}>
              {/* Quiz Row */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '18px 20px' }}>
                <button onClick={() => toggleExpand(quiz.id)}
                  style={{ width: '32px', height: '32px', borderRadius: '8px', border: '1px solid hsl(var(--border))', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  {expanded.has(quiz.id) ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                </button>
                <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(79,53,232,0.10)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <FileQuestion size={18} color="#4f35e8" />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: '15px', fontWeight: 600, margin: 0 }}>{quiz.title}</p>
                  <div style={{ display: 'flex', gap: '14px', marginTop: '4px' }}>
                    <span style={{ fontSize: '12px', color: 'hsl(var(--muted-foreground))' }}>{quiz.questions.length} questions</span>
                    <span style={{ fontSize: '12px', color: 'hsl(var(--muted-foreground))', display: 'flex', alignItems: 'center', gap: '3px' }}>
                      <Clock size={11} /> {quiz.timeLimitMinutes ? `${quiz.timeLimitMinutes}m` : 'No limit'}
                    </span>
                    <span style={{ fontSize: '12px', color: 'hsl(var(--muted-foreground))' }}>Pass: {quiz.passingScore}%</span>
                    {quiz.totalAttempts > 0 && <span style={{ fontSize: '12px', color: 'hsl(var(--muted-foreground))' }}>{quiz.totalAttempts} attempts</span>}
                  </div>
                </div>
                <span style={{ padding: '3px 12px', borderRadius: '999px', fontSize: '11px', fontWeight: 700, background: quiz.isPublished ? 'rgba(16,185,129,0.12)' : 'rgba(107,114,128,0.12)', color: quiz.isPublished ? '#10b981' : '#6b7280', flexShrink: 0 }}>
                  {quiz.isPublished ? 'Published' : 'Draft'}
                </span>
                <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
                  <button onClick={() => handleTogglePublish(quiz)}
                    style={{ padding: '7px 12px', borderRadius: '8px', border: '1px solid hsl(var(--border))', background: 'transparent', color: 'hsl(var(--foreground))', fontSize: '12px', fontWeight: 500, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px', fontFamily: "'DM Sans', sans-serif" }}>
                    {quiz.isPublished ? <EyeOff size={12} /> : <Eye size={12} />}
                    {quiz.isPublished ? 'Unpublish' : 'Publish'}
                  </button>
                  <button onClick={() => openEditQuiz(quiz)}
                    style={{ width: '32px', height: '32px', borderRadius: '8px', border: '1px solid hsl(var(--border))', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Pencil size={13} color="hsl(var(--muted-foreground))" />
                  </button>
                  <button onClick={() => setDeleteQuizId(quiz.id)}
                    style={{ width: '32px', height: '32px', borderRadius: '8px', border: '1px solid rgba(239,68,68,0.3)', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Trash2 size={13} color="#ef4444" />
                  </button>
                </div>
              </div>

              {/* Expanded: Questions */}
              {expanded.has(quiz.id) && (
                <div style={{ borderTop: '1px solid hsl(var(--border))', background: 'hsl(var(--muted))', padding: '16px 20px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <p style={{ fontSize: '13px', fontWeight: 600, margin: 0 }}>Questions ({quiz.questions.length})</p>
                    <button onClick={() => openAddQuestion(quiz.id)}
                      style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 14px', borderRadius: '8px', border: 'none', background: '#4f35e8', color: '#fff', fontSize: '12px', fontWeight: 600, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}>
                      <Plus size={12} /> Add Question
                    </button>
                  </div>
                  {quiz.questions.length === 0 ? (
                    <p style={{ fontSize: '13px', color: 'hsl(var(--muted-foreground))', textAlign: 'center', padding: '20px 0', margin: 0 }}>No questions yet. Click "Add Question" to start.</p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {quiz.questions.map((q, qi) => (
                        <div key={q.id} style={{ background: 'hsl(var(--card))', borderRadius: '12px', border: '1px solid hsl(var(--border))', padding: '12px 16px', display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                          <span style={{ fontSize: '12px', fontWeight: 700, color: '#4f35e8', minWidth: '20px' }}>{qi + 1}.</span>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <p style={{ fontSize: '13px', fontWeight: 600, margin: '0 0 4px' }}>{q.questionText}</p>
                            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                              <span style={{ padding: '2px 8px', borderRadius: '999px', fontSize: '10px', fontWeight: 600, background: 'rgba(79,53,232,0.10)', color: '#4f35e8' }}>{q.questionType}</span>
                              <span style={{ padding: '2px 8px', borderRadius: '999px', fontSize: '10px', fontWeight: 600, background: 'rgba(245,158,11,0.10)', color: '#f59e0b' }}>{q.points} pt{q.points !== 1 ? 's' : ''}</span>
                            </div>
                          </div>
                          <div style={{ display: 'flex', gap: '4px', flexShrink: 0 }}>
                            <button onClick={() => openEditQuestion(quiz.id, q)}
                              style={{ width: '26px', height: '26px', borderRadius: '7px', border: '1px solid hsl(var(--border))', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                              <Pencil size={11} color="hsl(var(--muted-foreground))" />
                            </button>
                            <button onClick={() => setDeleteQId({ quizId: quiz.id, questionId: q.id })}
                              style={{ width: '26px', height: '26px', borderRadius: '7px', border: '1px solid rgba(239,68,68,0.3)', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                              <Trash2 size={11} color="#ef4444" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
