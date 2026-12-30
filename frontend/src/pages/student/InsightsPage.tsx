import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "@/services/api";

type Topic = {
  key: string;
  courseId: number;
  course: string;
  topic: string;
  mastery: number;
  assessmentCount: number;
  nextAction: "review" | "continue";
  assessment: string;
  nextLesson: string | null;
};

export default function InsightsPage() {
  const [topics, setTopics] = useState<Topic[]>();
  const [error, setError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    api.get<Topic[]>("/learning-insights", { signal: controller.signal })
      .then(({ data }) => setTopics(data))
      .catch(() => { if (!controller.signal.aborted) setError(true); });
    return () => controller.abort();
  }, []);

  return (
    <section className="mx-auto max-w-4xl space-y-5">
      <header>
        <h1 className="text-3xl font-bold">Learning Insights</h1>
        <p className="mt-2 text-muted-foreground">Topic scores average your latest results from each assessment.</p>
      </header>
      {error && <p role="alert">Could not load your learning insights.</p>}
      {!error && !topics && <p role="status">Loading insights…</p>}
      {topics?.length === 0 && <p>Complete an assessment to see your first topic score.</p>}
      {topics?.map(topic => (
        <article key={topic.courseId + ":" + topic.key} className="space-y-2 rounded-xl border bg-card p-5">
          <h2 className="text-lg font-semibold">{topic.topic}</h2>
          <p>{topic.course} · {topic.mastery}% across {topic.assessmentCount} {topic.assessmentCount === 1 ? "assessment" : "assessments"}</p>
          <Link className="text-primary underline" to={`/student/courses/${topic.courseId}${topic.nextAction === "review" ? "/study" : topic.nextLesson ? "" : "/assessments"}`}>
            {topic.nextAction === "review" ? `Review ${topic.assessment}` : topic.nextLesson ? `Next lesson: ${topic.nextLesson}` : "Continue practising"}
          </Link>
        </article>
      ))}
    </section>
  );
}
