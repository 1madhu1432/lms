import { createFileRoute, Link } from "@tanstack/react-router";
import { HelpCircle, Timer } from "lucide-react";
import { PageHeader } from "@/components/lms-ui";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { quizzes, courses } from "@/data/mock";
import { Reveal } from "@/components/reveal";

export const Route = createFileRoute("/student/quizzes")({
  head: () => ({
    meta: [
      { title: "Quizzes — Student Portal" },
      { name: "description", content: "Attempt and review quizzes across your courses." },
      { property: "og:title", content: "Quizzes" },
      { property: "og:description", content: "Test what you've learned." },
    ],
  }),
  component: QuizzesPage,
});

function QuizzesPage() {
  return (
    <div>
      <PageHeader title="Quizzes" description="All quizzes across your enrolled courses." />
      <div className="grid gap-3 md:grid-cols-2">
        {quizzes.map((q, i) => (
          <Reveal key={q.id} delay={i * 60} y={12}>
            <Card className="transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:border-primary/40 h-full">
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-3">
                  <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary/10 text-primary">
                    <HelpCircle className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium">{q.title}</div>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      <Badge variant="outline" className="text-[10px]">Day {q.day}</Badge>
                      <span className="inline-flex items-center gap-1"><Timer className="h-3 w-3" /> {Math.round(q.duration / 60)} min</span>
                      <span>· {q.questions.length} questions</span>
                      {"score" in q && <span className="text-success">· Score {q.score}/{q.questions.length}</span>}
                    </div>
                  </div>
                </div>
                <Badge variant="secondary" className="shrink-0 capitalize">{q.status}</Badge>
              </div>
              <div className="mt-3 flex justify-end">
                <Button size="sm" variant="outline" asChild>
                  <Link to="/student/learn/$courseId" params={{ courseId: courses[0].id }}>
                    {q.status === "completed" ? "Review" : q.status === "attempted" ? "Resume" : "Start"}
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
