import { useEffect, useRef, useState, type FormEvent } from "react";
import { isAxiosError } from "axios";
import { Code2, RotateCcw, Send, Sparkles } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/services/api";

type CodingMode = "hint" | "debug" | "explain";
type Message = { role: "user" | "assistant"; content: string };
type Conversation = "tutor" | "coding";

const prompts = [
  "What should I study next?",
  "Help me plan my study week.",
  "Explain how HTTP requests work.",
];

function requestHistory(messages: Message[]) {
  const history: Message[] = [];
  let length = 0;
  for (const message of messages.slice(-8).reverse()) {
    const content = message.content.slice(0, 3000);
    if (length + content.length > 12000) break;
    history.unshift({ role: message.role, content });
    length += content.length;
  }
  return history;
}

export default function GusPage() {
  const [params, setParams] = useSearchParams();
  const mode: Conversation = params.get("mode") === "coding" ? "coding" : "tutor";
  const coding = mode === "coding";
  const [capability, setCapability] = useState<boolean>();
  const [conversations, setConversations] = useState<Record<Conversation, Message[]>>({ tutor: [], coding: [] });
  const [question, setQuestion] = useState("");
  const [code, setCode] = useState("");
  const [codingMode, setCodingMode] = useState<CodingMode>("hint");
  const [includeProgress, setIncludeProgress] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [statusError, setStatusError] = useState(false);
  const messages = conversations[mode];
  const bottom = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!coding) return;
    const controller = new AbortController();
    setStatusError(false);
    api.get<{ active: boolean }>("/plus", { signal: controller.signal })
      .then(({ data }) => setCapability(data.active))
      .catch(() => { if (!controller.signal.aborted) setStatusError(true); });
    return () => controller.abort();
  }, [coding]);

  useEffect(() => {
    if (messages.length) bottom.current?.scrollIntoView({ block: "nearest" });
  }, [messages, busy]);

  async function send(prompt: string) {
    const text = prompt.trim();
    if (!text || busy || (coding && !capability)) return;
    setError("");
    setBusy(true);
    const user: Message = { role: "user", content: text };
    setConversations((previous) => ({ ...previous, [mode]: [...messages, user] }));
    try {
      const { data } = await api.post<{ reply: string }>("/gus/chat", {
        message: text,
        conversationHistory: requestHistory(messages),
        mode: coding ? codingMode : "tutor",
        code: coding ? code.trim() || undefined : undefined,
        includeProgress: !coding && includeProgress,
      });
      setQuestion("");
      setConversations((previous) => ({ ...previous, [mode]: [...messages, user, { role: "assistant", content: data.reply }] }));
    } catch (cause) {
      setConversations((previous) => ({ ...previous, [mode]: messages }));
      if (isAxiosError<{ message?: string }>(cause)) {
        if (cause.response?.status === 403 && coding) setCapability(false);
        setError(cause.response?.status === 429
          ? "You have reached the request limit. Try again in a few minutes."
          : cause.response?.data?.message ?? "Could not get an answer. Please try again.");
      } else {
        setError("Could not get an answer. Please try again.");
      }
    } finally {
      setBusy(false);
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    void send(question);
  }

  return (
    <section className="mx-auto max-w-4xl space-y-5">
      <header className="space-y-3">
        <div className="flex items-center gap-2">
          <Sparkles className="size-6 text-primary" aria-hidden />
          <h1 className="text-3xl font-bold">Pathwise AI</h1>
        </div>
        <div className="flex flex-wrap gap-2" aria-label="Assistant mode">
          <Button variant={!coding ? "default" : "outline"} aria-pressed={!coding} disabled={busy}
            onClick={() => { setParams({}); setQuestion(""); setError(""); }}>
            Tutor
          </Button>
          <Button variant={coding ? "default" : "outline"} aria-pressed={coding} disabled={busy}
            onClick={() => { setParams({ mode: "coding" }); setQuestion(""); setError(""); }}>
            <Code2 className="mr-2 size-4" aria-hidden /> Coding Assistant
          </Button>
        </div>
      </header>
      {coding && !capability ? (
        <div className="space-y-3 rounded-xl border border-border bg-card p-5">
          {statusError ? <p role="alert">Could not check your Plus access.</p> : capability === undefined
            ? <p role="status">Checking Plus access…</p>
            : <><p>Coding Assistant is included with Pathwise Plus.</p><Button asChild><Link to="/student/plus">View Plus</Link></Button></>}
        </div>
      ) : (
        <div className="space-y-4 rounded-xl border border-border bg-card p-5">
          {messages.length > 0 && (
            <div className="flex justify-end">
              <Button type="button" size="sm" variant="outline" disabled={busy} onClick={() => {
                setConversations(previous => ({ ...previous, [mode]: [] }));
                setCode("");
                setQuestion("");
                setError("");
              }}><RotateCcw className="mr-2 size-4" aria-hidden /> New chat</Button>
            </div>
          )}
          {!coding && messages.length === 0 && (
            <div className="flex flex-wrap gap-2">
              {prompts.map(prompt => <Button key={prompt} variant="outline" disabled={busy} onClick={() => void send(prompt)}>{prompt}</Button>)}
            </div>
          )}
          <div className="max-h-96 space-y-3 overflow-auto" role="log" aria-label="Conversation">
            {messages.map((message, index) => <article key={index} className={`rounded-lg p-3 ${message.role === "user" ? "bg-primary/10" : "bg-muted"}`}>
              <p className="text-sm font-semibold">{message.role === "user" ? "You" : "Pathwise AI"}</p>
              <div className="mt-1 whitespace-pre-wrap break-words text-sm">{message.content}</div>
            </article>)}
            {busy && <p role="status" className="text-sm text-muted-foreground">Pathwise AI is responding…</p>}
            <div ref={bottom} />
          </div>
          <form className="space-y-3 border-t border-border pt-4" onSubmit={submit}>
            {coding && <>
              <label className="block space-y-1 text-sm font-medium">
                <span className="block">Help type</span>
                <select className="rounded-md border border-input bg-background p-2" value={codingMode} disabled={busy}
                  onChange={event => setCodingMode(event.target.value as CodingMode)}>
                  <option value="hint">Step-by-step hint</option>
                  <option value="debug">Debug code</option>
                  <option value="explain">Explain code</option>
                </select>
              </label>
              <label className="block space-y-1 text-sm font-medium">
                <span>Code snippet (optional)</span>
                <Textarea value={code} maxLength={12000} rows={6} className="font-mono" spellCheck={false} disabled={busy}
                  onChange={event => setCode(event.target.value)} placeholder="Paste the relevant code without secrets or credentials" />
              </label>
            </>}
            <label className="block space-y-1 text-sm font-medium">
              <span>Your question</span>
              <Textarea value={question} maxLength={3000} rows={3} required disabled={busy}
                onChange={event => setQuestion(event.target.value)} placeholder={coding ? "Describe the problem or tell us what you tried" : "Ask about a concept or your study plan"} />
            </label>
            {!coding && <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={includeProgress} disabled={busy}
                onChange={event => setIncludeProgress(event.target.checked)} />
              Include my enrolled course titles and progress
            </label>}
            <Button disabled={!question.trim() || busy} type="submit"><Send className="mr-2 size-4" aria-hidden /> Send</Button>
            <p className="text-xs text-muted-foreground">Your message and any context you include are sent to the AI provider.</p>
          </form>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        </div>
      )}
    </section>
  );
}
