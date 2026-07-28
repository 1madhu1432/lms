import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  ArrowLeft, Mail, GraduationCap, CheckCircle2, Clock, AlertCircle, TrendingUp, BookOpen, Calendar, Award,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { PageHeader, StatCard } from "@/components/lms-ui";
import { students, courses } from "@/data/mock";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { MessageDialog } from "@/components/message-dialog";

export const Route = createFileRoute("/trainer/students/$studentId")({
  head: () => ({
    meta: [
      { title: "Student Profile — Trainer" },
      { name: "description", content: "Full student profile with progress, attendance, and course activity." },
      { property: "og:title", content: "Student Profile — Trainer" },
      { property: "og:description", content: "Deep-dive analytics for an individual learner." },
    ],
  }),
  component: StudentProfilePage,
  notFoundComponent: NotFound,
});

function seed(str: string, n = 8, min = 40, max = 100) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return Array.from({ length: n }, () => {
    h = (h * 1664525 + 1013904223) >>> 0;
    return min + (h % (max - min));
  });
}

function NotFound() {
  return (
    <div className="py-16 text-center">
      <div className="text-sm font-medium">Student not found</div>
      <p className="mt-1 text-xs text-muted-foreground">This learner may have been removed.</p>
      <Button asChild size="sm" variant="outline" className="mt-4">
        <Link to="/trainer/students"><ArrowLeft className="mr-1 h-4 w-4" /> Back to Students</Link>
      </Button>
    </div>
  );
}

