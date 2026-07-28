import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  Search, Download, Eye, Mail, GraduationCap, Users, TrendingUp, CheckCircle2, Clock, AlertCircle, UserPlus,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageHeader, StatCard } from "@/components/lms-ui";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { students, courses } from "@/data/mock";
import { usersStore, coursesStore, batchesStore, enrollmentsStore, paymentsStore } from "@/features/_core/store";
import { toast } from "sonner";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { MessageDialog } from "@/components/message-dialog";

type S = (typeof students)[number];

export const Route = createFileRoute("/admin/students/")({
  head: () => ({
    meta: [
      { title: "Students — Admin" },
      { name: "description", content: "Directory of students with progress, attendance, and analytics." },
      { property: "og:title", content: "Students — Admin" },
      { property: "og:description", content: "Student directory & insights." },
    ],
  }),
  component: StudentsPage,
});

function seed(str: string, n = 8, min = 40, max = 100) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return Array.from({ length: n }, (_, i) => {
    h = (h * 1664525 + 1013904223) >>> 0;
    return min + (h % (max - min));
  });
}

function StudentsPage() {
  const [q, setQ] = useState("");
  const [course, setCourse] = useState<string>("all");
  const [grade, setGrade] = useState<string>("all");
  const [selected, setSelected] = useState<S | null>(null);

  const filtered = useMemo(() => {
    return students.filter((s) => {
      if (q && !`${s.name} ${s.email}`.toLowerCase().includes(q.toLowerCase())) return false;
      if (course !== "all" && s.course !== course) return false;
      if (grade !== "all" && !s.grade.startsWith(grade)) return false;
      return true;
    });
  }, [q, course, grade]);

  const active = students.filter((s) => s.progress > 0 && s.progress < 100).length;
  const completed = students.filter((s) => s.progress === 100).length;
  const avgProg = Math.round(students.reduce((a, b) => a + b.progress, 0) / students.length);
  const avgAtt = Math.round(students.reduce((a, b) => a + b.attendance, 0) / students.length);

  const exportCSV = () => {
    const rows = [
      ["Name", "Email", "Course", "Progress", "Attendance", "Grade"],
      ...filtered.map((s) => [s.name, s.email, s.course, s.progress, s.attendance, s.grade]),
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url; a.download = "students.csv"; a.click(); URL.revokeObjectURL(url);
  };

  return (
    <div>
      <PageHeader
        title="Students"
        description="All learners across cohorts — search, filter, and inspect performance."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <EnrollDialog />
            <Button size="sm" variant="outline" onClick={exportCSV}><Download className="mr-1 h-4 w-4" /> Export CSV</Button>
          </div>
        }
      />


      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Students" value={students.length} icon={Users} tone="primary" hint="Across all courses" />
        <StatCard label="Active Learners" value={active} icon={TrendingUp} tone="chart-3" hint="In progress" />
        <StatCard label="Avg. Progress" value={`${avgProg}%`} icon={CheckCircle2} tone="success" hint={`${completed} completed`} />
        <StatCard label="Avg. Attendance" value={`${avgAtt}%`} icon={GraduationCap} tone="chart-5" hint="Last 30 days" />
      </div>

      <Card className="mt-6">
        <CardHeader>
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <CardTitle>Directory</CardTitle>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input placeholder="Search name or email…" value={q} onChange={(e) => setQ(e.target.value)} className="w-56 pl-8" />
              </div>
              <Select value={course} onValueChange={setCourse}>
                <SelectTrigger className="w-52"><SelectValue placeholder="Course" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All courses</SelectItem>
                  {courses.map((c) => <SelectItem key={c.id} value={c.title}>{c.title}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={grade} onValueChange={setGrade}>
                <SelectTrigger className="w-32"><SelectValue placeholder="Grade" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All grades</SelectItem>
                  <SelectItem value="A">A / A+</SelectItem>
                  <SelectItem value="B">B</SelectItem>
                  <SelectItem value="C">C</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student</TableHead>
                <TableHead>Course</TableHead>
                <TableHead className="w-56">Progress</TableHead>
                <TableHead>Attendance</TableHead>
                <TableHead>Grade</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((s) => (
                <TableRow key={s.id} className="cursor-pointer hover:bg-muted/40" onClick={() => setSelected(s)}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Avatar className="h-8 w-8"><AvatarFallback className="bg-primary/15 text-xs text-primary">{s.name.split(" ").map((n) => n[0]).join("")}</AvatarFallback></Avatar>
                      <div className="min-w-0">
                        <div className="text-sm font-medium">{s.name}</div>
                        <div className="text-xs text-muted-foreground">{s.email}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{s.course}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Progress value={s.progress} />
                      <span className="w-10 text-right text-xs">{s.progress}%</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className={s.attendance < 70 ? "text-destructive" : ""}>{s.attendance}%</span>
                  </TableCell>
                  <TableCell><Badge variant={s.grade.startsWith("A") ? "default" : "secondary"}>{s.grade}</Badge></TableCell>
                  <TableCell className="text-right">
                    <Button size="sm" variant="ghost" onClick={(e) => { e.stopPropagation(); setSelected(s); }}>
                      <Eye className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow><TableCell colSpan={6} className="py-12 text-center text-sm text-muted-foreground">No students match your filters.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <StudentDrawer student={selected} onClose={() => setSelected(null)} />
    </div>
  );
}



function StudentDrawer({ student, onClose }: { student: S | null; onClose: () => void }) {
  const navigate = useNavigate();
  const [msgOpen, setMsgOpen] = useState(false);
  const data = useMemo(() => {
    if (!student) return null;
    const s = seed(student.id, 8, 40, 100);
    return {
      weekly: Array.from({ length: 8 }, (_, i) => ({ week: `W${i + 1}`, hours: 2 + (s[i] % 8), progress: Math.min(100, i * 12 + (s[i] % 15)) })),
      quizzes: ["Fundamentals", "Hooks", "Routing", "Testing", "Deploy"].map((t, i) => ({ name: t, score: 55 + (s[i] * 7) % 45 })),
      coding: Array.from({ length: 6 }, (_, i) => ({ day: `D${i + 1}`, solved: (s[i] % 5) })),
      attendance: Array.from({ length: 8 }, (_, i) => ({ week: `W${i + 1}`, pct: 60 + (s[(i + 2) % 8] % 40) })),
      assignments: { pending: 2, submitted: 3, completed: 4, avg: 82 },
    };
  }, [student]);

  return (
    <Sheet open={!!student} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-2xl">
        {student && data && (
          <>
            <SheetHeader>
              <div className="flex items-center gap-3">
                <Avatar className="h-12 w-12"><AvatarFallback className="bg-primary/15 text-primary">{student.name.split(" ").map((n) => n[0]).join("")}</AvatarFallback></Avatar>
                <div className="min-w-0">
                  <SheetTitle>{student.name}</SheetTitle>
                  <SheetDescription>{student.email} • {student.course}</SheetDescription>
                </div>
              </div>
            </SheetHeader>

            <div className="mt-6 grid grid-cols-4 gap-3">
              <MiniKPI label="Progress" value={`${student.progress}%`} />
              <MiniKPI label="Attendance" value={`${student.attendance}%`} />
              <MiniKPI label="Grade" value={student.grade} />
              <MiniKPI label="Avg. Score" value={`${data.assignments.avg}%`} />
            </div>

            <div className="mt-6 space-y-6">
              <Section title="Weekly Engagement">
                <ResponsiveContainer width="100%" height={180}>
                  <LineChart data={data.weekly}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                    <XAxis dataKey="week" stroke="var(--color-muted-foreground)" fontSize={12} />
                    <YAxis stroke="var(--color-muted-foreground)" fontSize={12} />
                    <Tooltip contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 8 }} />
                    <Line type="monotone" dataKey="hours" stroke="var(--color-primary)" strokeWidth={2} dot={{ r: 3 }} />
                    <Line type="monotone" dataKey="progress" stroke="var(--color-chart-3)" strokeWidth={2} dot={{ r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              </Section>

              <Section title="Quiz Scores">
                <ResponsiveContainer width="100%" height={180}>
                  <BarChart data={data.quizzes}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                    <XAxis dataKey="name" stroke="var(--color-muted-foreground)" fontSize={12} />
                    <YAxis stroke="var(--color-muted-foreground)" fontSize={12} />
                    <Tooltip contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 8 }} />
                    <Bar dataKey="score" fill="var(--color-primary)" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </Section>

              <Section title="Coding Practice">
                <ResponsiveContainer width="100%" height={160}>
                  <BarChart data={data.coding}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                    <XAxis dataKey="day" stroke="var(--color-muted-foreground)" fontSize={12} />
                    <YAxis stroke="var(--color-muted-foreground)" fontSize={12} />
                    <Tooltip contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 8 }} />
                    <Bar dataKey="solved" fill="var(--color-chart-2)" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </Section>

              <Section title="Attendance Trend">
                <ResponsiveContainer width="100%" height={160}>
                  <AreaChart data={data.attendance}>
                    <defs>
                      <linearGradient id="attg" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="var(--color-chart-3)" stopOpacity={0.4} />
                        <stop offset="100%" stopColor="var(--color-chart-3)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                    <XAxis dataKey="week" stroke="var(--color-muted-foreground)" fontSize={12} />
                    <YAxis stroke="var(--color-muted-foreground)" fontSize={12} />
                    <Tooltip contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 8 }} />
                    <Area type="monotone" dataKey="pct" stroke="var(--color-chart-3)" strokeWidth={2} fill="url(#attg)" />
                  </AreaChart>
                </ResponsiveContainer>
              </Section>

              <Section title="Assignments Breakdown">
                <div className="grid grid-cols-3 gap-2 text-center">
                  <MiniKPI label="Pending" value={data.assignments.pending} tone="warning" icon={Clock} />
                  <MiniKPI label="Submitted" value={data.assignments.submitted} tone="chart-3" icon={AlertCircle} />
                  <MiniKPI label="Completed" value={data.assignments.completed} tone="success" icon={CheckCircle2} />
                </div>
              </Section>

              <div className="flex gap-2 pt-2">
                <Button className="flex-1" onClick={() => setMsgOpen(true)}><Mail className="mr-1 h-4 w-4" /> Message</Button>
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => {
                    onClose();
                    navigate({ to: "/admin/students/$studentId", params: { studentId: student.id } });
                  }}
                >
                  View Full Profile
                </Button>
              </div>
            </div>
          </>
        )}
      </SheetContent>
      {student && (
        <MessageDialog
          open={msgOpen}
          onOpenChange={setMsgOpen}
          to={{ name: student.name, email: student.email }}
          fromName="Admin"
          fromRole="admin"
        />
      )}
    </Sheet>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-2 text-sm font-semibold">{title}</div>
      {children}
    </div>
  );
}

