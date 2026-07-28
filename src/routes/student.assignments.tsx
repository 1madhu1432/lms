import { createFileRoute, Link } from "@tanstack/react-router";
import { ClipboardList } from "lucide-react";
import { PageHeader } from "@/components/lms-ui";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { assignments, courses } from "@/data/mock";
import { Reveal } from "@/components/reveal";

export const Route = createFileRoute("/student/assignments")({
  head: () => ({
    meta: [
      { title: "Assignments — Student Portal" },
      { name: "description", content: "All pending, submitted, and completed assignments in one place." },
      { property: "og:title", content: "Assignments" },
      { property: "og:description", content: "Track and submit your coursework." },
    ],
  }),
  component: AssignmentsPage,
});

const statusTone: Record<string, "secondary" | "outline" | "default"> = {
  pending: "outline",
  submitted: "secondary",
  completed: "default",
};

function AssignmentsPage() {
  return (
    <div>
      <PageHeader title="Assignments" description="Everything you owe and everything you've delivered." />
      <div className="grid gap-3">
        {assignments.map((a, i) => (
          <Reveal key={a.id} delay={i * 50} y={10}>
            <Card className="transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:border-primary/40">
            <CardContent className="flex items-start justify-between gap-4 p-4">
              <div className="flex min-w-0 items-start gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                  <ClipboardList className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium">{a.title}</div>
                  <div className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{a.description}</div>
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <Badge variant="outline" className="text-[10px]">Day {a.day}</Badge>
                    <span>Due {a.due}</span>
                    <span>· {a.marks} marks</span>
                    {"score" in a && <span className="text-success">· Score {a.score}</span>}
                  </div>
                </div>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-2">
                <Badge variant={statusTone[a.status]} className="capitalize">{a.status}</Badge>
                <Button size="sm" variant="outline" asChild>
                  <Link to="/student/learn/$courseId" params={{ courseId: courses[0].id }}>Open</Link>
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
