import { createFileRoute, Link } from "@tanstack/react-router";
import { Code2, CheckCircle2, Timer } from "lucide-react";
import { PageHeader } from "@/components/lms-ui";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { codingProblems, courses, type CodingDifficulty } from "@/data/mock";
import { Reveal } from "@/components/reveal";

export const Route = createFileRoute("/student/coding")({
  head: () => ({
    meta: [
      { title: "Coding Practice — Student Portal" },
      { name: "description", content: "Curated coding problems to sharpen your problem-solving." },
      { property: "og:title", content: "Coding Practice" },
      { property: "og:description", content: "Solve problems and level up." },
    ],
  }),
  component: CodingPage,
});

const diffTone: Record<CodingDifficulty, string> = {
  Easy: "text-success",
  Medium: "text-warning-foreground",
  Hard: "text-destructive",
};

function CodingPage() {
  const solved = codingProblems.filter((p) => p.status === "solved").length;
  return (
    <div>
      <PageHeader
        title="Coding Practice"
        description={`${solved} of ${codingProblems.length} problems solved. Keep going!`}
      />
      <Card>
        <CardContent className="p-0">
          <ul className="divide-y">
            {codingProblems.map((p, i) => (
              <li key={p.id} className="group flex items-center justify-between gap-4 p-4 transition-colors duration-300 hover:bg-accent/40">
                <Reveal delay={i * 40} y={6} className="flex min-w-0 flex-1 items-center gap-3">
                  <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary/10 text-primary transition-transform duration-300 group-hover:scale-110">
                    {p.status === "solved" ? <CheckCircle2 className="h-4 w-4" /> : <Code2 className="h-4 w-4" />}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium group-hover:text-primary">{p.title}</div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      <Badge variant="outline" className="text-[10px]">Day {p.day}</Badge>
                      <span className={diffTone[p.difficulty]}>{p.difficulty}</span>
                      <span className="inline-flex items-center gap-1"><Timer className="h-3 w-3" /> {p.timeLimit}m</span>
                      <span>· {p.acceptance}% acceptance</span>
                    </div>
                  </div>
                </Reveal>
                <div className="flex items-center gap-2">
                  <Badge variant={p.status === "solved" ? "default" : p.status === "attempted" ? "outline" : "secondary"} className="capitalize">
                    {p.status}
                  </Badge>
                  <Button size="sm" variant="outline" asChild>
                    <Link to="/student/learn/$courseId" params={{ courseId: courses[0].id }}>
                      {p.status === "solved" ? "Review" : "Solve"}
                    </Link>
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
