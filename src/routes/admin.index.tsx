import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  BookOpen, Users, UserCog, DollarSign, TrendingUp, TrendingDown,
  AlertCircle, CheckCircle2, Clock, Activity, Server, Database, Globe,
  Plus, ArrowUpRight, Star, GraduationCap, CreditCard, BarChart3,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { PageHeader, StatCard } from "@/components/lms-ui";
import { UpcomingEvents } from "@/features/calendar/components/UpcomingEvents";
import { courses, trainers, revenueSeries, coursePerformance } from "@/data/mock";
import { toast } from "sonner";
import { useAdminKpis } from "@/features/_core/selectors";
import { resetAllData } from "@/features/_core/store";
import { RefreshCw } from "lucide-react";
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis,
  BarChart, Bar, Legend, PieChart, Pie, Cell, LineChart, Line,
} from "recharts";

export const Route = createFileRoute("/admin/")({
  head: () => ({
    meta: [
      { title: "Admin Dashboard — Lumen LMS" },
      { name: "description", content: "Overview of platform courses, students, trainers, and revenue." },
      { property: "og:title", content: "Admin Dashboard" },
      { property: "og:description", content: "Platform overview." },
    ],
  }),
  component: A,
});

const categoryDist = [
  { name: "Web Dev", value: 42, color: "var(--color-primary)" },
  { name: "Data Sci", value: 28, color: "var(--color-chart-2)" },
  { name: "Design", value: 15, color: "var(--color-chart-3)" },
  { name: "DevOps", value: 10, color: "var(--color-chart-4)" },
  { name: "Other", value: 5, color: "var(--color-chart-5)" },
];

const recentActivity = [
  { icon: GraduationCap, text: "Nikhil Rao enrolled in Full-Stack React & Node", time: "2m ago", tone: "primary" },
  { icon: CreditCard, text: "Payment of $499 received from Aisha Khan", time: "18m ago", tone: "success" },
  { icon: UserCog, text: "Trainer Priya Sharma published a new module", time: "1h ago", tone: "chart-3" },
  { icon: AlertCircle, text: "Refund requested by Rahul Verma", time: "3h ago", tone: "destructive" },
  { icon: BookOpen, text: "New course “Rust for Systems” submitted for review", time: "5h ago", tone: "chart-5" },
  { icon: Users, text: "42 new signups today", time: "today", tone: "chart-2" },
];

const pendingApprovals = [
  { title: "New Course: Rust for Systems", meta: "Trainer • Arjun Mehta", type: "Course" },
  { title: "Trainer Application: Meera S.", meta: "5 yrs exp • Data Science", type: "Trainer" },
  { title: "Refund #R-8241", meta: "$399 • Python for Data Science", type: "Refund" },
  { title: "Batch reschedule: FS-24-B", meta: "Aug 12 → Aug 19", type: "Batch" },
];

const topCourses = [...courses].sort((a, b) => b.students - a.students).slice(0, 5);
const topTrainers = [...trainers].slice(0, 4);

const dau = Array.from({ length: 14 }, (_, i) => ({
  day: `D${i + 1}`, active: 800 + Math.round(Math.sin(i / 2) * 120 + i * 20 + Math.random() * 80),
}));

