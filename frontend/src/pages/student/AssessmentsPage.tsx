import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '@/services/api';
import { isAxiosError } from 'axios';

interface Assessment {
  id: number;
  title: string;
  description?: string;
  timeLimitMinutes?: number;
  attemptLimit?: number;
}

interface Session {
  id: string;
  expiresAt?: string;
  questions: {
    id: number;
    text: string;
    type: string;
    points: number;
    options: { id: number; text: string }[];
  }[];
}

interface Result {
  id: number;
  score: number;
  isPassed: boolean;
  attemptDate: string;
}

function message(error: unknown) {
  return isAxiosError(error) ? error.response?.data?.message || 'The assessment request failed.' : 'The assessment request failed.';
}

export default function AssessmentsPage() {
  const { id } = useParams();
  return <Assessments key={id} courseId={id} />;
}

function Assessments({ courseId }: { courseId?: string }) {
  const [insights, setInsights] = useState<{ submittedAssessments: number; review: { quizId: number; title: string; score: number }[] }>();
  const [quizzes, setQuizzes] = useState<Assessment[]>([]);
  const [selected, setSelected] = useState<Assessment>();
  const [session, setSession] = useState<Session>();
  const [answers, setAnswers] = useState<Record<number, string | number>>({});
  const [history, setHistory] = useState<Result[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [seconds, setSeconds] = useState<number>();

  useEffect(() => {
    const controller = new AbortController();
    api.get('/courses/' + courseId + '/quiz-insights', { signal: controller.signal })
      .then(response => setInsights(response.data))
      .catch(() => { if (!controller.signal.aborted) setInsights(undefined); });
    return () => controller.abort();
  }, [courseId, history]);

  useEffect(() => {
    const controller = new AbortController();
    api.get<Assessment[]>('/courses/' + courseId + '/quizzes', { signal: controller.signal })
      .then(response => setQuizzes(response.data))
      .catch(error => { if (!controller.signal.aborted) setError(message(error)); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [courseId]);

  useEffect(() => {
    if (!selected) return;
    const controller = new AbortController();
    api.get<Result[]>('/quizzes/' + selected.id + '/attempts', { signal: controller.signal })
      .then(response => setHistory(response.data))
      .catch(error => { if (!controller.signal.aborted) setError(message(error)); });
    return () => controller.abort();
  }, [selected]);

  useEffect(() => {
    if (!session?.expiresAt) {
      setSeconds(undefined);
      return;
    }
    const expires = Date.parse(session.expiresAt);
    const update = () => setSeconds(Math.max(0, Math.ceil((expires - Date.now()) / 1000)));
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [session]);

  async function start() {
    if (!selected) return;
    setBusy(true);
    setError('');
    try {
      const response = await api.post<Session>('/quizzes/' + selected.id + '/start');
      setAnswers({});
      setSession(response.data);
    } catch (error) {
      setError(message(error));
    } finally {
      setBusy(false);
    }
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!selected || !session) return;
    setBusy(true);
    setError('');
    try {
      const response = await api.post<Result>('/quizzes/' + selected.id + '/submit', {
        sessionId: session.id,
        answers: Object.entries(answers).map(([questionId, value]) => ({
          questionId: Number(questionId),
          ...(typeof value === 'string' ? { text: value } : { optionId: value }),
        })),
      });
      setHistory(previous => [response.data, ...previous.filter(item => item.id !== response.data.id)]);
      setSession(undefined);
    } catch (error) {
      setError(message(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto max-w-3xl space-y-6">
      <Link className="text-primary underline" to={'/student/courses/' + courseId}>Back to course</Link>
      <h1 className="text-2xl font-semibold">Assessments</h1>
      {loading && <p role="status">Loading assessments…</p>}
      {error && <p role="alert" className="text-destructive">{error}</p>}
      {!loading && !error && quizzes.length === 0 && <p>No published assessments yet.</p>}
      {insights && insights.review.length > 0 && (
        <section className="space-y-2 rounded-xl border bg-card p-4" aria-label="Assessment review">
          <h2 className="font-semibold">What to review</h2>
          {insights.review.map(item => (
            <p key={item.quizId}>Review the material for {item.title}. Your latest attempt scored {item.score.toFixed(1)}% and was below the pass mark.</p>
          ))}
        </section>
      )}
      <div className="flex flex-wrap gap-2">
        {quizzes.map(quiz => (
          <button type="button" key={quiz.id} disabled={busy || !!session} aria-pressed={selected?.id === quiz.id}
            className="rounded-md border px-3 py-2 aria-pressed:border-primary"
            onClick={() => { setSelected(quiz); setHistory([]); setError(''); }}>
            {quiz.title}
          </button>
        ))}
      </div>
      {selected && (
        <section className="space-y-4 rounded-xl border bg-card p-5">
          <h2 className="text-xl font-semibold">{selected.title}</h2>
          {selected.description && <p>{selected.description}</p>}
          {!session && (
            <>
              {selected.timeLimitMinutes != null && <p>Time limit: {selected.timeLimitMinutes} minutes</p>}
              {selected.attemptLimit != null && <p>Attempt limit: {selected.attemptLimit}</p>}
              <button type="button" disabled={busy} onClick={() => void start()} className="rounded-md bg-primary px-4 py-2 text-primary-foreground">
                {busy ? 'Starting…' : 'Start or resume assessment'}
              </button>
            </>
          )}
          {session && (
            <form onSubmit={submit} className="space-y-5">
              {seconds != null && <p>Time remaining: {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}</p>}
              {session.questions.map(question => (
                <fieldset key={question.id} disabled={busy || seconds === 0} className="space-y-2">
                  <legend className="font-medium">{question.text} ({question.points} pts)</legend>
                  {question.type === 'Identification' ? (
                    <input aria-label={question.text} maxLength={1000} value={answers[question.id] ?? ''}
                      onChange={event => setAnswers(previous => ({ ...previous, [question.id]: event.target.value }))}
                      className="w-full rounded-md border bg-background p-2" />
                  ) : question.options.map(option => (
                    <label key={option.id} className="flex gap-2">
                      <input type="radio" name={'question-' + question.id} checked={answers[question.id] === option.id}
                        onChange={() => setAnswers(previous => ({ ...previous, [question.id]: option.id }))} />
                      {option.text}
                    </label>
                  ))}
                </fieldset>
              ))}
              {seconds === 0 ? (
                <button type="button" className="text-primary underline" onClick={() => setSession(undefined)}>Back to assessment</button>
              ) : (
                <button type="submit" disabled={busy} className="rounded-md bg-primary px-4 py-2 text-primary-foreground">
                  {busy ? 'Submitting…' : 'Submit answers'}
                </button>
              )}
            </form>
          )}
          {history.length > 0 && (
            <div aria-live="polite">
              <h3 className="font-semibold">Attempt history</h3>
              <ul className="space-y-1">
                {history.map(attempt => <li key={attempt.id}>{new Date(attempt.attemptDate).toLocaleString()} · {attempt.score.toFixed(1)}% · {attempt.isPassed ? 'Passed' : 'Below pass mark'}</li>)}
              </ul>
            </div>
          )}
        </section>
      )}
    </main>
  );
}