function MiniKPI({ label, value, tone = "primary", icon: Icon }: { label: string; value: React.ReactNode; tone?: string; icon?: any }) {
  return (
    <div className="rounded-lg border p-3">
      <div className="flex items-center gap-1 text-xs text-muted-foreground">
        {Icon && <Icon className={`h-3 w-3 text-${tone}`} />}
        {label}
      </div>
      <div className="mt-1 text-lg font-semibold">{value}</div>
    </div>
  );
}

function EnrollDialog() {
  const [open, setOpen] = useState(false);
  const users = usersStore.useAll();
  const coursesList = coursesStore.useAll();
  const batches = batchesStore.useAll();
  const enrollments = enrollmentsStore.useAll();
  const studentUsers = useMemo(() => users.filter((u) => u.role === "student"), [users]);

  const [studentId, setStudentId] = useState("");
  const [studentIdInput, setStudentIdInput] = useState("");
  const [courseId, setCourseId] = useState("");
  const [batchId, setBatchId] = useState<string>("none");
  const [paymentMethod, setPaymentMethod] = useState<string>("upi");
  const [paidAmount, setPaidAmount] = useState<string>("");
  const [discountAmount, setDiscountAmount] = useState<string>("0");
  const [transactionId, setTransactionId] = useState<string>("");
  const [notes, setNotes] = useState<string>("");

  const selectedCourse = useMemo(
    () => coursesList.find((c) => c.id === courseId),
    [coursesList, courseId],
  );
  const courseBatches = useMemo(
    () => batches.filter((b) => b.courseId === courseId),
    [batches, courseId],
  );

  // Auto-fill paid amount when a course is picked
  const onCourseChange = (v: string) => {
    setCourseId(v);
    setBatchId("none");
    const c = coursesList.find((x) => x.id === v);
    if (c) setPaidAmount(String(c.price ?? 0));
  };

  const fee = selectedCourse?.price ?? 0;
  const discount = Number(discountAmount || 0);
  const payable = Math.max(0, fee - discount);
  const paid = Number(paidAmount || 0);
  const balance = Math.max(0, payable - paid);
  const paymentStatus: "paid" | "partially_paid" | "pending" =
    paid <= 0 ? "pending" : paid >= payable ? "paid" : "partially_paid";

  const reset = () => {
    setStudentId(""); setStudentIdInput(""); setCourseId(""); setBatchId("none");
    setPaymentMethod("upi"); setPaidAmount(""); setDiscountAmount("0");
    setTransactionId(""); setNotes("");
  };

  const submit = () => {
    if (!studentId || !courseId) {
      toast.error("Select a student and a course");
      return;
    }
    const exists = enrollments.find(
      (e) => e.studentId === studentId && e.courseId === courseId && e.status !== "cancelled",
    );
    if (exists) {
      toast.error("Student is already enrolled in this course");
      return;
    }
    const student = users.find((u) => u.id === studentId);
    const now = new Date().toISOString();
    const enrollmentId = `enr_${Date.now().toString(36)}`;
    enrollmentsStore.add({
      id: enrollmentId,
      tenantId: student?.tenantId ?? "lumen",
      studentId,
      courseId,
      batchId: batchId === "none" ? undefined : batchId,
      enrolledAt: now,
      enrollmentSource: "admin",
      paymentStatus,
      status: "active",
      progressPercentage: 0,
      completedLessonIds: [],
    });
    paymentsStore.add({
      id: `pay_${Date.now().toString(36)}`,
      tenantId: student?.tenantId ?? "lumen",
      studentId,
      courseId,
      enrollmentId,
      batchId: batchId === "none" ? undefined : batchId,
      courseFee: fee,
      discountAmount: discount,
      payableAmount: payable,
      paidAmount: paid,
      balanceAmount: balance,
      currency: "INR",
      paymentMethod: paymentMethod as any,
      paymentType: "offline",
      status: paymentStatus,
      transactionId: transactionId || (notes ? `NOTE:${notes}` : undefined),
      paidAt: paid > 0 ? now : undefined,
      createdAt: now,
      updatedAt: now,
    });
    toast.success(
      paymentStatus === "paid"
        ? "Student enrolled — payment recorded"
        : `Student enrolled — ${paymentStatus === "partially_paid" ? `balance ₹${balance}` : "payment pending"}`,
    );
    reset();
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) reset(); }}>
      <Button size="sm" onClick={() => setOpen(true)}>
        <UserPlus className="mr-1 h-4 w-4" /> Manual enroll
      </Button>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Enroll student & record offline payment</DialogTitle>
          <DialogDescription>
            Use this when a student pays offline (cash, UPI, bank transfer, phone). Enrollment and
            payment are recorded together.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-2">
          <div className="grid gap-2">
            <Label>Student ID</Label>
            <div className="flex gap-2">
              <Input
                placeholder="e.g. STU-26-A1B2C"
                value={studentIdInput}
                onChange={(e) => setStudentIdInput(e.target.value.toUpperCase())}
                className="font-mono"
              />
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  const code = studentIdInput.trim();
                  if (!code) { toast.error("Enter a Student ID"); return; }
                  const match = studentUsers.find((u) => u.id.toUpperCase() === code.toUpperCase());
                  if (!match) { toast.error("No student found with that ID"); return; }
                  setStudentId(match.id);
                  toast.success(`Selected ${match.name}`);
                }}
              >
                Find
              </Button>
            </div>
            {studentId && (
              <p className="text-xs text-muted-foreground">
                Selected: <span className="font-medium text-foreground">
                  {studentUsers.find((u) => u.id === studentId)?.name}
                </span> — {studentUsers.find((u) => u.id === studentId)?.email}
              </p>
            )}
            <Label className="mt-2 text-xs text-muted-foreground">Or pick from list</Label>
            <Select value={studentId} onValueChange={(v) => { setStudentId(v); setStudentIdInput(v); }}>
              <SelectTrigger><SelectValue placeholder="Choose a student" /></SelectTrigger>
              <SelectContent>
                {studentUsers.map((u) => (
                  <SelectItem key={u.id} value={u.id}>{u.id} — {u.name} — {u.email}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label>Course</Label>
            <Select value={courseId} onValueChange={onCourseChange}>
              <SelectTrigger><SelectValue placeholder="Choose a course" /></SelectTrigger>
              <SelectContent>
                {coursesList.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.title} — ₹{c.price ?? 0}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label>Batch (optional)</Label>
            <Select value={batchId} onValueChange={setBatchId} disabled={!courseId}>
              <SelectTrigger><SelectValue placeholder={courseId ? "Choose a batch" : "Select a course first"} /></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">No batch</SelectItem>
                {courseBatches.map((b) => (
                  <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="rounded-lg border p-3">
            <div className="mb-2 text-xs font-semibold uppercase text-muted-foreground">Payment</div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label>Payment method</Label>
                <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cash">Cash</SelectItem>
                    <SelectItem value="upi">UPI / PhonePe / GPay</SelectItem>
                    <SelectItem value="bank_transfer">Bank transfer</SelectItem>
                    <SelectItem value="card">Card (offline)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label>Transaction / Ref ID</Label>
                <Input value={transactionId} onChange={(e) => setTransactionId(e.target.value)} placeholder="e.g. UPI ref, receipt no." />
              </div>
              <div className="grid gap-2">
                <Label>Discount (₹)</Label>
                <Input type="number" min="0" value={discountAmount} onChange={(e) => setDiscountAmount(e.target.value)} />
              </div>
              <div className="grid gap-2">
                <Label>Amount received (₹)</Label>
                <Input type="number" min="0" value={paidAmount} onChange={(e) => setPaidAmount(e.target.value)} />
              </div>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
              <div className="rounded bg-muted/50 p-2"><div className="text-muted-foreground">Payable</div><div className="font-semibold">₹{payable}</div></div>
              <div className="rounded bg-muted/50 p-2"><div className="text-muted-foreground">Received</div><div className="font-semibold">₹{paid}</div></div>
              <div className="rounded bg-muted/50 p-2"><div className="text-muted-foreground">Balance</div><div className={`font-semibold ${balance > 0 ? "text-destructive" : ""}`}>₹{balance}</div></div>
            </div>
            <div className="mt-2 flex items-center gap-2 text-xs">
              <span className="text-muted-foreground">Status:</span>
              <Badge variant={paymentStatus === "paid" ? "default" : paymentStatus === "partially_paid" ? "secondary" : "outline"}>
                {paymentStatus.replace("_", " ")}
              </Badge>
            </div>
            <div className="mt-3 grid gap-2">
              <Label className="text-xs">Notes (optional)</Label>
              <Input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="e.g. Paid over phone on 22 Jul" />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={submit}><UserPlus className="mr-1 h-4 w-4" /> Enroll & record payment</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
