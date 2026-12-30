import CourseFlashcards from './CourseFlashcards';
import { useEffect, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { isAxiosError } from 'axios';
import { api } from '@/services/api';

interface Preferences {
  minutesPerDay: number;
  targetDate: string;
  weekdaysOnly: boolean;
}

interface RevisionItem {
  quizId: number;
  title: string;
  score: number;
  dueOn: string;
  attemptId: number;
  reviewCount: number;
}

interface Study {
  today: string;
  preferences: Preferences | null;
  unscheduledMinutes: number;
  revision: RevisionItem[];
  days: { date: string; blocks: { kind: 'lesson' | 'revision'; id: number; title: string; minutes: number }[] }[];
}

function MissedPrompts({ endpoint }: { endpoint: string }) {
  const [explanations, setExplanations] = useState<Record<number, string>>({});
  const [loadingExplanation, setLoadingExplanation] = useState<number>();
  const [prompts, setPrompts] = useState<{ id: number; text: string }[]>();
  const [error, setError] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    api.get(endpoint, { signal: controller.signal })
      .then(response => { if (!controller.signal.aborted) setPrompts(response.data); })
      .catch(() => { if (!controller.signal.aborted) setError(true); });
    return () => controller.abort();
  }, [endpoint]);

  if (error) return <p role="alert" className="text-sm">The missed questions could not be loaded.</p>;
  if (!prompts) return <p role="status" className="text-sm">Loading missed questions…</p>;
  if (prompts.length === 0) return <p className="text-sm">No missed questions were recorded for this assessment.</p>;
  return <ol className="list-decimal space-y-1 pl-5 text-sm">
    {prompts.map(prompt => <li key={prompt.id} className="space-y-1">
      <p>{prompt.text}</p>
      <button className="text-primary underline" disabled={loadingExplanation !== undefined} onClick={async () => {
        setLoadingExplanation(prompt.id);
        try {
          const { data } = await api.post<{ reply: string }>(endpoint + '/' + prompt.id + '/explain');
          setExplanations(previous => ({ ...previous, [prompt.id]: data.reply }));
        } catch {
          setExplanations(previous => ({ ...previous, [prompt.id]: 'The explanation is temporarily unavailable.' }));
        } finally {
          setLoadingExplanation(undefined);
        }
      }}>{loadingExplanation === prompt.id ? "Loading…" : "Ask AI for a hint"}</button>
      {explanations[prompt.id] && <p aria-live="polite" className="whitespace-pre-wrap break-words">{explanations[prompt.id]}</p>}
    </li>)}
  </ol>;
}

export default function CourseStudyPage() {
  const { id } = useParams();
  return <CourseStudy key={id} courseId={id!} />;
}

