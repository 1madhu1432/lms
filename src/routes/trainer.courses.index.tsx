import { createFileRoute, Link } from "@tanstack/react-router";
import { Plus, ArrowRight, Users, Star } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/lms-ui";
import { courses } from "@/data/mock";

export const Route = createFileRoute("/trainer/courses/")({
  head: () => ({
    meta: [
      { title: "Course Management — Trainer" },
      { name: "description", content: "Manage your courses, uploads, live classes, assignments and quizzes." },
      { property: "og:title", content: "Course Management" },
      { property: "og:description", content: "Manage courses." },
    ],
  }),
  component: Manage,
});

function Manage() {
  return (
    <div>
      <PageHeader
        title="My Courses"
        description="Pick a course to manage syllabus, uploads, live classes, assignments, quizzes and coding practice."
        actions={<Button><Plus className="mr-1 h-4 w-4" /> New Course</Button>}
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {courses.map((c) => (
          <Link
            key={c.id}
            to="/trainer/courses/$courseId"
            params={{ courseId: c.id }}
            className="group"
          >
            <Card className="h-full overflow-hidden transition hover:border-primary/50 hover:shadow-md">
              <img src={c.image} alt="" className="aspect-video w-full object-cover" />
              <CardContent className="space-y-2 p-4">
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">{c.category}</Badge>
                  <Badge variant="outline">{c.duration}</Badge>
                </div>
                <div className="text-sm font-medium leading-tight">{c.title}</div>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><Users className="h-3 w-3" />{c.students}</span>
                  <span className="flex items-center gap-1"><Star className="h-3 w-3" />{c.rating}</span>
                </div>
                <div className="mt-1 inline-flex w-full items-center justify-center rounded-md border bg-background px-3 py-1.5 text-xs font-medium transition group-hover:border-primary group-hover:text-primary">
                  Manage course <ArrowRight className="ml-1 h-4 w-4 transition group-hover:translate-x-0.5" />
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
