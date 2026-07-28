import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Search, Clock, Users, Star, Compass } from "lucide-react";
import { PageHeader } from "@/components/lms-ui";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { courses } from "@/data/mock";
import { Reveal } from "@/components/reveal";

export const Route = createFileRoute("/student/courses")({
  head: () => ({
    meta: [
      { title: "Enrolled Courses — Student Portal" },
      { name: "description", content: "Continue learning from the courses you are enrolled in." },
      { property: "og:title", content: "Enrolled Courses" },
      { property: "og:description", content: "Your active learning tracks." },
    ],
  }),
  component: EnrolledCourses,
});

function EnrolledCourses() {
  const [q, setQ] = useState("");
  const enrolled = courses.filter((c) => c.progress > 0);
  const filtered = enrolled.filter(
    (c) =>
      c.title.toLowerCase().includes(q.toLowerCase()) ||
      c.category.toLowerCase().includes(q.toLowerCase()) ||
      c.trainer.toLowerCase().includes(q.toLowerCase()),
  );

  return (
    <div>
      <PageHeader
        title="Enrolled Courses"
        description="Pick up where you left off across your active courses."
        actions={
          <div className="flex gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search enrolled…"
                className="w-full pl-9 sm:w-72"
              />
            </div>
            <Button variant="outline" asChild>
              <Link to="/student/browse"><Compass className="mr-2 h-4 w-4" /> Browse</Link>
            </Button>
          </div>
        }
      />

      {filtered.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-16 text-center">
            <div className="text-lg font-semibold">No enrolled courses yet</div>
            <p className="text-sm text-muted-foreground">Explore the catalog and enroll to start learning.</p>
            <Button asChild><Link to="/student/browse">Browse Courses</Link></Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((c, i) => (
            <Reveal key={c.id} delay={i * 70}>
              <Card className="overflow-hidden pt-0 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl h-full">
              <div className="aspect-[16/9] w-full overflow-hidden bg-muted">
                <img src={c.image} alt={c.title} className="h-full w-full object-cover transition-transform duration-500 hover:scale-105" loading="lazy" />
              </div>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <Badge variant="secondary">{c.category}</Badge>
                  <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                    <Star className="h-3 w-3 fill-warning text-warning" /> {c.rating}
                  </span>
                </div>
                <h3 className="mt-2 line-clamp-2 text-base font-semibold">{c.title}</h3>
                <div className="mt-1 text-xs text-muted-foreground">By {c.trainer}</div>
                <div className="mt-3 flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" /> {c.duration}</span>
                  <span className="inline-flex items-center gap-1"><Users className="h-3 w-3" /> {c.students}</span>
                </div>
                <div className="mt-3">
                  <div className="mb-1 flex items-center justify-between text-xs text-muted-foreground">
                    <span>Progress</span><span>{c.progress}%</span>
                  </div>
                  <Progress value={c.progress} />
                </div>
                <div className="mt-4 flex items-center justify-end gap-2">
                  <Button size="sm" variant="outline" asChild>
                    <Link to="/student/courses/$courseId" params={{ courseId: c.id }}>Details</Link>
                  </Button>
                  <Button size="sm" asChild>
                    <Link to="/student/learn/$courseId" params={{ courseId: c.id }}>
                      {c.progress >= 100 ? "Review" : "Continue"}
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
            </Reveal>
          ))}
        </div>
      )}
    </div>
  );
}
