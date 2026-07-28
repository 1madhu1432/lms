import { createFileRoute, Link } from "@tanstack/react-router";
import { PlayCircle, CheckCircle2, Clock } from "lucide-react";
import { PageHeader } from "@/components/lms-ui";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { recordedVideos, courses } from "@/data/mock";
import { Reveal } from "@/components/reveal";

export const Route = createFileRoute("/student/videos")({
  head: () => ({
    meta: [
      { title: "Recorded Videos — Student Portal" },
      { name: "description", content: "Catch up on recorded class videos from your courses." },
      { property: "og:title", content: "Recorded Videos" },
      { property: "og:description", content: "Rewatch class recordings anytime." },
    ],
  }),
  component: VideosPage,
});

function VideosPage() {
  return (
    <div>
      <PageHeader title="Recorded Videos" description="Class recordings you can rewatch anytime." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {recordedVideos.map((v, i) => (
          <Reveal key={v.id} delay={i * 60}>
            <Link
              to="/student/learn/$courseId"
              params={{ courseId: courses[0].id }}
              className="group block overflow-hidden rounded-lg border transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:border-primary/60"
            >
            <div className="relative aspect-video overflow-hidden bg-muted">
              <img src={v.thumb} alt={v.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
              <div className="absolute inset-0 grid place-items-center bg-black/20 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                <PlayCircle className="h-10 w-10 text-white" />
              </div>
              <Badge variant="secondary" className="absolute right-2 top-2 text-[10px]">Day {v.day}</Badge>
            </div>
            <Card className="rounded-none border-0 border-t">
              <CardContent className="p-3">
                <div className="truncate text-sm font-medium group-hover:text-primary">{v.title}</div>
                <div className="mt-1 flex items-center justify-between text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" /> {v.duration}</span>
                  {v.watched ? (
                    <span className="inline-flex items-center gap-1 text-success"><CheckCircle2 className="h-3 w-3" /> Watched</span>
                  ) : (
                    <span>New</span>
                  )}
                </div>
              </CardContent>
            </Card>
          </Link>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