function A() {
  const [approvals, setApprovals] = useState(pendingApprovals);
  const kpis = useAdminKpis();
  const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

  const handleReset = () => {
    if (typeof window !== "undefined" && !window.confirm("Reset all demo data? Your local changes will be lost.")) return;
    resetAllData();
    toast.success("Demo data reset");
  };

  return (
    <div>
      <PageHeader
        title="Platform Overview"
        description="Everything happening across Lumen LMS."
        actions={
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={handleReset}><RefreshCw className="h-4 w-4 mr-1" /> Reset demo data</Button>
            <Button asChild variant="outline" size="sm"><Link to="/admin/reports"><BarChart3 className="h-4 w-4 mr-1" /> Reports</Link></Button>
            <Button asChild size="sm"><Link to="/admin/courses"><Plus className="h-4 w-4 mr-1" /> New course</Link></Button>
          </div>
        }
      />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Courses" value={kpis.totalCourses} icon={BookOpen} tone="primary" hint={`${kpis.publishedCourses} published`} />
        <StatCard label="Total Students" value={kpis.totalStudents} icon={Users} tone="chart-3" hint={`${kpis.totalEnrollments} active enrollments`} />
        <StatCard label="Active Trainers" value={kpis.totalTrainers} icon={UserCog} tone="chart-5" hint={`${kpis.activeBatches} active batches`} />
        <StatCard label="Total Collected" value={inr(kpis.totalCollected)} icon={DollarSign} tone="success" hint={`${inr(kpis.pendingAmount)} pending`} />
      </div>

      {/* Secondary KPIs */}
      <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <MiniStat label="Completion Rate" value="68%" delta={4.2} icon={CheckCircle2} />
        <MiniStat label="Avg. Rating" value="4.7" delta={0.2} icon={Star} />
        <MiniStat label="Refund Rate" value="1.8%" delta={-0.6} icon={TrendingDown} good />
        <MiniStat label="Support Tickets" value="23" delta={-12} icon={AlertCircle} good />
      </div>

      <div className="mt-6"><UpcomingEvents role="admin" /></div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Revenue Trend</CardTitle>
              <span className="inline-flex items-center gap-1 text-xs text-success"><TrendingUp className="h-3 w-3" /> +21% vs prev</span>
            </div>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={revenueSeries}>
                <defs>
                  <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--color-primary)" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="var(--color-primary)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="month" stroke="var(--color-muted-foreground)" fontSize={12} />
                <YAxis stroke="var(--color-muted-foreground)" fontSize={12} />
                <Tooltip contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 8 }} />
                <Area type="monotone" dataKey="revenue" stroke="var(--color-primary)" strokeWidth={2} fill="url(#rev)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Category Mix</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={categoryDist} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={3}>
                  {categoryDist.map((c) => <Cell key={c.name} fill={c.color} />)}
                </Pie>
                <Tooltip contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 8 }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>Daily Active Learners (14d)</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={dau}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="day" stroke="var(--color-muted-foreground)" fontSize={12} />
                <YAxis stroke="var(--color-muted-foreground)" fontSize={12} />
                <Tooltip contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 8 }} />
                <Line type="monotone" dataKey="active" stroke="var(--color-chart-2)" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>System Health</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <HealthRow icon={Server} label="API" status="Operational" value={99.98} />
            <HealthRow icon={Database} label="Database" status="Operational" value={99.9} />
            <HealthRow icon={Globe} label="CDN" status="Operational" value={100} />
            <HealthRow icon={Activity} label="Live Classes" status="Degraded" value={92.4} warn />
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Course Performance</CardTitle>
              <Button asChild variant="ghost" size="sm"><Link to="/admin/courses">View all <ArrowUpRight className="h-3 w-3 ml-1" /></Link></Button>
            </div>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={coursePerformance}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="name" stroke="var(--color-muted-foreground)" fontSize={12} />
                <YAxis stroke="var(--color-muted-foreground)" fontSize={12} />
                <Tooltip contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 8 }} />
                <Legend />
                <Bar dataKey="value" name="Enrollments" fill="var(--color-primary)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Pending Approvals</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {approvals.map((p) => (
              <div key={p.title} className="flex items-start justify-between gap-3 border-b pb-3 last:border-0 last:pb-0">
                <div className="min-w-0">
                  <div className="text-sm font-medium truncate">{p.title}</div>
                  <div className="text-xs text-muted-foreground">{p.meta}</div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <Badge variant="outline" className="text-[10px]">{p.type}</Badge>
                  <div className="flex gap-1">
                    <Button size="sm" variant="ghost" className="h-6 px-2 text-xs text-success" onClick={() => { setApprovals(approvals.filter((item) => item.title !== p.title)); toast.success(`${p.type} approved`); }}>Approve</Button>
                    <Button size="sm" variant="ghost" className="h-6 px-2 text-xs text-destructive" onClick={() => { setApprovals(approvals.filter((item) => item.title !== p.title)); toast.success(`${p.type} denied`); }}>Deny</Button>
                  </div>
                </div>
              </div>
            ))}
            {approvals.length === 0 && <div className="py-6 text-center text-sm text-muted-foreground">No pending approvals.</div>}
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Top Courses</CardTitle>
              <Button asChild variant="ghost" size="sm"><Link to="/admin/courses">Manage</Link></Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {topCourses.map((c, i) => (
                <div key={c.id} className="flex items-center gap-3">
                  <div className="w-6 text-sm font-semibold text-muted-foreground">{i + 1}</div>
                  <img src={c.image} alt="" className="h-10 w-14 rounded object-cover" />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium truncate">{c.title}</div>
                    <div className="text-xs text-muted-foreground">{c.category} • {c.trainer}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-semibold">{c.students.toLocaleString()}</div>
                    <div className="text-xs text-muted-foreground flex items-center justify-end gap-1"><Star className="h-3 w-3 fill-warning text-warning" /> {c.rating}</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Top Trainers</CardTitle>
              <Button asChild variant="ghost" size="sm"><Link to="/admin/trainers">Manage</Link></Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {topTrainers.map((t, i) => (
              <div key={t.id ?? i} className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-full bg-primary/10 text-primary grid place-items-center text-sm font-semibold">
                  {(t.name ?? "T").slice(0, 1)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium truncate">{t.name}</div>
                  <div className="text-xs text-muted-foreground truncate">{t.courses} courses • ★ {t.rating}</div>
                </div>
                <div className="text-xs text-muted-foreground">{t.students.toLocaleString()} learners</div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>Recent Activity</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {recentActivity.map((a, i) => {
              const Icon = a.icon;
              return (
                <div key={i} className="flex items-start gap-3">
                  <div className={`h-8 w-8 rounded-full grid place-items-center bg-${a.tone}/10 text-${a.tone}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="flex-1">
                    <div className="text-sm">{a.text}</div>
                    <div className="text-xs text-muted-foreground flex items-center gap-1"><Clock className="h-3 w-3" /> {a.time}</div>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Quick Actions</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-2 gap-2">
            <QuickAction to="/admin/courses" icon={BookOpen} label="Courses" />
            <QuickAction to="/admin/batches" icon={GraduationCap} label="Batches" />
            <QuickAction to="/admin/trainers" icon={UserCog} label="Trainers" />
            <QuickAction to="/admin/students" icon={Users} label="Students" />
            <QuickAction to="/admin/payments" icon={CreditCard} label="Payments" />
            <QuickAction to="/admin/reports" icon={BarChart3} label="Reports" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function MiniStat({ label, value, delta, icon: Icon, good }: { label: string; value: string; delta: number; icon: any; good?: boolean }) {
  const positive = good ? delta <= 0 : delta >= 0;
  return (
    <Card>
      <CardContent className="p-4 flex items-center gap-3">
        <div className="h-10 w-10 rounded-lg bg-primary/10 text-primary grid place-items-center">
          <Icon className="h-5 w-5" />
        </div>
        <div className="flex-1">
          <div className="text-xs text-muted-foreground">{label}</div>
          <div className="text-lg font-semibold">{value}</div>
        </div>
        <div className={`text-xs font-medium ${positive ? "text-success" : "text-destructive"}`}>
          {delta >= 0 ? "+" : ""}{delta}%
        </div>
      </CardContent>
    </Card>
  );
}

function HealthRow({ icon: Icon, label, status, value, warn }: { icon: any; label: string; status: string; value: number; warn?: boolean }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-2 text-sm">
          <Icon className="h-4 w-4 text-muted-foreground" />
          <span className="font-medium">{label}</span>
        </div>
        <Badge variant={warn ? "outline" : "secondary"} className={warn ? "text-warning border-warning/40" : "text-success"}>
          {status}
        </Badge>
      </div>
      <Progress value={value} className="h-1.5" />
      <div className="text-xs text-muted-foreground mt-1">{value}% uptime</div>
    </div>
  );
}

function QuickAction({ to, icon: Icon, label }: { to: string; icon: any; label: string }) {
  return (
    <Button asChild variant="outline" className="h-auto py-3 flex-col gap-1">
      <Link to={to}>
        <Icon className="h-5 w-5" />
        <span className="text-xs">{label}</span>
      </Link>
    </Button>
  );
}
