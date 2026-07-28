import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { courses } from "@/data/mock";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Download, TrendingUp, Users, ClipboardList, HelpCircle, Code2, Mail, Eye } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid,
  BarChart, Bar, PieChart, Pie, Cell, Legend, AreaChart, Area,
} from "recharts";

export const Route = createFileRoute("/trainer/reports")({
  head: () => ({
    meta: [
      { title: "Reports — Trainer Portal" },
      { name: "description", content: "Course performance, engagement, and student progress reports." },
      { property: "og:title", content: "Reports — Trainer Portal" },
      { property: "og:description", content: "Analytics and reports for trainers." },
    ],
  }),
  component: TrainerReports,
});

type Student = { name: string; progress: number; assignments: number; quizzes: number; coding: number; attendance: number };
const students: Student[] = [
  { name: "Aarav Kumar", progress: 92, assignments: 12, quizzes: 8, coding: 15, attendance: 96 },
  { name: "Isha Patel", progress: 88, assignments: 11, quizzes: 8, coding: 14, attendance: 94 },
  { name: "Rohan Mehta", progress: 76, assignments: 10, quizzes: 7, coding: 11, attendance: 88 },
  { name: "Sara Ali", progress: 71, assignments: 9, quizzes: 6, coding: 10, attendance: 84 },
  { name: "Vikram Rao", progress: 65, assignments: 8, quizzes: 6, coding: 9, attendance: 80 },
  { name: "Neha Singh", progress: 58, assignments: 7, quizzes: 5, coding: 7, attendance: 76 },
  { name: "Kabir Shah", progress: 44, assignments: 5, quizzes: 4, coding: 5, attendance: 68 },
  { name: "Diya Nair", progress: 30, assignments: 3, quizzes: 2, coding: 3, attendance: 55 },
];

const weekly = [
  { week: "W1", attendance: 92, assignments: 78, quizzes: 82 },
  { week: "W2", attendance: 88, assignments: 74, quizzes: 79 },
  { week: "W3", attendance: 90, assignments: 81, quizzes: 85 },
  { week: "W4", attendance: 85, assignments: 76, quizzes: 80 },
  { week: "W5", attendance: 87, assignments: 83, quizzes: 88 },
  { week: "W6", attendance: 91, assignments: 86, quizzes: 90 },
];

const gradeDist = [
  { name: "A (90+)", value: 12, color: "hsl(var(--primary))" },
  { name: "B (75-89)", value: 22, color: "#22c55e" },
  { name: "C (60-74)", value: 14, color: "#eab308" },
  { name: "D (<60)", value: 6, color: "#ef4444" },
];

