import { createFileRoute } from "@tanstack/react-router";
import { BookOpen, Users, Video, ClipboardList } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StatCard, PageHeader } from "@/components/lms-ui";
import { UpcomingEvents } from "@/features/calendar/components/UpcomingEvents";
import { courses, liveClasses, assignments, students } from "@/data/mock";

export const Route = createFileRoute("/trainer/")({
  head: () => ({
    meta: [
      { title: "Trainer Dashboard — Lumen LMS" },
      { name: "description", content: "Trainer overview of courses, students, upcoming classes and pending reviews." },
      { property: "og:title", content: "Trainer Dashboard" },
      { property: "og:description", content: "Trainer overview." },
    ],
  }),
  component: Dash,
});

function Dash() {
  const myCourses = courses.slice(0, 3);
  const pendingReviews = assignments.filter((a) => a.status === "submitted");
  return (
    <div>
      <PageHeader title="Good morning, Priya 👩‍🏫" description="Here's your teaching snapshot for today." />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard label="My Courses" value={myCourses.length} icon={BookOpen} tone="primary" />
        <StatCard label="Total Students" value={students.length} icon={Users} tone="chart-3" />
        <StatCard label="Upcoming Classes" value={liveClasses.length} icon={Video} tone="chart-5" />
        <StatCard label="Pending Reviews" value={pendingReviews.length} icon={ClipboardList} tone="warning" />
      </div>

      <div className="mt-6"><UpcomingEvents role="trainer" /></div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Upcoming Classes</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {liveClasses.map((l) => (
              <div key={l.id} className="flex items-center justify-between rounded-lg border p-3">
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium">{l.topic}</div>
                  <div className="text-xs text-muted-foreground">{l.course} · {l.date} {l.time}</div>
                </div>
                <Badge variant="outline">{l.platform}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Pending Reviews</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {pendingReviews.map((a) => (
              <div key={a.id} className="rounded-lg border p-3">
                <div className="text-sm font-medium">{a.title}</div>
                <div className="text-xs text-muted-foreground">Submitted · {a.marks} marks</div>
              </div>
            ))}
            {pendingReviews.length === 0 && <div className="text-sm text-muted-foreground">All caught up 🎉</div>}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
