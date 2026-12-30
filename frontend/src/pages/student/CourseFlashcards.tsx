import { useCallback, useEffect, useState, type FormEvent } from "react";
import { api } from "@/services/api";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

type Card = { id: string; front: string; back: string; dueOn: string; reviews: number };

export default function CourseFlashcards({ courseId, today }: { courseId: string; today: string }) {
  const endpoint = `/courses/${courseId}/flashcards`;
  const [cards, setCards] = useState<Card[]>([]);
  const [front, setFront] = useState("");
  const [back, setBack] = useState("");
  const [revealed, setRevealed] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const refresh = useCallback(async () => {
    const response = await api.get<Card[]>(endpoint);
    setCards(response.data);
  }, [endpoint]);

  useEffect(() => { void refresh().catch(() => setError("Could not load flashcards.")); }, [refresh]);

  async function update(action: () => Promise<unknown>) {
    setBusy(true);
    setError("");
    try {
      await action();
      await refresh();
      setRevealed(undefined);
    } catch {
      setError("Could not save the change. Refresh the page and try again.");
    } finally {
      setBusy(false);
    }
  }

  function create(event: FormEvent) {
    event.preventDefault();
    void update(async () => {
      await api.post(endpoint, { front, back });
      setFront("");
      setBack("");
    });
  }

  return <section className="space-y-4 rounded-xl border bg-card p-5">
    <h2 className="text-lg font-semibold">Course flashcards</h2>
    <p className="text-sm text-muted-foreground">{cards.filter(card => card.dueOn <= today).length} cards due today</p>
    {error && <p role="alert">{error}</p>}
    <form className="space-y-2" onSubmit={create}>
      <Textarea aria-label="Prompt" placeholder="Flashcard prompt" value={front} onChange={event => setFront(event.target.value)} required maxLength={400} />
      <Textarea aria-label="Answer" placeholder="Your answer" value={back} onChange={event => setBack(event.target.value)} required maxLength={1600} />
      <Button disabled={busy || !front.trim() || !back.trim()}>Add flashcard</Button>
    </form>
    <ul className="space-y-2">
      {cards.map(card => <li key={card.id} className="space-y-2 rounded border p-3">
        <p className="whitespace-pre-wrap break-words font-medium">{card.front}</p>
        <p className="text-sm">Due {card.dueOn}</p>
        {revealed === card.id && <div className="whitespace-pre-wrap break-words text-sm">{card.back}</div>}
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" aria-expanded={revealed === card.id} onClick={() => setRevealed(revealed === card.id ? undefined : card.id)}>
            {revealed === card.id ? "Hide answer" : "Reveal answer"}
          </Button>
          {revealed === card.id && card.dueOn <= today && [true, false].map(recalled =>
            <Button key={String(recalled)} disabled={busy} size="sm" onClick={() => void update(() =>
              api.post(`${endpoint}/${card.id}/review`, { recalled, reviews: card.reviews }))}>
              {recalled ? "I recalled it" : "I need more practice"}
            </Button>)}
          <Button size="sm" variant="outline" disabled={busy} onClick={() => {
            if (window.confirm("Delete this flashcard?")) void update(() => api.delete(`${endpoint}/${card.id}`));
          }}>Delete</Button>
        </div>
      </li>)}
    </ul>
  </section>;
}
