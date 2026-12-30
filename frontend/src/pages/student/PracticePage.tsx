import { useEffect, useState, type FormEvent } from "react";
import { api } from "@/services/api";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

type Problem = { id: string; title: string; topic: string; description: string; example: { input: string; output: string } };
type Catalog = { executionAvailable: boolean; languages: string[]; problems: Problem[] };
type Submission = { id: string; problemId: string; language: string; status: string; passedCount: number; caseCount: number };

const starters: Record<string, string> = {
  python: "# Read your input, then print your answer.\n",
  javascript: 'const input = require("fs").readFileSync(0, "utf8").trim();\n',
};

export default function PracticePage() {
  const [catalog, setCatalog] = useState<Catalog>();
  const [problemId, setProblem] = useState("");
  const [language, setLanguage] = useState("python");
  const [source, setSource] = useState(starters.python);
  const [history, setHistory] = useState<Submission[]>([]);
  const [pending, setPending] = useState<string>();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      api.get<Catalog>("/practice", { signal: controller.signal }),
      api.get<Submission[]>("/practice/submissions", { signal: controller.signal }),
    ]).then(([problems, submissions]) => {
      setCatalog(problems.data);
      setProblem(problems.data.problems[0]?.id ?? "");
      setHistory(submissions.data);
    }).catch(() => { if (!controller.signal.aborted) setError("Could not load coding practice."); });
    return () => controller.abort();
  }, []);

  async function refresh(id: string) {
    setError("");
    try {
      const { data } = await api.get<Submission>(`/practice/submissions/${id}`);
      setHistory(previous => previous.map(row => row.id === id ? data : row));
      if (data.status !== "Queued" && data.status !== "Queuing") setPending(previous => previous === id ? undefined : previous);
    } catch {
      setPending(undefined);
      setError("Could not refresh this verdict. Try again.");
    }
  }

  useEffect(() => {
    if (!pending) return;
    const timer = window.setInterval(() => { void refresh(pending); }, 4000);
    return () => window.clearInterval(timer);
  }, [pending]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (submitting || pending) return;
    setSubmitting(true);
    setError("");
    try {
      const { data } = await api.post<Submission>("/practice/submissions", { problemId, language, sourceCode: source });
      setHistory(previous => [data, ...previous].slice(0, 30));
      if (data.status === "Queued") setPending(data.id);
    } catch {
      setError("Could not submit your code. Check whether the judge is available and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const problem = catalog?.problems.find(item => item.id === problemId);
  return (
    <section className="mx-auto max-w-4xl space-y-5">
      <h1 className="text-3xl font-bold">Coding Practice</h1>
      {error && <p role="alert">{error}</p>}
      {catalog && <form className="space-y-4 rounded-xl border bg-card p-5" onSubmit={submit}>
        <label className="block">Problem
          <select className="ml-2 max-w-full rounded border bg-background p-2" value={problemId}
            onChange={event => setProblem(event.target.value)}>
            {catalog.problems.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
          </select>
        </label>
        {problem && <div className="space-y-2">
          <p>{problem.description}</p>
          <p>Example input <code>{problem.example.input}</code> · Output <code>{problem.example.output}</code></p>
        </div>}
        <label className="block">Language
          <select className="ml-2 rounded border bg-background p-2" value={language}
            onChange={event => { setLanguage(event.target.value); setSource(starters[event.target.value] ?? ""); }}>
            {catalog.languages.map(item => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
        <Textarea aria-label="Source code" className="font-mono" rows={12} spellCheck={false} maxLength={12000}
          value={source} onChange={event => setSource(event.target.value)} />
        {!catalog.executionAvailable && <p>The execution service is unavailable.</p>}
        <Button disabled={!catalog.executionAvailable || !source.trim() || submitting || !!pending} type="submit">Submit code</Button>
      </form>}
      <h2 className="text-lg font-semibold">Recent submissions</h2>
      <ul className="space-y-2">
        {history.map(row => <li key={row.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3">
          <span>{catalog?.problems.find(item => item.id === row.problemId)?.title ?? row.problemId} · {row.language}</span>
          <span>{row.status} · {row.passedCount}/{row.caseCount}</span>
          {(row.status === "Queued" || row.status === "Queuing") &&
            <Button variant="outline" onClick={() => void refresh(row.id)}>Refresh verdict</Button>}
        </li>)}
      </ul>
    </section>
  );
}
