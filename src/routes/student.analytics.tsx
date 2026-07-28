import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid,
  BarChart, Bar, PieChart, Pie, Cell, Legend, AreaChart, Area, RadarChart,
  PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { PageHeader, StatCard } from "@/components/lms-ui";
import { Flame, Target, Clock, TrendingUp, BookOpen, Trophy } from "lucide-react";
import { courses, assignments, quizzes, codingProblems } from "@/data/mock";
import { Reveal } from "@/components/reveal";

export const Route = createFileRoute("/student/analytics")({
  head: () => ({
    meta: [
      { title: "My Analytics — Student Portal" },
      { name: "description", content: "Track your learning progress, streaks, quiz scores, and coding activity over time." },
      { property: "og:title", content: "My Learning Analytics" },
      { property: "og:description", content: "Visualize your progress across courses, quizzes, assignments and coding." },
    ],
  }),
  component: StudentAnalytics,
});

const weekly = [
  { week: "W1", minutes: 210, lessons: 8 },
  { week: "W2", minutes: 260, lessons: 11 },
  { week: "W3", minutes: 180, lessons: 7 },
  { week: "W4", minutes: 320, lessons: 14 },
  { week: "W5", minutes: 290, lessons: 12 },
  { week: "W6", minutes: 360, lessons: 16 },
  { week: "W7", minutes: 400, lessons: 18 },
  { week: "W8", minutes: 340, lessons: 15 },
];

const quizTrend = [
  { attempt: "Q1", score: 62 },
  { attempt: "Q2", score: 71 },
  { attempt: "Q3", score: 68 },
  { attempt: "Q4", score: 78 },
  { attempt: "Q5", score: 82 },
  { attempt: "Q6", score: 88 },
  { attempt: "Q7", score: 84 },
  { attempt: "Q8", score: 91 },
];

const codingByDifficulty = [
  { name: "Easy", solved: 14, total: 20, color: "hsl(var(--success))" },
  { name: "Medium", solved: 8, total: 18, color: "hsl(var(--warning))" },
  { name: "Hard", solved: 3, total: 12, color: "hsl(var(--destructive))" },
];

const skillRadar = [
  { skill: "Concepts", value: 82 },
  { skill: "Coding", value: 68 },
  { skill: "Quizzes", value: 88 },
  { skill: "Assignments", value: 74 },
  { skill: "Attendance", value: 92 },
  { skill: "Projects", value: 65 },
];

const streak = [
  { d: "Mon", v: 45 }, { d: "Tue", v: 60 }, { d: "Wed", v: 30 },
  { d: "Thu", v: 75 }, { d: "Fri", v: 90 }, { d: "Sat", v: 55 }, { d: "Sun", v: 70 },
];

