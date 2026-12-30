import { useEffect, useState, type FormEvent } from 'react';
import { isAxiosError } from 'axios';
import { api } from '@/services/api';
import type { StudentProgressItem } from '@/types';

interface Batch {
  id: number;
  name: string;
  memberCount: number;
  completedCount: number;
  averageProgress: number | null;
  averageQuizScore: number | null;
  memberUserIds: number[];
}

function percent(value: number | null) {
  return value === null ? '—' : value.toFixed(1) + '%';
}

export default function CourseBatches({ courseId, students, onSelection }: { courseId: number; students: StudentProgressItem[]; onSelection: (batch?: { id: number; name: string }) => void }) {
  const path = '/instructor/courses/' + courseId + '/batches';
  const [batches, setBatches] = useState<Batch[]>();
  const [selected, setSelected] = useState<number>();
  const [studentId, setStudentId] = useState('');
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [reload, setReload] = useState(0);
  const batch = batches?.find(item => item.id === selected);
  const availableStudents = students.filter(student => !batch?.memberUserIds.includes(student.userId));

  useEffect(() => {
    const controller = new AbortController();
    api.get<Batch[]>(path, { signal: controller.signal })
      .then(response => { if (!controller.signal.aborted) setBatches(response.data); })
      .catch(() => { if (!controller.signal.aborted) setError('Could not load course batches.'); })
      .finally(() => { if (!controller.signal.aborted) setBusy(false); });
    return () => controller.abort();
  }, [path, reload]);

  async function update(action: () => Promise<unknown>, after?: () => void) {
    setBusy(true);
    setError('');
    try {
      await action();
      after?.();
      if (batch) onSelection({ id: batch.id, name: batch.name });
      setReload(value => value + 1);
    } catch (error) {
      setError(isAxiosError(error) ? error.response?.data?.message || 'The batch could not be saved.' : 'The batch could not be saved.');
      setBusy(false);
    }
  }

  function create(event: FormEvent) {
    event.preventDefault();
    const trimmed = name.trim();
    if (trimmed) void update(() => api.post(path, { name: trimmed }), () => setName(''));
  }

  return (
    <section aria-label="Course batches" className="mb-5 space-y-3 rounded-md border bg-card p-3">
      <h3 className="font-semibold">Course batches</h3>
      <form onSubmit={create} className="flex flex-wrap items-end gap-2">
        <label className="text-sm">
          Batch name
          <input className="mt-1 block rounded border bg-background p-2" value={name}
            onChange={event => setName(event.target.value)} maxLength={80} required />
        </label>
        <button className="rounded border px-3 py-2 text-sm" disabled={busy || !batches || !name.trim()}>Create batch</button>
      </form>
      {error && <div role="alert" className="text-sm text-destructive">{error}{' '}
        <button type="button" className="underline" onClick={() => { setError(''); setReload(value => value + 1); }}>Refresh</button>
      </div>}
      {!batches && !error && <p role="status">Loading batches…</p>}
      {batches?.length === 0 && <p className="text-sm text-muted-foreground">No batches yet.</p>}
      {!!batches?.length && (
        <>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">Compare batches by completion, progress, and latest quiz scores</caption>
              <thead><tr>
                {['Batch', 'Learners', 'Completed', 'Avg. progress', 'Avg. quiz score'].map(label => (
                  <th key={label} scope="col" className="border-b px-2 py-2">{label}</th>
                ))}
              </tr></thead>
              <tbody>{batches.map(item => (
                <tr key={item.id} className="border-b">
                  <td className="px-2 py-2">
                    <button type="button" className="text-primary underline"
                      aria-expanded={selected === item.id} aria-controls="batch-members"
                      onClick={() => { const next = selected === item.id ? undefined : item; setSelected(next?.id); onSelection(next); setStudentId(''); }}>
                      {item.name}
                    </button>
                  </td>
                  <td className="px-2">{item.memberCount}</td>
                  <td className="px-2">{item.completedCount}{item.memberCount > 0 ? ' (' + percent(100 * item.completedCount / item.memberCount) + ')' : ''}</td>
                  <td className="px-2">{percent(item.averageProgress)}</td>
                  <td className="px-2">{percent(item.averageQuizScore)}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
          {batch && (
            <div id="batch-members" className="space-y-2">
              <h4 className="text-sm font-semibold">{batch.name} members</h4>
              {batch.memberUserIds.length === 0 && <p className="text-sm">No learners assigned.</p>}
              <ul className="space-y-1">{batch.memberUserIds.map(id => (
                <li key={id} className="flex flex-wrap gap-2 text-sm">
                  <span>{students.find(student => student.userId === id)?.fullName ?? 'Learner ' + id}</span>
                  <button type="button" disabled={busy} className="text-destructive underline"
                    onClick={() => void update(() => api.delete(path + '/' + batch.id + '/members/' + id))}>Remove</button>
                </li>
              ))}</ul>
              <div className="flex flex-wrap gap-2">
                <select aria-label="Learner to add" className="rounded border bg-background p-2 text-sm"
                  value={studentId} onChange={event => setStudentId(event.target.value)}>
                  <option value="">Choose an enrolled learner</option>
                  {availableStudents.map(student => <option key={student.userId} value={student.userId}>{student.fullName} · {student.email}</option>)}
                </select>
                <button type="button" className="rounded border px-3 py-2 text-sm" disabled={busy || !studentId}
                  onClick={() => void update(() => api.put(path + '/' + batch.id + '/members/' + studentId), () => setStudentId(''))}>Add learner</button>
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}
