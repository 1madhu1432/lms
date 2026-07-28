import { createFileRoute, Link } from "@tanstack/react-router";
import { Calendar, Clock, Video } from "lucide-react";
import { PageHeader } from "@/components/lms-ui";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { liveClasses, courses } from "@/data/mock";
import { Reveal } from "@/components/reveal";

export const Route = createFileRoute("/student/live")({
  head: () => ({
    meta: [
      { title: "Live Classes — Student Portal" },
      { name: "description", content: "Upcoming live classes across your enrolled courses." },
      { property: "og:title", content: "Live Classes" },
      { property: "og:description", content: "Join your scheduled live sessions." },
    ],
  }),
  component: LivePage,
});

function LivePage() {
  return (
    <div>
      <PageHeader title="Live Classes" description="All upcoming live sessions across your courses." />
      <div className="grid gap-3 md:grid-cols-2">
        {liveClasses.map((l, i) => {
          const course = courses.find((c) => c.title === l.course) ?? courses[0];
          return (
            <Reveal key={l.id} delay={i * 60} y={12}>
              <Card className="transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:border-primary/40 h-full">
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary/10 text-primary">
                        <Video className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium">{l.topic}</div>
                        <div className="truncate text-xs text-muted-foreground">{l.course} · {l.trainer}</div>
                      </div>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1"><Calendar className="h-3 w-3" /> {l.date}</span>
                      <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" /> {l.time}</span>
                      <Badge variant="outline" className="text-[10px]">Day {l.day}</Badge>
                      <Badge variant="secondary" className="text-[10px]">{l.platform}</Badge>
                    </div>
                  </div>
                  <Button size="sm" asChild>
                    <Link to="/student/learn/$courseId" params={{ courseId: course.id }}>Join</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
            </Reveal>
          );
        })}
      </div>
    </div>
  );
}
