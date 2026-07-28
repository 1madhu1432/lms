import { createFileRoute, Link } from "@tanstack/react-router";
import { BookOpen, Calendar, ClipboardList, Trophy, Video, ArrowRight, Clock, Code2, CheckCircle2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StatCard, PageHeader } from "@/components/lms-ui";
import { UpcomingEvents } from "@/features/calendar/components/UpcomingEvents";
import { courses, liveClasses, assignments, activities, codingProblems } from "@/data/mock";
import { Reveal } from "@/components/reveal";

export const Route = createFileRoute("/student/")({
  head: () => ({
    meta: [
      { title: "Dashboard — Student Portal" },
      { name: "description", content: "Overview of your courses, live classes, assignments and recent activity." },
      { property: "og:title", content: "Student Dashboard" },
      { property: "og:description", content: "Your learning at a glance." },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const myCourses = courses.filter((c) => c.progress > 0 && c.progress < 100).slice(0, 4);
  const pending = assignments.filter((a) => a.status === "pending");
  const solvedCount = codingProblems.filter((p) => p.status === "solved").length;
  const codingPending = codingProblems.filter((p) => p.status !== "solved");
  const difficultyTone: Record<string, "success" | "warning" | "destructive"> = {
    Easy: "success",
    Medium: "warning",
    Hard: "destructive",
  };
  return (
    <div>
      <PageHeader title="Welcome back, Aditi 👋" description="Here's what's happening in your learning today." />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <StatCard label="Enrolled Courses" value={courses.filter((c) => c.progress > 0).length} icon={BookOpen} tone="primary" hint="Active this term" />
        <StatCard label="Upcoming Classes" value={liveClasses.length} icon={Video} tone="chart-3" hint="Next 7 days" />
        <StatCard label="Pending Assignments" value={pending.length} icon={ClipboardList} tone="warning" hint="Submit before due date" />
        <StatCard label="Coding Solved" value={`${solvedCount}/${codingProblems.length}`} icon={Code2} tone="chart-5" hint="Practice problems" />
        <StatCard label="Certificates" value={courses.filter((c) => c.progress === 100).length} icon={Trophy} tone="success" hint="Ready to download" />
      </div>


      <div className="mt-6"><UpcomingEvents role="student" /></div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Course Progress</CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link to="/student/courses">
                View all <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {myCourses.map((c, i) => (
              <Reveal key={c.id} delay={i * 60} y={10}>
                <div className="rounded-lg border p-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md hover:border-primary/40">
                  <div className="mb-2 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link to="/student/learn/$courseId" params={{ courseId: c.id }} className="font-medium hover:underline">
                        {c.title}
                      </Link>
                      <div className="text-xs text-muted-foreground">{c.trainer} · {c.duration}</div>
                    </div>
                    <Badge variant="secondary">{c.progress}%</Badge>
                  </div>
                  <Progress value={c.progress} />
                </div>
              </Reveal>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Upcoming Live Classes</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {liveClasses.slice(0, 3).map((l, i) => (
              <Reveal key={l.id} delay={i * 70} y={8}>
                <div className="rounded-lg border p-3 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md hover:border-primary/40">
                  <div className="text-sm font-medium">{l.topic}</div>
                  <div className="mt-1 text-xs text-muted-foreground">{l.course}</div>
                  <div className="mt-2 flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1 text-muted-foreground">
                      <Calendar className="h-3 w-3" /> {l.date}
                      <Clock className="ml-2 h-3 w-3" /> {l.time}
                    </span>
                    <Badge variant="outline">{l.platform}</Badge>
                  </div>
                </div>
              </Reveal>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Pending Assignments</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {pending.map((a, i) => (
              <Reveal key={a.id} delay={i * 50} y={8}>
                <div className="flex items-start justify-between gap-3 rounded-lg border p-3 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md hover:border-primary/40">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium">{a.title}</div>
                    <div className="text-xs text-muted-foreground">Due {a.due} · {a.marks} marks</div>
                  </div>
                  <Button size="sm" variant="outline">Start</Button>
                </div>
              </Reveal>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Recent Activity</CardTitle></CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {activities.map((a) => (
                <li key={a.id} className="flex items-center gap-3 text-sm">
                  <div className="h-2 w-2 shrink-0 rounded-full bg-primary" />
                  <div className="min-w-0 flex-1 truncate">{a.text}</div>
                  <div className="shrink-0 text-xs text-muted-foreground">{a.time}</div>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2"><Code2 className="h-4 w-4 text-primary" /> Coding Practice</CardTitle>
              <p className="mt-1 text-xs text-muted-foreground">Sharpen your problem-solving with curated challenges.</p>
            </div>
            <Badge variant="secondary" className="gap-1">
              <CheckCircle2 className="h-3 w-3" /> {solvedCount} solved
            </Badge>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {codingPending.slice(0, 6).map((p, i) => (
                <Reveal key={p.id} delay={i * 50} y={8}>
                  <Link
                    to="/student/learn/$courseId"
                    params={{ courseId: courses[0].id }}
                    className="group block rounded-lg border p-3 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md hover:border-primary/60 hover:bg-accent/40"
                  >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium group-hover:text-primary">{p.title}</div>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {p.tags.slice(0, 2).map((t) => (
                          <span key={t} className="rounded bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">{t}</span>
                        ))}
                      </div>
                    </div>
                    <Badge variant={p.status === "attempted" ? "outline" : "secondary"} className="shrink-0 text-[10px]">
                      {p.status}
                    </Badge>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-xs">
                    <Badge variant="outline" className={`text-[10px] text-${difficultyTone[p.difficulty]}`}>
                      {p.difficulty}
                    </Badge>
                    <span className="text-muted-foreground group-hover:text-primary">Solve <ArrowRight className="ml-0.5 inline h-3 w-3" /></span>
                  </div>
                </Link>
                </Reveal>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