function CourseStudy({ courseId }: { courseId: string }) {
  const endpoint = '/courses/' + courseId + '/study';
  const coursePath = '/student/courses/' + courseId;
  const [openReview, setOpenReview] = useState<number>();
  const [data, setData] = useState<Study>();
  const [form, setForm] = useState<Preferences>({ minutesPerDay: 30, targetDate: '', weekdaysOnly: false });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    api.get<Study>(endpoint, { signal: controller.signal }).then(response => {
      if (controller.signal.aborted) return;
      setData(response.data);
      const saved = response.data.preferences;
      if (saved) setForm({ ...saved, targetDate: saved.targetDate < response.data.today ? '' : saved.targetDate });
    }).catch(() => { if (!controller.signal.aborted) setError('Could not load the study workspace.'); });
    return () => controller.abort();
  }, [endpoint]);

  async function update(action: () => Promise<unknown>) {
    setBusy(true);
    setError('');
    try {
      await action();
      setData((await api.get<Study>(endpoint)).data);
    } catch (error) {
      setError(isAxiosError(error) ? error.response?.data?.message || 'Could not save changes.' : 'Could not save changes.');
      if (isAxiosError(error) && error.response?.status === 409) {
        try { setData((await api.get<Study>(endpoint)).data); } catch { /* Keep the conflict message. */ }
      }
    } finally {
      setBusy(false);
    }
  }

  function save(event: FormEvent) {
    event.preventDefault();
    void update(() => api.put(endpoint + '/preferences', form));
  }

  function review(item: RevisionItem, recalled: boolean) {
    void update(() => api.post(endpoint + '/revision/' + item.quizId + '/review', {
      recalled, attemptId: item.attemptId, reviewCount: item.reviewCount,
    }));
  }

  return (
    <main className="mx-auto max-w-4xl space-y-6">
      <Link to={coursePath} className="text-primary underline">Back to course</Link>
      <h1 className="text-2xl font-semibold">Planner and Revision</h1>
      <Link to="/student/calendar" className="text-primary underline">Open study calendar</Link>
      {error && <p role="alert" className="text-destructive">{error}</p>}
      {!data && !error && <p role="status">Loading study workspace…</p>}
      {data && <>
        <section className="space-y-4 rounded-xl border bg-card p-5" aria-labelledby="study-plan">
          <h2 id="study-plan" className="text-lg font-semibold">Study plan</h2>
          <form onSubmit={save} className="flex flex-wrap items-end gap-3">
            <label className="text-sm">Minutes per study day
              <input type="number" required min={15} max={240} value={form.minutesPerDay}
                onChange={event => setForm({ ...form, minutesPerDay: event.target.valueAsNumber })}
                className="mt-1 block rounded border bg-background p-2" />
            </label>
            <label className="text-sm">Target date
              <input type="date" required min={data.today} value={form.targetDate}
                onChange={event => setForm({ ...form, targetDate: event.target.value })}
                className="mt-1 block rounded border bg-background p-2" />
            </label>
            <label className="flex items-center gap-2 py-2 text-sm">
              <input type="checkbox" checked={form.weekdaysOnly}
                onChange={event => setForm({ ...form, weekdaysOnly: event.target.checked })} /> Weekdays only
            </label>
            <button disabled={busy} className="rounded bg-primary px-4 py-2 text-sm text-primary-foreground">Save study plan</button>
          </form>
          {data.preferences && (
            <div aria-live="polite" className="space-y-2">
              {data.preferences.targetDate < data.today && <p>Choose a new target date to resume planning.</p>}
              {data.unscheduledMinutes > 0 && <p>{data.unscheduledMinutes} minutes do not fit before your current target date.</p>}
              {data.days.length === 0 && data.unscheduledMinutes === 0 && <p>No study blocks are needed before your target date.</p>}
              <ul className="space-y-2">
                {data.days.map(day => (
                  <li key={day.date} className="rounded border p-3">
                    <h3 className="font-medium"><time dateTime={day.date}>{day.date}</time></h3>
                    <ul className="text-sm">
                      {day.blocks.map(block => (
                        <li key={block.kind + ':' + block.id}>
                          {block.minutes} min · {block.kind === 'revision' ? 'Review ' : 'Study '}{block.title}
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
        <section className="space-y-3 rounded-xl border bg-card p-5" aria-labelledby="revision">
          <h2 id="revision" className="text-lg font-semibold">Revision queue</h2>
          <Link to={coursePath + '/assessments'} className="text-sm text-primary underline">Open assessments</Link>
          {data.revision.length === 0 && <p className="text-sm">No assessment reviews are scheduled.</p>}
          <ul aria-live="polite" className="space-y-2">
            {data.revision.map(item => (
              <li key={item.quizId} className="space-y-2 rounded border p-3">
                <h3 className="font-medium">{item.title}</h3>
                <p className="text-sm text-muted-foreground">Latest score {item.score.toFixed(1)}% · Due {item.dueOn}</p>
                <button className="text-sm text-primary underline" aria-expanded={openReview === item.quizId}
                  onClick={() => setOpenReview(openReview === item.quizId ? undefined : item.quizId)}>
                  {openReview === item.quizId ? 'Hide missed questions' : 'Show missed questions'}
                </button>
                {openReview === item.quizId && <MissedPrompts key={item.quizId}
                  endpoint={endpoint + '/revision/' + item.quizId + '/prompts'} />}
                {item.dueOn <= data.today && (
                  <div className="flex flex-wrap gap-2">
                    <button disabled={busy} onClick={() => review(item, true)} className="rounded border px-3 py-2 text-sm">I recalled it</button>
                    <button disabled={busy} onClick={() => review(item, false)} className="rounded border px-3 py-2 text-sm">I need more practice</button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </section>
      <CourseFlashcards courseId={courseId} today={data.today} />
      </>}
    </main>
  );
}