function StudentProfilePage() {
  const { studentId } = Route.useParams();
  const navigate = useNavigate();
  const [msgOpen, setMsgOpen] = useState(false);
  const student = students.find((s) => s.id === studentId);

  const data = useMemo(() => {
    if (!student) return null;
    const s = seed(student.id, 8, 40, 100);
    return {
      weekly: Array.from({ length: 8 }, (_, i) => ({ week: `W${i + 1}`, hours: 2 + (s[i] % 8), progress: Math.min(100, i * 12 + (s[i] % 15)) })),
      quizzes: ["Fundamentals", "Hooks", "Routing", "Testing", "Deploy"].map((t, i) => ({ name: t, score: 55 + (s[i] * 7) % 45 })),
      coding: Array.from({ length: 6 }, (_, i) => ({ day: `D${i + 1}`, solved: s[i] % 5 })),
      attendance: Array.from({ length: 8 }, (_, i) => ({ week: `W${i + 1}`, pct: 60 + (s[(i + 2) % 8] % 40) })),
      assignments: { pending: 2, submitted: 3, completed: 4, avg: 82 },
      recent: [
        { kind: "Quiz", title: "React Hooks", when: "2 days ago", score: "88%" },
        { kind: "Assignment", title: "Auth Flow", when: "5 days ago", score: "Submitted" },
        { kind: "Coding", title: "Two Sum", when: "1 wk ago", score: "Solved" },
        { kind: "Live", title: "Testing Class", when: "1 wk ago", score: "Attended" },
      ],
    };
  }, [student]);

  if (!student || !data) return <NotFound />;

  const courseObj = courses.find((c) => c.title === student.course);

  return (
    <div>
      <div className="mb-4">
        <Button size="sm" variant="ghost" onClick={() => navigate({ to: "/trainer/students" })}>
          <ArrowLeft className="mr-1 h-4 w-4" /> Back to Students
        </Button>
      </div>

      <PageHeader
        title={student.name}
        description={`${student.email} • Enrolled in ${student.course}`}
        actions={
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => setMsgOpen(true)}>
              <Mail className="mr-1 h-4 w-4" /> Message
            </Button>
            {courseObj && (
              <Button asChild size="sm">
                <Link to="/trainer/courses/$courseId" params={{ courseId: courseObj.id }}>
                  <BookOpen className="mr-1 h-4 w-4" /> Open Course
                </Link>
              </Button>
            )}
          </div>
        }
      />

      <div className="mb-6 flex items-center gap-4">
        <Avatar className="h-16 w-16">
          <AvatarFallback className="bg-primary/15 text-primary text-lg">
            {student.name.split(" ").map((n) => n[0]).join("")}
          </AvatarFallback>
        </Avatar>
        <div className="flex flex-wrap gap-2">
          <Badge variant={student.grade.startsWith("A") ? "default" : "secondary"}>Grade {student.grade}</Badge>
          <Badge variant="outline">{student.course}</Badge>
          {student.progress === 100 && <Badge className="bg-success/15 text-success border-0">Completed</Badge>}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Progress" value={`${student.progress}%`} icon={TrendingUp} tone="primary" hint="Course completion" />
        <StatCard label="Attendance" value={`${student.attendance}%`} icon={Calendar} tone="chart-3" hint="Last 30 days" />
        <StatCard label="Avg. Quiz Score" value={`${data.assignments.avg}%`} icon={Award} tone="success" hint="All quizzes" />
        <StatCard label="Grade" value={student.grade} icon={GraduationCap} tone="chart-5" hint="Overall standing" />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="text-sm">Weekly Engagement</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={data.weekly}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="week" stroke="var(--color-muted-foreground)" fontSize={12} />
                <YAxis stroke="var(--color-muted-foreground)" fontSize={12} />
                <Tooltip contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 8 }} />
                <Line type="monotone" dataKey="hours" stroke="var(--color-primary)" strokeWidth={2} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="progress" stroke="var(--color-chart-3)" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-sm">Quiz Scores</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={data.quizzes}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="name" stroke="var(--color-muted-foreground)" fontSize={12} />
                <YAxis stroke="var(--color-muted-foreground)" fontSize={12} />
                <Tooltip contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 8 }} />
                <Bar dataKey="score" fill="var(--color-primary)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-sm">Attendance Trend</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={data.attendance}>
                <defs>
                  <linearGradient id="tratt" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--color-chart-3)" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="var(--color-chart-3)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="week" stroke="var(--color-muted-foreground)" fontSize={12} />
                <YAxis stroke="var(--color-muted-foreground)" fontSize={12} />
                <Tooltip contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 8 }} />
                <Area type="monotone" dataKey="pct" stroke="var(--color-chart-3)" strokeWidth={2} fill="url(#tratt)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-sm">Coding Practice</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={data.coding}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="day" stroke="var(--color-muted-foreground)" fontSize={12} />
                <YAxis stroke="var(--color-muted-foreground)" fontSize={12} />
                <Tooltip contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 8 }} />
                <Bar dataKey="solved" fill="var(--color-chart-2)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader><CardTitle className="text-sm">Assignments</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <Row icon={Clock} tint="warning" label="Pending" value={data.assignments.pending} />
            <Row icon={AlertCircle} tint="chart-3" label="Submitted" value={data.assignments.submitted} />
            <Row icon={CheckCircle2} tint="success" label="Completed" value={data.assignments.completed} />
            <div className="pt-2">
              <div className="mb-1 flex justify-between text-xs text-muted-foreground">
                <span>Overall completion</span>
                <span>{student.progress}%</span>
              </div>
              <Progress value={student.progress} />
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader><CardTitle className="text-sm">Recent Activity</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {data.recent.map((r, i) => (
              <div key={i} className="flex items-center justify-between rounded-lg border p-3">
                <div className="flex items-center gap-3">
                  <Badge variant="outline" className="text-[10px]">{r.kind}</Badge>
                  <div className="text-sm font-medium">{r.title}</div>
                </div>
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <span>{r.when}</span>
                  <Badge variant="secondary">{r.score}</Badge>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <MessageDialog
        open={msgOpen}
        onOpenChange={setMsgOpen}
        to={{ name: student.name, email: student.email }}
        fromName="Trainer"
        fromRole="trainer"
      />
    </div>
  );
}

function Row({ icon: Icon, tint, label, value }: { icon: any; tint: string; label: string; value: number }) {
  return (
    <div className="flex items-center justify-between rounded-lg border p-3">
      <div className="flex items-center gap-2 text-sm">
        <span className={`grid h-8 w-8 place-items-center rounded-lg bg-${tint}/15 text-${tint}`}>
          <Icon className="h-4 w-4" />
        </span>
        {label}
      </div>
      <span className="text-lg font-semibold">{value}</span>
    </div>
  );
}
