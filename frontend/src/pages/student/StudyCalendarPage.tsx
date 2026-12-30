import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "@/services/api";
import { Button } from "@/components/ui/button";

type Block = { kind: string; id: number; title: string; minutes: number };
type Calendar = {
  today: string;
  hasNext: boolean;
  courses: { courseId: number; courseTitle: string; reviewsDue: number; cardsDue: number; unscheduledMinutes: number;
    days: { date: string; blocks: Block[] }[] }[];
};

export default function StudyCalendarPage() {
  const [page, setPage] = useState(1);
  const [calendar, setCalendar] = useState<Calendar>();
  const [error, setError] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    setCalendar(undefined);
    setError(false);
    api.get<Calendar>("/study/calendar", { params: { page }, signal: controller.signal })
      .then(({ data }) => setCalendar(data))
      .catch(() => { if (!controller.signal.aborted) setError(true); });
    return () => controller.abort();
  }, [page]);

  const days = new Map<string, (Block & { courseId: number; courseTitle: string })[]>();
  for (const course of calendar?.courses ?? []) {
    for (const day of course.days) {
      const blocks = days.get(day.date) ?? [];
      days.set(day.date, [...blocks, ...day.blocks.map(block => ({ ...block, courseId: course.courseId, courseTitle: course.courseTitle }))]);
    }
  }

  return <section className="mx-auto max-w-4xl space-y-5">
    <h1 className="text-3xl font-bold">Study Calendar</h1>
    <p className="text-muted-foreground">Study blocks are grouped by date across the courses on this page. Dates use UTC.</p>
    {error && <p role="alert">Could not load the calendar.</p>}
    {!calendar && !error && <p role="status">Loading calendar…</p>}
    {calendar && <>
      {calendar.courses.length === 0 && <p>Enroll in a published course to create a study plan.</p>}
      {calendar.courses.length > 0 && <section className="space-y-3 rounded-xl border bg-card p-4">
        <h2 className="text-lg font-semibold">Study reminders</h2>
        {calendar.courses.map(course => <div key={course.courseId}>
          <Link className="text-primary underline" to={`/student/courses/${course.courseId}/study`}>{course.courseTitle}</Link>
          <p className="text-sm">{course.reviewsDue} assessment reviews and {course.cardsDue} flashcards due
            {course.unscheduledMinutes > 0 && ` · ${course.unscheduledMinutes} minutes unscheduled`}</p>
        </div>)}
      </section>}
      {days.size === 0 && calendar.courses.length > 0 && <p>Set a target date in a course planner to schedule your study blocks.</p>}
      {[...days.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([date, blocks]) => <article key={date} className="rounded-lg border p-4">
        <h2 className="font-semibold">{date} · {blocks.reduce((minutes, block) => minutes + block.minutes, 0)} min</h2>
        <ul>{blocks.map(block => <li key={[block.courseId, block.kind, block.id].join(":")} className="text-sm">
          {block.courseTitle} · {block.kind === "revision" ? "Review" : "Study"} {block.title} · {block.minutes} min
        </li>)}</ul>
      </article>)}
      {(page > 1 || calendar.hasNext) && <div className="flex gap-2">
        <Button variant="outline" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous courses</Button>
        <Button variant="outline" disabled={!calendar.hasNext} onClick={() => setPage(page + 1)}>Next courses</Button>
      </div>}
    </>}
  </section>;
}