function Stat({ icon: Icon, label, value, hint }: { icon: any; label: string; value: string; hint?: string }) {
  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="text-3xl font-bold mt-1">{value}</p>
            {hint && <p className="text-xs text-muted-foreground mt-1">{hint}</p>}
          </div>
          <div className="h-11 w-11 rounded-lg bg-primary/10 grid place-items-center text-primary">
            <Icon className="h-5 w-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function TrainerReports() {
  const [courseId, setCourseId] = useState<string>(courses[0].id);
  const [range, setRange] = useState("6w");
  const [selected, setSelected] = useState<Student | null>(null);
  const course = useMemo(() => courses.find(c => c.id === courseId)!, [courseId]);

  const avgProgress = Math.round(students.reduce((a, s) => a + s.progress, 0) / students.length);
  const atRisk = students.filter(s => s.progress < 60).length;

  const exportCSV = () => {
    const rows = [
      ["Student", "Progress %", "Assignments", "Quizzes", "Coding", "Attendance %"],
      ...students.map(s => [s.name, s.progress, s.assignments, s.quizzes, s.coding, s.attendance]),
    ];
    const csv = rows.map(r => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `${course.id}-report.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Reports</h1>
          <p className="text-sm text-muted-foreground">Track engagement, performance & progress across your courses.</p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={courseId} onValueChange={setCourseId}>
            <SelectTrigger className="w-56"><SelectValue /></SelectTrigger>
            <SelectContent>
              {courses.map(c => <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={range} onValueChange={setRange}>
            <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="4w">Last 4 wks</SelectItem>
              <SelectItem value="6w">Last 6 wks</SelectItem>
              <SelectItem value="12w">Last 12 wks</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={exportCSV}><Download className="h-4 w-4 mr-2" />Export CSV</Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat icon={Users} label="Enrolled Students" value={String(course.students)} hint="Total active" />
        <Stat icon={TrendingUp} label="Avg. Progress" value={`${avgProgress}%`} hint="Course completion" />
        <Stat icon={ClipboardList} label="Assignments" value="86%" hint="Submission rate" />
        <Stat icon={HelpCircle} label="Quiz Avg." value="84%" hint="Correct answers" />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>Weekly Engagement</CardTitle></CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer>
              <LineChart data={weekly}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="week" className="text-xs" />
                <YAxis className="text-xs" />
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))" }} />
                <Legend />
                <Line type="monotone" dataKey="attendance" stroke="hsl(var(--primary))" strokeWidth={2} />
                <Line type="monotone" dataKey="assignments" stroke="#22c55e" strokeWidth={2} />
                <Line type="monotone" dataKey="quizzes" stroke="#eab308" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Grade Distribution</CardTitle></CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={gradeDist} dataKey="value" nameKey="name" innerRadius={45} outerRadius={80}>
                  {gradeDist.map((g, i) => <Cell key={i} fill={g.color} />)}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Coding Practice Activity</CardTitle></CardHeader>
        <CardContent className="h-64">
          <ResponsiveContainer>
            <BarChart data={students.map(s => ({ name: s.name.split(" ")[0], solved: s.coding }))}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis dataKey="name" className="text-xs" />
              <YAxis className="text-xs" />
              <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))" }} />
              <Bar dataKey="solved" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle>Student Performance</CardTitle>
          <Badge variant="destructive">{atRisk} at risk</Badge>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-left text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Progress</th>
                  <th className="px-4 py-3">Assignments</th>
                  <th className="px-4 py-3">Quizzes</th>
                  <th className="px-4 py-3">Coding</th>
                  <th className="px-4 py-3">Attendance</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {students.map((s, i) => (
                  <tr key={i} className="border-t hover:bg-muted/30 cursor-pointer" onClick={() => setSelected(s)}>
                    <td className="px-4 py-3 font-medium">{s.name}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Progress value={s.progress} className="w-24 h-2" />
                        <span className="text-xs">{s.progress}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">{s.assignments}</td>
                    <td className="px-4 py-3">{s.quizzes}</td>
                    <td className="px-4 py-3"><span className="inline-flex items-center gap-1"><Code2 className="h-3.5 w-3.5 text-muted-foreground" />{s.coding}</span></td>
                    <td className="px-4 py-3">{s.attendance}%</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {s.progress >= 75 ? <Badge className="bg-green-500/15 text-green-600 hover:bg-green-500/20">On track</Badge>
                          : s.progress >= 60 ? <Badge variant="secondary">Average</Badge>
                          : <Badge variant="destructive">At risk</Badge>}
                        <Button size="sm" variant="ghost" onClick={(e) => { e.stopPropagation(); setSelected(s); }}>
                          <Eye className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <StudentDetailsDrawer student={selected} onClose={() => setSelected(null)} />
    </div>
  );
}



function StudentDetailsDrawer({ student, onClose }: { student: Student | null; onClose: () => void }) {
  const data = useMemo(() => {
    if (!student) return null;
    const seed = student.name.charCodeAt(0);
    const rand = (i: number, base: number, spread: number) =>
      Math.max(0, Math.min(100, Math.round(base + Math.sin(seed + i) * spread)));
    const quizTitles = [
      "JS Fundamentals", "React Hooks", "State Management", "Async & Promises",
      "REST APIs", "Databases", "Testing Basics", "Deployment",
    ];
    const today = new Date();
    const attempts = Array.from({ length: 8 }, (_, i) => {
      const d = new Date(today);
      d.setDate(d.getDate() - (7 - i) * 4);
      const score = rand(i, student.progress, 15);
      const total = 10;
      return {
        id: `A${i + 1}`,
        title: quizTitles[i],
        score,
        correct: Math.round((score / 100) * total),
        total,
        durationMin: 8 + Math.abs(Math.round(Math.sin(seed + i) * 12)),
        date: d.toISOString().slice(0, 10),
      };
    });
    const quizzes = attempts.map((a, i) => ({ name: `Q${i + 1}`, score: a.score }));
    const coding = Array.from({ length: 6 }, (_, i) => ({
      week: `W${i + 1}`, solved: Math.max(0, Math.round(student.coding / 6 + Math.sin(seed + i * 2) * 2)),
    }));
    const attendance = Array.from({ length: 8 }, (_, i) => ({
      week: `W${i + 1}`, pct: rand(i * 3, student.attendance, 8),
    }));
    const initials = student.name.split(" ").map(n => n[0]).join("").slice(0, 2);
    const assignmentTitles = [
      "React Portfolio Site", "Todo App with Hooks", "REST API with Express",
      "SQL Query Practice", "Auth Flow Implementation", "State Management Kata",
      "Testing Suite Setup", "Deploy to Production", "Bug Bash Challenge",
      "Final Capstone Project",
    ];
    const assignments = assignmentTitles.map((title, i) => {
      const r = Math.sin(seed + i * 1.7);
      let status: "pending" | "submitted" | "completed";
      if (i < student.assignments - 2) status = "completed";
      else if (i < student.assignments) status = "submitted";
      else status = "pending";
      const score = status === "completed" ? rand(i, student.progress, 12) : status === "submitted" ? rand(i, student.progress - 10, 10) : null;
      const due = new Date(today);
      due.setDate(due.getDate() - (assignmentTitles.length - i) * 3 + Math.round(r * 2));
      return { id: `AS${i + 1}`, title, status, score, dueDate: due.toISOString().slice(0, 10) };
    });
    return { quizzes, coding, attendance, initials, attempts, assignments };
  }, [student]);

  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const filteredAttempts = useMemo(() => {
    if (!data) return [];
    return data.attempts.filter(a => {
      if (dateFrom && a.date < dateFrom) return false;
      if (dateTo && a.date > dateTo) return false;
      return true;
    });
  }, [data, dateFrom, dateTo]);

  return (
    <Sheet open={!!student} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="w-full sm:max-w-xl overflow-y-auto">
        {student && data && (
          <>
            <SheetHeader className="text-left">
              <div className="flex items-center gap-3">
                <Avatar className="h-12 w-12">
                  <AvatarFallback className="bg-primary/10 text-primary font-semibold">{data.initials}</AvatarFallback>
                </Avatar>
                <div>
                  <SheetTitle>{student.name}</SheetTitle>
                  <SheetDescription className="flex items-center gap-1 text-xs">
                    <Mail className="h-3 w-3" />
                    {student.name.toLowerCase().replace(" ", ".")}@lms.dev
                  </SheetDescription>
                </div>
              </div>
            </SheetHeader>

            <div className="grid grid-cols-3 gap-2 mt-6">
              <div className="rounded-lg border p-3">
                <p className="text-xs text-muted-foreground">Progress</p>
                <p className="text-xl font-bold">{student.progress}%</p>
              </div>
              <div className="rounded-lg border p-3">
                <p className="text-xs text-muted-foreground">Attendance</p>
                <p className="text-xl font-bold">{student.attendance}%</p>
              </div>
              <div className="rounded-lg border p-3">
                <p className="text-xs text-muted-foreground">Status</p>
                <p className="text-sm font-semibold mt-1">
                  {student.progress >= 75 ? "On track" : student.progress >= 60 ? "Average" : "At risk"}
                </p>
              </div>
            </div>

            <section className="mt-6">
              <h3 className="text-sm font-semibold mb-2 flex items-center gap-2"><HelpCircle className="h-4 w-4 text-primary" />Quiz Scores</h3>
              <div className="h-48 rounded-lg border p-2">
                <ResponsiveContainer>
                  <BarChart data={data.quizzes}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="name" className="text-xs" />
                    <YAxis domain={[0, 100]} className="text-xs" />
                    <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))" }} />
                    <Bar dataKey="score" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-2 flex justify-between text-xs text-muted-foreground">
                <span>Avg: {Math.round(data.quizzes.reduce((a, q) => a + q.score, 0) / data.quizzes.length)}%</span>
                <span>Best: {Math.max(...data.quizzes.map(q => q.score))}%</span>
                <span>Attempts: {student.quizzes}</span>
              </div>
            </section>

            <section className="mt-6">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <h3 className="text-sm font-semibold flex items-center gap-2"><HelpCircle className="h-4 w-4 text-primary" />Quiz Attempts</h3>
                <div className="flex items-center gap-2 text-xs">
                  <input
                    type="date"
                    value={dateFrom}
                    onChange={(e) => setDateFrom(e.target.value)}
                    className="h-8 rounded-md border bg-background px-2"
                  />
                  <span className="text-muted-foreground">to</span>
                  <input
                    type="date"
                    value={dateTo}
                    onChange={(e) => setDateTo(e.target.value)}
                    className="h-8 rounded-md border bg-background px-2"
                  />
                  {(dateFrom || dateTo) && (
                    <Button size="sm" variant="ghost" className="h-8 px-2" onClick={() => { setDateFrom(""); setDateTo(""); }}>
                      Clear
                    </Button>
                  )}
                </div>
              </div>
              <div className="rounded-lg border divide-y max-h-72 overflow-y-auto">
                {filteredAttempts.length === 0 ? (
                  <p className="p-4 text-center text-xs text-muted-foreground">No attempts in this range.</p>
                ) : filteredAttempts.map((a) => (
                  <div key={a.id} className="flex items-center justify-between gap-3 p-3 hover:bg-muted/30">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium truncate">{a.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(a.date).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })}
                        {" · "}{a.durationMin} min
                        {" · "}{a.correct}/{a.total} correct
                      </p>
                    </div>
                    <Badge
                      className={
                        a.score >= 80 ? "bg-green-500/15 text-green-600 hover:bg-green-500/20"
                        : a.score >= 60 ? "bg-yellow-500/15 text-yellow-600 hover:bg-yellow-500/20"
                        : "bg-red-500/15 text-red-600 hover:bg-red-500/20"
                      }
                    >{a.score}%</Badge>
                  </div>
                ))}
              </div>
              <p className="mt-2 text-xs text-muted-foreground">Showing {filteredAttempts.length} of {data.attempts.length} attempts.</p>
            </section>



            <section className="mt-6">
              <h3 className="text-sm font-semibold mb-2 flex items-center gap-2"><Code2 className="h-4 w-4 text-primary" />Coding Activity</h3>
              <div className="h-48 rounded-lg border p-2">
                <ResponsiveContainer>
                  <LineChart data={data.coding}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="week" className="text-xs" />
                    <YAxis className="text-xs" />
                    <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))" }} />
                    <Line type="monotone" dataKey="solved" stroke="hsl(var(--primary))" strokeWidth={2} dot />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">{student.coding} problems solved over the last 6 weeks.</p>
            </section>

            <section className="mt-6">
              <h3 className="text-sm font-semibold mb-2 flex items-center gap-2"><ClipboardList className="h-4 w-4 text-primary" />Assignment Submissions</h3>
              {(() => {
                const pending = data.assignments.filter(a => a.status === "pending").length;
                const submitted = data.assignments.filter(a => a.status === "submitted").length;
                const completed = data.assignments.filter(a => a.status === "completed").length;
                const total = data.assignments.length;
                const scored = data.assignments.filter(a => a.score != null);
                const avg = scored.length ? Math.round(scored.reduce((s, a) => s + (a.score || 0), 0) / scored.length) : 0;
                return (
                  <>
                    <div className="grid grid-cols-3 gap-2 mb-3">
                      <div className="rounded-lg border p-3">
                        <p className="text-xs text-muted-foreground">Pending</p>
                        <p className="text-xl font-bold text-yellow-600">{pending}</p>
                      </div>
                      <div className="rounded-lg border p-3">
                        <p className="text-xs text-muted-foreground">Submitted</p>
                        <p className="text-xl font-bold text-blue-600">{submitted}</p>
                      </div>
                      <div className="rounded-lg border p-3">
                        <p className="text-xs text-muted-foreground">Completed</p>
                        <p className="text-xl font-bold text-green-600">{completed}</p>
                      </div>
                    </div>
                    <div className="mb-3">
                      <div className="flex h-2 w-full overflow-hidden rounded-full bg-muted">
                        <div className="bg-green-500" style={{ width: `${(completed / total) * 100}%` }} />
                        <div className="bg-blue-500" style={{ width: `${(submitted / total) * 100}%` }} />
                        <div className="bg-yellow-500" style={{ width: `${(pending / total) * 100}%` }} />
                      </div>
                      <div className="mt-2 flex justify-between text-xs text-muted-foreground">
                        <span>Avg. Score: <span className="font-semibold text-foreground">{avg}%</span></span>
                        <span>{completed + submitted}/{total} turned in</span>
                      </div>
                    </div>
                    <div className="rounded-lg border divide-y max-h-64 overflow-y-auto">
                      {data.assignments.map((a) => (
                        <div key={a.id} className="flex items-center justify-between gap-3 p-3 hover:bg-muted/30">
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium truncate">{a.title}</p>
                            <p className="text-xs text-muted-foreground">
                              Due {new Date(a.dueDate).toLocaleDateString(undefined, { day: "numeric", month: "short" })}
                            </p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            {a.score != null && (
                              <span className="text-xs font-semibold tabular-nums">{a.score}%</span>
                            )}
                            {a.status === "completed" ? <Badge className="bg-green-500/15 text-green-600 hover:bg-green-500/20">Completed</Badge>
                              : a.status === "submitted" ? <Badge className="bg-blue-500/15 text-blue-600 hover:bg-blue-500/20">Submitted</Badge>
                              : <Badge className="bg-yellow-500/15 text-yellow-600 hover:bg-yellow-500/20">Pending</Badge>}
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                );
              })()}
            </section>

            <section className="mt-6 mb-4">
              <h3 className="text-sm font-semibold mb-2 flex items-center gap-2"><TrendingUp className="h-4 w-4 text-primary" />Attendance Trend</h3>
              <div className="h-48 rounded-lg border p-2">
                <ResponsiveContainer>
                  <AreaChart data={data.attendance}>
                    <defs>
                      <linearGradient id="att" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="week" className="text-xs" />
                    <YAxis domain={[0, 100]} className="text-xs" />
                    <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))" }} />
                    <Area type="monotone" dataKey="pct" stroke="hsl(var(--primary))" strokeWidth={2} fill="url(#att)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </section>

            <div className="flex gap-2 mt-4">
              <Button className="flex-1"><Mail className="h-4 w-4 mr-2" />Message</Button>
              <Button variant="outline" className="flex-1">View Full Profile</Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