function StudentAnalytics() {
  const totalMinutes = weekly.reduce((s, w) => s + w.minutes, 0);
  const avgQuiz = Math.round(quizTrend.reduce((s, q) => s + q.score, 0) / quizTrend.length);
  const solvedCount = useMemo(() => codingProblems.filter((p) => p.status === "solved").length, []);
  const pending = assignments.filter((a) => a.status === "pending").length;
  const completedCourses = courses.filter((c) => c.progress === 100).length;

  return (
    <div>
      <Reveal>
        <PageHeader
          title="My Analytics"
          description="See how you're progressing across courses, quizzes, assignments, and coding practice."
        />
      </Reveal>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[
          <StatCard key="s1" label="Study Time" value={`${(totalMinutes / 60).toFixed(1)}h`} icon={Clock} tone="primary" hint="Last 8 weeks" />,
          <StatCard key="s2" label="Current Streak" value="12 days" icon={Flame} tone="warning" hint="Personal best: 18" />,
          <StatCard key="s3" label="Avg Quiz Score" value={`${avgQuiz}%`} icon={Target} tone="success" hint={`${quizzes.length} quizzes taken`} />,
          <StatCard key="s4" label="Problems Solved" value={`${solvedCount}/${codingProblems.length}`} icon={Trophy} tone="chart-5" hint="Coding practice" />,
        ].map((el, i) => (
          <Reveal key={i} delay={i * 80} className="transition-transform duration-300 hover:-translate-y-1 hover:[&_.rounded-lg]:shadow-lg">
            {el}
          </Reveal>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Reveal delay={80} className="lg:col-span-2">
          <Card className="transition-shadow duration-300 hover:shadow-xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><TrendingUp className="h-4 w-4 text-primary animate-pulse" /> Weekly Study Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={weekly}>
                    <defs>
                      <linearGradient id="mins" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.4} />
                        <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="week" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <Tooltip contentStyle={{ background: "hsl(var(--popover))", border: "1px solid hsl(var(--border))", borderRadius: 8 }} />
                    <Area type="monotone" dataKey="minutes" stroke="hsl(var(--primary))" fill="url(#mins)" strokeWidth={2} name="Minutes" isAnimationActive animationDuration={1400} animationEasing="ease-out" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </Reveal>

        <Reveal delay={160}>
          <Card className="transition-shadow duration-300 hover:shadow-xl">
            <CardHeader><CardTitle>Skill Balance</CardTitle></CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={skillRadar}>
                    <PolarGrid stroke="hsl(var(--border))" />
                    <PolarAngleAxis dataKey="skill" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 10 }} />
                    <Radar name="You" dataKey="value" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.4} isAnimationActive animationDuration={1400} animationEasing="ease-out" />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </Reveal>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Reveal delay={80}>
          <Card className="transition-shadow duration-300 hover:shadow-xl">
            <CardHeader><CardTitle>Quiz Score Trend</CardTitle></CardHeader>
            <CardContent>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={quizTrend}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="attempt" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <YAxis domain={[0, 100]} stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <Tooltip contentStyle={{ background: "hsl(var(--popover))", border: "1px solid hsl(var(--border))", borderRadius: 8 }} />
                    <Line type="monotone" dataKey="score" stroke="hsl(var(--primary))" strokeWidth={2.5} dot={{ r: 4 }} isAnimationActive animationDuration={1600} animationEasing="ease-out" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </Reveal>

        <Reveal delay={160}>
          <Card className="transition-shadow duration-300 hover:shadow-xl">
            <CardHeader><CardTitle>Coding by Difficulty</CardTitle></CardHeader>
            <CardContent>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={codingByDifficulty}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <Tooltip contentStyle={{ background: "hsl(var(--popover))", border: "1px solid hsl(var(--border))", borderRadius: 8 }} />
                    <Legend />
                    <Bar dataKey="solved" fill="hsl(var(--primary))" name="Solved" radius={[6, 6, 0, 0]} isAnimationActive animationDuration={1200} animationEasing="ease-out" />
                    <Bar dataKey="total" fill="hsl(var(--muted))" name="Total" radius={[6, 6, 0, 0]} isAnimationActive animationDuration={1200} animationBegin={200} animationEasing="ease-out" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </Reveal>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Reveal delay={80} className="lg:col-span-2">
          <Card className="transition-shadow duration-300 hover:shadow-xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><BookOpen className="h-4 w-4 text-primary" /> Course Progress</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {courses.filter((c) => c.progress > 0).map((c, i) => (
                <Reveal key={c.id} delay={i * 90} y={8}>
                  <div>
                    <div className="mb-1 flex items-center justify-between text-sm">
                      <span className="truncate font-medium">{c.title}</span>
                      <span className="text-xs text-muted-foreground">{c.progress}%</span>
                    </div>
                    <Progress value={c.progress} className="transition-all" />
                  </div>
                </Reveal>
              ))}
            </CardContent>
          </Card>
        </Reveal>

        <Reveal delay={160}>
          <Card className="transition-shadow duration-300 hover:shadow-xl">
            <CardHeader><CardTitle>This Week</CardTitle></CardHeader>
            <CardContent>
              <div className="h-40">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={streak}>
                    <XAxis dataKey="d" stroke="hsl(var(--muted-foreground))" fontSize={11} />
                    <Tooltip contentStyle={{ background: "hsl(var(--popover))", border: "1px solid hsl(var(--border))", borderRadius: 8 }} />
                    <Bar dataKey="v" radius={[6, 6, 0, 0]} isAnimationActive animationDuration={1200} animationEasing="ease-out">
                      {streak.map((_, i) => (
                        <Cell key={i} fill={i === 4 ? "hsl(var(--primary))" : "hsl(var(--primary) / 0.35)"} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-lg border p-3 transition-transform duration-300 hover:-translate-y-0.5 hover:shadow-md">
                  <div className="text-xs text-muted-foreground">Pending</div>
                  <div className="mt-1 text-lg font-semibold">{pending}</div>
                </div>
                <div className="rounded-lg border p-3 transition-transform duration-300 hover:-translate-y-0.5 hover:shadow-md">
                  <div className="text-xs text-muted-foreground">Completed</div>
                  <div className="mt-1 text-lg font-semibold">{completedCourses} <Badge variant="secondary" className="ml-1">courses</Badge></div>
                </div>
              </div>
            </CardContent>
          </Card>
        </Reveal>
      </div>

      <div className="mt-6">
        <Reveal delay={80}>
          <Card className="transition-shadow duration-300 hover:shadow-xl">
            <CardHeader><CardTitle>Time Distribution</CardTitle></CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={[
                          { name: "Videos", value: 42, color: "hsl(var(--primary))" },
                          { name: "Reading", value: 18, color: "hsl(var(--chart-3))" },
                          { name: "Quizzes", value: 15, color: "hsl(var(--success))" },
                          { name: "Coding", value: 20, color: "hsl(var(--chart-5))" },
                          { name: "Live", value: 5, color: "hsl(var(--warning))" },
                        ]}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={50}
                        outerRadius={80}
                        isAnimationActive
                        animationDuration={1400}
                        animationEasing="ease-out"
                      >
                        {[
                          "hsl(var(--primary))",
                          "hsl(var(--chart-3))",
                          "hsl(var(--success))",
                          "hsl(var(--chart-5))",
                          "hsl(var(--warning))",
                        ].map((c, i) => <Cell key={i} fill={c} />)}
                      </Pie>
                      <Tooltip contentStyle={{ background: "hsl(var(--popover))", border: "1px solid hsl(var(--border))", borderRadius: 8 }} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-3 self-center">
                  {[
                    { k: "Most Active Day", v: "Friday · 90 min avg" },
                    { k: "Best Subject", v: "React Fundamentals · 94%" },
                    { k: "Needs Attention", v: "Hard coding problems · 25%" },
                  ].map((row, i) => (
                    <Reveal key={row.k} delay={i * 100} y={10}>
                      <div className="rounded-lg border p-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md hover:border-primary/40">
                        <div className="text-xs uppercase tracking-wide text-muted-foreground">{row.k}</div>
                        <div className="mt-1 text-lg font-semibold">{row.v}</div>
                      </div>
                    </Reveal>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </Reveal>
      </div>
    </div>
  );
}
