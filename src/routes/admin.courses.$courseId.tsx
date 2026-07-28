import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  ArrowLeft, GraduationCap, IndianRupee, Layers, Users, Video, CalendarClock,
  Pencil, Trash2, Plus, UserCog, CheckCircle2, XCircle, ArrowUpRight, Award,
  BookOpen, Sparkles, ListChecks, ClipboardList,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader, StatCard } from "@/components/lms-ui";
import { AdminActionDialog } from "@/components/admin-action-dialog";
import { CourseFormDialog, courseToForm, emptyCourseForm, finalPrice, type CourseFormValues } from "@/components/course-form-dialog";
import { toast } from "sonner";
import {
  useCourse, useCourseEnrollments, useCourseStudents, useCourseBatches,
  useCoursePayments, useCoursePaymentTotals, useUsersByRole,
} from "@/features/_core/selectors";
import {
  coursesStore, batchesStore, enrollmentsStore, paymentsStore,
  liveClassesStore, usersStore,
  attendanceStore, quizzesStore, attemptsStore,
  assignmentsStore, submissionsStore,
} from "@/features/_core/store";
import { codingProblems } from "@/data/mock";
import type * as T from "@/features/_core/types";

export const Route = createFileRoute("/admin/courses/$courseId")({
  head: ({ params }) => ({
    meta: [
      { title: `Course ${params.courseId} — Admin` },
      { name: "description", content: "Course overview, enrollments, batches, live classes, and payments." },
      { property: "og:title", content: "Course details" },
      { property: "og:description", content: "Admin course workspace." },
    ],
  }),
  component: CourseDetail,
});

const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;
const initials = (s: string) => s.split(" ").map((n) => n[0]).slice(0, 2).join("");
const nowIso = () => new Date().toISOString();
const uid = (p: string) => `${p}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

function CourseDetail() {
  const { courseId } = Route.useParams();
  const navigate = useNavigate();
  const course = useCourse(courseId);
  const enrollments = useCourseEnrollments(courseId);
  const students = useCourseStudents(courseId);
  const batches = useCourseBatches(courseId);
  const payments = useCoursePayments(courseId);
  const totals = useCoursePaymentTotals(courseId);
  const trainers = useUsersByRole("trainer");
  const liveClasses = liveClassesStore.useAll().filter((lc) => lc.courseId === courseId);
  const allUsers = usersStore.useAll();
  const attendance = attendanceStore.useAll().filter((a) => a.courseId === courseId);
  const courseQuizzes = quizzesStore.useAll().filter((q) => q.courseId === courseId);
  const quizIds = useMemo(() => new Set(courseQuizzes.map((q) => q.id)), [courseQuizzes]);
  const allAttempts = attemptsStore.useAll();
  const courseAssignments = assignmentsStore.useAll().filter((a) => a.courseId === courseId);
  const assignmentIds = useMemo(() => new Set(courseAssignments.map((a) => a.id)), [courseAssignments]);
  const allSubmissions = submissionsStore.useAll();
  const totalCodingProblems = codingProblems.length;
  const totalLiveClasses = liveClasses.length;

  const paidCount = enrollments.filter((e) => e.paymentStatus === "paid").length;
  const pendingCount = enrollments.filter((e) => e.paymentStatus === "pending" || e.paymentStatus === "partially_paid").length;
  const completedCount = enrollments.filter((e) => e.status === "completed").length;
  const avgProgress = enrollments.length ? Math.round(enrollments.reduce((s, e) => s + e.progressPercentage, 0) / enrollments.length) : 0;

  const trainerNames = useMemo(() => {
    const ids = new Set(batches.flatMap((b) => b.trainerIds));
    return trainers.filter((t) => ids.has(t.id));
  }, [batches, trainers]);

  // ── Course edit ──
  const [editOpen, setEditOpen] = useState(false);
  const [form, setForm] = useState<CourseFormValues>(emptyCourseForm());

  const openEdit = () => {
    if (!course) return;
    setForm(courseToForm(course));
    setEditOpen(true);
  };
  const submitEdit = () => {
    if (!course) return;
    if (!form.title.trim()) return toast.error("Title required");
    const price = finalPrice(form.originalPrice, form.discountPercent);
    coursesStore.update(course.id, {
      title: form.title, description: form.description, categoryId: form.categoryId,
      durationDays: Number(form.durationDays) || 30,
      price, originalPrice: form.originalPrice || undefined,
      discountPercent: form.discountPercent || undefined,
      status: form.status, level: form.level, language: form.language,
      thumbnail: form.thumbnail, bannerUrl: form.bannerUrl,
      highlights: form.highlights, requirements: form.requirements, whatYouLearn: form.whatYouLearn,
      updatedAt: nowIso(),
    });
    toast.success("Course updated");
    setEditOpen(false);
  };

  const removeCourse = () => {
    if (!course) return;
    if (!confirm(`Delete ${course.title}? This does not remove existing enrollments.`)) return;
    coursesStore.remove(course.id);
    toast.success("Course deleted");
    navigate({ to: "/admin/courses" });
  };

  // ── Batch CRUD ──
  const [batchDialog, setBatchDialog] = useState<null | { mode: "create" | "edit"; batch?: T.Batch }>(null);
  const [batchForm, setBatchForm] = useState<Record<string, string>>({});
  const openBatchCreate = () => {
    setBatchForm({
      name: "", code: "", trainerId: trainers[0]?.id ?? "",
      startDate: new Date().toISOString().slice(0, 10),
      endDate: new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10),
      capacity: "30", classDays: "Mon,Wed,Fri", startTime: "18:00", endTime: "20:00",
      deliveryMode: "online", status: "upcoming",
    });
    setBatchDialog({ mode: "create" });
  };
  const openBatchEdit = (b: T.Batch) => {
    setBatchForm({
      name: b.name, code: b.code, trainerId: b.trainerIds[0] ?? "",
      startDate: b.startDate.slice(0, 10), endDate: b.endDate.slice(0, 10),
      capacity: String(b.capacity), classDays: b.classDays.join(","),
      startTime: b.startTime ?? "", endTime: b.endTime ?? "",
      deliveryMode: b.deliveryMode, status: b.status,
    });
    setBatchDialog({ mode: "edit", batch: b });
  };
  const submitBatch = () => {
    if (!course) return;
    if (!batchForm.name?.trim()) return toast.error("Batch name required");
    const payload = {
      name: batchForm.name, code: batchForm.code || batchForm.name.toUpperCase().replace(/\s+/g, "-"),
      trainerIds: batchForm.trainerId ? [batchForm.trainerId] : [],
      startDate: batchForm.startDate, endDate: batchForm.endDate,
      capacity: Number(batchForm.capacity) || 30,
      classDays: batchForm.classDays.split(",").map((s) => s.trim()).filter(Boolean),
      startTime: batchForm.startTime, endTime: batchForm.endTime,
      deliveryMode: batchForm.deliveryMode as T.Batch["deliveryMode"],
      status: batchForm.status as T.BatchStatus,
    };
    if (batchDialog?.mode === "create") {
      const b: T.Batch = { id: uid("b"), tenantId: "lumen", courseId: course.id, ...payload };
      batchesStore.add(b);
      toast.success("Batch created");
    } else if (batchDialog?.batch) {
      batchesStore.update(batchDialog.batch.id, payload);
      toast.success("Batch updated");
    }
    setBatchDialog(null);
  };
  const removeBatch = (b: T.Batch) => {
    if (!confirm(`Delete batch ${b.name}?`)) return;
    batchesStore.remove(b.id);
    toast.success("Batch deleted");
  };

  // ── Live Class CRUD ──
  const [liveDialog, setLiveDialog] = useState<null | { mode: "create" | "edit"; live?: T.LiveClass }>(null);
  const [liveForm, setLiveForm] = useState<Record<string, string>>({});
  const openLiveCreate = () => {
    const b0 = batches[0];
    const now = new Date();
    const later = new Date(Date.now() + 3600e3);
    setLiveForm({
      title: "", batchId: b0?.id ?? "", trainerId: b0?.trainerIds[0] ?? trainers[0]?.id ?? "",
      meetingLink: "https://meet.example.com/",
      startDate: now.toISOString().slice(0, 10), startTime: now.toTimeString().slice(0, 5),
      endDate: later.toISOString().slice(0, 10), endTime: later.toTimeString().slice(0, 5),
      status: "scheduled",
    });
    setLiveDialog({ mode: "create" });
  };
  const openLiveEdit = (lc: T.LiveClass) => {
    const s = new Date(lc.startDateTime); const e = new Date(lc.endDateTime);
    setLiveForm({
      title: lc.title, batchId: lc.batchId, trainerId: lc.trainerId,
      meetingLink: lc.meetingLink,
      startDate: s.toISOString().slice(0, 10), startTime: s.toTimeString().slice(0, 5),
      endDate: e.toISOString().slice(0, 10), endTime: e.toTimeString().slice(0, 5),
      status: lc.status,
    });
    setLiveDialog({ mode: "edit", live: lc });
  };
  const submitLive = () => {
    if (!course) return;
    if (!liveForm.title?.trim() || !liveForm.batchId) return toast.error("Title and batch required");
    const payload = {
      title: liveForm.title, batchId: liveForm.batchId, trainerId: liveForm.trainerId,
      meetingLink: liveForm.meetingLink,
      startDateTime: new Date(`${liveForm.startDate}T${liveForm.startTime || "00:00"}`).toISOString(),
      endDateTime: new Date(`${liveForm.endDate}T${liveForm.endTime || "00:00"}`).toISOString(),
      status: liveForm.status as T.LiveClassStatus,
    };
    if (liveDialog?.mode === "create") {
      liveClassesStore.add({ id: uid("lc"), tenantId: "lumen", courseId: course.id, ...payload });
      toast.success("Live class scheduled");
    } else if (liveDialog?.live) {
      liveClassesStore.update(liveDialog.live.id, payload);
      toast.success("Live class updated");
    }
    setLiveDialog(null);
  };
  const removeLive = (lc: T.LiveClass) => {
    if (!confirm(`Delete live class "${lc.title}"?`)) return;
    liveClassesStore.remove(lc.id);
    toast.success("Live class deleted");
  };

  // ── Enrollment actions ──
  const [enrollDialog, setEnrollDialog] = useState<null | { enrollment: T.Enrollment; student: T.User }>(null);
  const [addByIdOpen, setAddByIdOpen] = useState(false);
  const [addByIdForm, setAddByIdForm] = useState<Record<string, string>>({ identifiers: "", batchId: "none", paymentStatus: "pending" });
  const [addByIdIssues, setAddByIdIssues] = useState<{ token: string; reason: string }[]>([]);
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const ID_RE = /^STU-\d{2}-[A-Z0-9]{4,}$/i;
  const classifyToken = (raw: string): { kind: "id" | "email" | "phone"; value: string } | { kind: "invalid"; reason: string } => {
    const t = raw.trim();
    if (!t) return { kind: "invalid", reason: "Empty entry" };
    if (t.includes("@")) {
      const v = t.toLowerCase();
      if (!EMAIL_RE.test(v)) return { kind: "invalid", reason: "Invalid email format" };
      if (v.length > 255) return { kind: "invalid", reason: "Email too long" };
      return { kind: "email", value: v };
    }
    if (/^stu[-_ ]?\d/i.test(t)) {
      const v = t.toUpperCase().replace(/[_\s]+/g, "-");
      if (!ID_RE.test(v)) return { kind: "invalid", reason: "Invalid Student ID (expected STU-YY-XXXXX)" };
      return { kind: "id", value: v };
    }
    const digits = t.replace(/[^\d]/g, "");
    if (!digits) return { kind: "invalid", reason: "Unrecognized entry" };
    if (digits.length < 10 || digits.length > 15) return { kind: "invalid", reason: "Mobile must be 10–15 digits" };
    return { kind: "phone", value: digits };
  };
  const submitAddById = () => {
    if (!course) return;
    setAddByIdIssues([]);
    const raw = (addByIdForm.identifiers || "").trim();
    if (!raw) { toast.error("Enter at least one Student ID, email, or mobile number"); return; }
    const batchId = (addByIdForm.batchId || "").trim();
    if (!batchId || batchId === "none") { toast.error("Select a batch"); return; }
    const paymentStatusRaw = (addByIdForm.paymentStatus || "").trim();
    if (!paymentStatusRaw || paymentStatusRaw === "none") { toast.error("Select a payment status"); return; }
    const paymentStatus = paymentStatusRaw as T.EnrollmentPaymentStatus;

    const tokens = Array.from(new Set(raw.split(/[,;\n]+/).map((t) => t.trim()).filter(Boolean)));
    const students = usersStore.getAll().filter((u) => u.role === "student");
    const enrollments = enrollmentsStore.getAll();
    const digitsOf = (s: string) => (s || "").replace(/[^\d]/g, "");
    const issues: { token: string; reason: string }[] = [];
    const seen = new Set<string>();
    let ok = 0;
    for (const tok of tokens) {
      const c = classifyToken(tok);
      if (c.kind === "invalid") { issues.push({ token: tok, reason: c.reason }); continue; }
      const user = students.find((u) => {
        if (c.kind === "id") return u.id.toUpperCase() === c.value;
        if (c.kind === "email") return (u.email || "").toLowerCase() === c.value;
        return !!u.phone && digitsOf(u.phone).endsWith(c.value);
      });
      if (!user) { issues.push({ token: tok, reason: `No student matches this ${c.kind}` }); continue; }
      if (seen.has(user.id)) { issues.push({ token: tok, reason: `Duplicate of another entry (${user.name})` }); continue; }
      seen.add(user.id);
      const dup = enrollments.find((e) => e.studentId === user.id && e.courseId === course.id && e.status !== "cancelled");
      if (dup) { issues.push({ token: tok, reason: `${user.name} is already enrolled` }); continue; }
      enrollmentsStore.add({
        id: `enr_${Date.now().toString(36)}_${ok}`,
        tenantId: user.tenantId ?? "lumen",
        studentId: user.id,
        courseId: course.id,
        batchId,
        enrolledAt: new Date().toISOString(),
        enrollmentSource: "admin",
        paymentStatus,
        status: "active",
        progressPercentage: 0,
        completedLessonIds: [],
      });
      ok++;
    }
    setAddByIdIssues(issues);
    if (ok) toast.success(`Enrolled ${ok} student${ok > 1 ? "s" : ""}`);
    if (issues.length) toast.error(`${issues.length} entr${issues.length > 1 ? "ies" : "y"} could not be enrolled`);
    if (ok && issues.length === 0) setAddByIdOpen(false);
  };
  const [enrollForm, setEnrollForm] = useState<Record<string, string>>({});
  const openEnrollEdit = (row: { enrollment: T.Enrollment; student: T.User }) => {
    setEnrollForm({
      batchId: row.enrollment.batchId ?? "",
      status: row.enrollment.status,
      paymentStatus: row.enrollment.paymentStatus,
      progressPercentage: String(row.enrollment.progressPercentage),
    });
    setEnrollDialog(row);
  };
  const submitEnroll = () => {
    if (!enrollDialog) return;
    enrollmentsStore.update(enrollDialog.enrollment.id, {
      batchId: enrollForm.batchId || undefined,
      status: enrollForm.status as T.EnrollmentStatus,
      paymentStatus: enrollForm.paymentStatus as T.EnrollmentPaymentStatus,
      progressPercentage: Math.max(0, Math.min(100, Number(enrollForm.progressPercentage) || 0)),
    });
    toast.success("Enrollment updated");
    setEnrollDialog(null);
  };
  const removeEnrollment = (en: T.Enrollment, name: string) => {
    if (!confirm(`Remove ${name} from this course?`)) return;
    enrollmentsStore.update(en.id, { status: "cancelled" });
    toast.success("Enrollment cancelled");
  };
  const markCompleted = (en: T.Enrollment) => {
    enrollmentsStore.update(en.id, { status: "completed", progressPercentage: 100 });
    toast.success("Marked as completed");
  };

  // ── Payment actions ──
  const [payDialog, setPayDialog] = useState(false);
  const [payForm, setPayForm] = useState<Record<string, string>>({});
  const openRecordPayment = () => {
    setPayForm({
      studentId: students[0]?.student.id ?? "",
      amount: String(course?.price ?? 0),
      paymentMethod: "upi", paymentType: "full",
    });
    setPayDialog(true);
  };
  const submitPayment = () => {
    if (!course) return;
    const student = students.find((s) => s.student.id === payForm.studentId);
    if (!student) return toast.error("Pick a student");
    const amt = Number(payForm.amount) || 0;
    const en = student.enrollment;
    const p: T.Payment = {
      id: uid("pay"), tenantId: "lumen",
      studentId: en.studentId, courseId: course.id, enrollmentId: en.id, batchId: en.batchId,
      courseFee: course.price, discountAmount: 0,
      payableAmount: amt, paidAmount: amt, balanceAmount: 0,
      currency: "INR",
      paymentMethod: payForm.paymentMethod as T.Payment["paymentMethod"],
      paymentType: payForm.paymentType as T.Payment["paymentType"],
      status: "paid",
      transactionId: `TXN${Date.now()}`, paidAt: nowIso(),
      createdAt: nowIso(), updatedAt: nowIso(),
    };
    paymentsStore.add(p);
    enrollmentsStore.update(en.id, { paymentStatus: "paid" });
    toast.success(`Recorded ${inr(amt)} from ${student.student.name}`);
    setPayDialog(false);
  };
  const refundPayment = (p: T.Payment) => {
    if (!confirm(`Refund ${inr(p.paidAmount)}?`)) return;
    paymentsStore.update(p.id, { status: "refunded", updatedAt: nowIso() });
    enrollmentsStore.update(p.enrollmentId, { paymentStatus: "refunded" });
    toast.success("Payment refunded");
  };

  if (!course) {
    return (
      <div>
        <PageHeader title="Course not found" description="This course no longer exists." />
        <Button variant="outline" asChild><Link to="/admin/courses"><ArrowLeft className="mr-1 h-4 w-4" /> Back to courses</Link></Button>
      </div>
    );
  }

  const orig = course.originalPrice ?? course.price;
  const disc = course.discountPercent ?? 0;

  return (
    <div>
      <div className="mb-4">
        <Button variant="ghost" size="sm" asChild><Link to="/admin/courses"><ArrowLeft className="mr-1 h-4 w-4" /> All courses</Link></Button>
      </div>

      {/* Hero */}
      <Card className="mb-6 overflow-hidden">
        {course.bannerUrl && (
          <div className="relative h-40 w-full sm:h-56">
            <img src={course.bannerUrl} alt="" className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/40 to-transparent" />
          </div>
        )}
        <CardContent className={`grid gap-4 ${course.bannerUrl ? "-mt-10 relative" : ""} sm:grid-cols-[1fr_auto]`}>
          <div>
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <Badge variant={course.status === "published" ? "default" : "secondary"}>{course.status}</Badge>
              {course.level && <Badge variant="outline" className="capitalize">{course.level}</Badge>}
              {course.language && <Badge variant="outline">{course.language}</Badge>}
              <Badge variant="outline">{course.durationDays} days</Badge>
              <Badge variant="outline" className="font-mono text-xs">{course.slug}</Badge>
            </div>
            <h1 className="text-2xl font-semibold sm:text-3xl">{course.title}</h1>
            <p className="mt-1 max-w-3xl text-sm text-muted-foreground">{course.description}</p>
            <div className="mt-3 flex items-baseline gap-3">
              <div className="text-2xl font-semibold">{inr(course.price)}</div>
              {disc > 0 && orig > course.price && (
                <>
                  <div className="text-sm text-muted-foreground line-through">{inr(orig)}</div>
                  <Badge className="bg-emerald-600 hover:bg-emerald-600">{disc}% OFF</Badge>
                </>
              )}
            </div>
          </div>
          <div className="flex flex-wrap gap-2 sm:justify-end">
            <Button variant="outline" size="sm" onClick={openEdit}><Pencil className="mr-1 h-4 w-4" /> Edit</Button>
            <Button variant="outline" size="sm" onClick={removeCourse}><Trash2 className="mr-1 h-4 w-4" /> Delete</Button>
          </div>
        </CardContent>
      </Card>

      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Enrollments" value={enrollments.length} hint={`${completedCount} completed`} icon={GraduationCap} />
        <StatCard label="Active Batches" value={batches.filter((b) => b.status === "active").length} hint={`${batches.length} total`} icon={Layers} tone="chart-3" />
        <StatCard label="Revenue Collected" value={inr(totals.collected)} hint={`${inr(totals.pending)} pending`} icon={IndianRupee} tone="success" />
        <StatCard label="Avg. Progress" value={`${avgProgress}%`} hint={`${paidCount} paid • ${pendingCount} due`} icon={Video} tone="chart-5" />
      </div>

      <Tabs defaultValue="overview">
        <TabsList className="flex-wrap">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="content">Content</TabsTrigger>
          <TabsTrigger value="students">Students ({students.length})</TabsTrigger>
          <TabsTrigger value="batches">Batches ({batches.length})</TabsTrigger>
          <TabsTrigger value="live">Live ({liveClasses.length})</TabsTrigger>
          <TabsTrigger value="payments">Payments ({payments.length})</TabsTrigger>
        </TabsList>

        {/* Overview */}
        <TabsContent value="overview" className="mt-4 grid gap-4 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader><CardTitle className="text-base">Course details</CardTitle></CardHeader>
            <CardContent className="space-y-3 text-sm">
              <Row label="Slug" value={course.slug} />
              <Row label="Category" value={course.categoryId} />
              <Row label="Duration" value={`${course.durationDays} days`} />
              <Row label="Level" value={<span className="capitalize">{course.level ?? "—"}</span>} />
              <Row label="Language" value={course.language ?? "—"} />
              <Row label="Price" value={inr(course.price)} />
              <Row label="Original" value={inr(orig)} />
              <Row label="Discount" value={`${disc}%`} />
              <Row label="Created" value={new Date(course.createdAt).toLocaleDateString()} />
              <Row label="Updated" value={new Date(course.updatedAt).toLocaleDateString()} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-base">Trainers</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {trainerNames.length === 0 && <div className="text-sm text-muted-foreground">No trainers assigned to any batch.</div>}
              {trainerNames.map((t) => (
                <div key={t.id} className="flex items-center gap-2 rounded-md border p-2 text-sm">
                  <Avatar className="h-8 w-8"><AvatarFallback className="bg-primary/15 text-xs text-primary">{initials(t.name)}</AvatarFallback></Avatar>
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-medium">{t.name}</div>
                    <div className="truncate text-xs text-muted-foreground">{t.email}</div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
          <Card className="lg:col-span-3">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2"><CalendarClock className="h-4 w-4" /> Recent live classes</CardTitle>
              <Button size="sm" variant="outline" onClick={openLiveCreate}><Plus className="mr-1 h-4 w-4" /> Schedule</Button>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader><TableRow><TableHead>Title</TableHead><TableHead>Batch</TableHead><TableHead>Trainer</TableHead><TableHead>When</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
                <TableBody>
                  {liveClasses.length === 0 && (
                    <TableRow><TableCell colSpan={5} className="py-6 text-center text-sm text-muted-foreground">No live classes yet.</TableCell></TableRow>
                  )}
                  {liveClasses.slice(0, 5).map((lc) => {
                    const b = batches.find((x) => x.id === lc.batchId);
                    const t = allUsers.find((u) => u.id === lc.trainerId);
                    return (
                      <TableRow key={lc.id}>
                        <TableCell className="font-medium">{lc.title}</TableCell>
                        <TableCell>{b?.name ?? "—"}</TableCell>
                        <TableCell>{t?.name ?? "—"}</TableCell>
                        <TableCell>{new Date(lc.startDateTime).toLocaleString()}</TableCell>
                        <TableCell><Badge variant="secondary">{lc.status}</Badge></TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Content */}
        <TabsContent value="content" className="mt-4 grid gap-4 md:grid-cols-3">
          <ContentList title="What you'll learn" icon={Sparkles} items={course.whatYouLearn ?? []} empty="No learning outcomes yet — click Edit to add." />
          <ContentList title="Highlights" icon={Award} items={course.highlights ?? []} empty="No highlights yet." />
          <ContentList title="Requirements" icon={ListChecks} items={course.requirements ?? []} empty="No requirements listed." />
          <Card className="md:col-span-3">
            <CardHeader><CardTitle className="text-base flex items-center gap-2"><BookOpen className="h-4 w-4" /> Curriculum snapshot</CardTitle></CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-3 text-sm">
              <SnapBox icon={CalendarClock} label="Live classes" value={totalLiveClasses} />
              <SnapBox icon={ClipboardList} label="Assignments" value={courseAssignments.length} />
              <SnapBox icon={GraduationCap} label="Quizzes" value={courseQuizzes.length} />
            </CardContent>
          </Card>
        </TabsContent>

        {/* Students */}
        <TabsContent value="students" className="mt-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="text-xs text-muted-foreground">
              Attendance from live-class records • Quiz attempts • Assignment submissions • Coding progress across {totalCodingProblems} practice problems.
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={() => { setAddByIdForm({ identifiers: "", batchId: "none", paymentStatus: "pending" }); setAddByIdIssues([]); setAddByIdOpen(true); }}>
                <UserCog className="mr-1 h-4 w-4" /> Enroll students
              </Button>
              <Button size="sm" variant="outline" onClick={openRecordPayment}><Plus className="mr-1 h-4 w-4" /> Record payment</Button>
            </div>
          </div>
          <Card>
            <CardContent className="p-0 overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>Batch</TableHead>
                    <TableHead>Payment</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="w-56">Progress</TableHead>
                    <TableHead>Attendance</TableHead>
                    <TableHead>Quizzes</TableHead>
                    <TableHead>Assignments</TableHead>
                    <TableHead>Coding</TableHead>
                    <TableHead>Enrolled</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {students.length === 0 && (
                    <TableRow><TableCell colSpan={11} className="py-8 text-center text-sm text-muted-foreground">No students enrolled yet.</TableCell></TableRow>
                  )}
                  {students.map(({ enrollment, student }) => {
                    const b = batches.find((x) => x.id === enrollment.batchId);
                    const stAttendance = attendance.filter((a) => a.studentId === student.id);
                    const attended = stAttendance.filter((a) => a.status === "present" || a.status === "late").length;
                    const attendanceDenom = stAttendance.length || totalLiveClasses;
                    const attendancePct = attendanceDenom ? Math.round((attended / attendanceDenom) * 100) : 0;
                    const stAttempts = allAttempts.filter((at) => at.studentId === student.id && quizIds.has(at.quizId));
                    const quizTaken = new Set(stAttempts.map((a) => a.quizId)).size;
                    const quizAvg = stAttempts.length
                      ? Math.round(stAttempts.reduce((s, a) => s + (a.total ? (a.score / a.total) * 100 : 0), 0) / stAttempts.length)
                      : 0;
                    const stSubs = allSubmissions.filter((s) => s.studentId === student.id && assignmentIds.has(s.assignmentId));
                    const submitted = new Set(stSubs.map((s) => s.assignmentId)).size;
                    const codingSolved = Math.round((enrollment.progressPercentage / 100) * totalCodingProblems);
                    const tone = (pct: number) => pct >= 75 ? "text-emerald-600" : pct >= 40 ? "text-amber-600" : "text-red-600";
                    return (
                      <TableRow key={enrollment.id}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Avatar className="h-8 w-8"><AvatarFallback className="bg-primary/15 text-xs text-primary">{initials(student.name)}</AvatarFallback></Avatar>
                            <div className="min-w-0">
                              <Link to="/admin/students/$studentId" params={{ studentId: student.id }} className="truncate text-sm font-medium hover:underline">{student.name}</Link>
                              <div className="truncate text-xs text-muted-foreground">{student.email}</div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>{b?.name ?? <span className="text-muted-foreground">Unassigned</span>}</TableCell>
                        <TableCell><Badge variant={enrollment.paymentStatus === "paid" ? "default" : "secondary"}>{enrollment.paymentStatus}</Badge></TableCell>
                        <TableCell><Badge variant="outline">{enrollment.status}</Badge></TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Progress value={enrollment.progressPercentage} className="w-full" />
                            <span className="w-10 text-right text-xs">{enrollment.progressPercentage}%</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col leading-tight">
                            <span className={`text-sm font-medium ${tone(attendancePct)}`}>{attendancePct}%</span>
                            <span className="text-xs text-muted-foreground">{attended}/{attendanceDenom}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          {courseQuizzes.length === 0 ? <span className="text-xs text-muted-foreground">—</span> : (
                            <div className="flex flex-col leading-tight">
                              <span className="text-sm font-medium">{quizTaken}/{courseQuizzes.length}</span>
                              <span className={`text-xs ${tone(quizAvg)}`}>avg {quizAvg}%</span>
                            </div>
                          )}
                        </TableCell>
                        <TableCell>
                          {courseAssignments.length === 0 ? <span className="text-xs text-muted-foreground">—</span> : (
                            <div className="flex flex-col leading-tight">
                              <span className="text-sm font-medium">{submitted}/{courseAssignments.length}</span>
                              <span className={`text-xs ${submitted === courseAssignments.length ? "text-emerald-600" : "text-muted-foreground"}`}>
                                {submitted === courseAssignments.length ? "complete" : `${courseAssignments.length - submitted} pending`}
                              </span>
                            </div>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col leading-tight">
                            <span className="text-sm font-medium">{codingSolved}/{totalCodingProblems}</span>
                            <span className={`text-xs ${tone(totalCodingProblems ? (codingSolved / totalCodingProblems) * 100 : 0)}`}>
                              {totalCodingProblems ? Math.round((codingSolved / totalCodingProblems) * 100) : 0}%
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">{new Date(enrollment.enrolledAt).toLocaleDateString()}</TableCell>
                        <TableCell className="text-right">
                          <Button size="icon" variant="ghost" aria-label="Manage" onClick={() => openEnrollEdit({ enrollment, student })}><UserCog className="h-4 w-4" /></Button>
                          {enrollment.status !== "completed" && (
                            <Button size="icon" variant="ghost" aria-label="Mark completed" onClick={() => markCompleted(enrollment)}><CheckCircle2 className="h-4 w-4 text-emerald-600" /></Button>
                          )}
                          <Button size="icon" variant="ghost" aria-label="Cancel" onClick={() => removeEnrollment(enrollment, student.name)}><XCircle className="h-4 w-4 text-red-600" /></Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Batches */}
        <TabsContent value="batches" className="mt-4 space-y-3">
          <div className="flex justify-end">
            <Button size="sm" onClick={openBatchCreate}><Plus className="mr-1 h-4 w-4" /> New batch</Button>
          </div>
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Batch</TableHead>
                    <TableHead>Code</TableHead>
                    <TableHead>Trainers</TableHead>
                    <TableHead>Schedule</TableHead>
                    <TableHead>Capacity</TableHead>
                    <TableHead>Enrolled</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {batches.length === 0 && (
                    <TableRow><TableCell colSpan={8} className="py-8 text-center text-sm text-muted-foreground">No batches for this course.</TableCell></TableRow>
                  )}
                  {batches.map((b) => {
                    const bEnrolled = enrollments.filter((e) => e.batchId === b.id).length;
                    const bTrainers = trainers.filter((t) => b.trainerIds.includes(t.id)).map((t) => t.name).join(", ");
                    return (
                      <TableRow key={b.id}>
                        <TableCell className="font-medium">{b.name}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">{b.code}</TableCell>
                        <TableCell>{bTrainers || "—"}</TableCell>
                        <TableCell className="text-sm">{b.classDays.join(", ")} • {b.startTime}–{b.endTime}</TableCell>
                        <TableCell>{b.capacity}</TableCell>
                        <TableCell>{bEnrolled}</TableCell>
                        <TableCell><Badge variant={b.status === "active" ? "default" : "secondary"}>{b.status}</Badge></TableCell>
                        <TableCell className="text-right">
                          <Button size="icon" variant="ghost" aria-label="Edit" onClick={() => openBatchEdit(b)}><Pencil className="h-4 w-4" /></Button>
                          <Button size="icon" variant="ghost" aria-label="Delete" onClick={() => removeBatch(b)}><Trash2 className="h-4 w-4" /></Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Live classes */}
        <TabsContent value="live" className="mt-4 space-y-3">
          <div className="flex justify-end">
            <Button size="sm" onClick={openLiveCreate}><Plus className="mr-1 h-4 w-4" /> Schedule live class</Button>
          </div>
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Batch</TableHead>
                    <TableHead>Trainer</TableHead>
                    <TableHead>Start</TableHead>
                    <TableHead>End</TableHead>
                    <TableHead>Meeting</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {liveClasses.length === 0 && (
                    <TableRow><TableCell colSpan={8} className="py-8 text-center text-sm text-muted-foreground">No live classes yet.</TableCell></TableRow>
                  )}
                  {liveClasses.map((lc) => {
                    const b = batches.find((x) => x.id === lc.batchId);
                    const t = allUsers.find((u) => u.id === lc.trainerId);
                    return (
                      <TableRow key={lc.id}>
                        <TableCell className="font-medium">{lc.title}</TableCell>
                        <TableCell>{b?.name ?? "—"}</TableCell>
                        <TableCell>{t?.name ?? "—"}</TableCell>
                        <TableCell className="text-sm">{new Date(lc.startDateTime).toLocaleString()}</TableCell>
                        <TableCell className="text-sm">{new Date(lc.endDateTime).toLocaleString()}</TableCell>
                        <TableCell>
                          {lc.meetingLink ? (
                            <a href={lc.meetingLink} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-primary hover:underline">
                              Join <ArrowUpRight className="h-3 w-3" />
                            </a>
                          ) : "—"}
                        </TableCell>
                        <TableCell><Badge variant="secondary">{lc.status}</Badge></TableCell>
                        <TableCell className="text-right">
                          <Button size="icon" variant="ghost" aria-label="Edit" onClick={() => openLiveEdit(lc)}><Pencil className="h-4 w-4" /></Button>
                          <Button size="icon" variant="ghost" aria-label="Delete" onClick={() => removeLive(lc)}><Trash2 className="h-4 w-4" /></Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Payments */}
        <TabsContent value="payments" className="mt-4 space-y-4">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Collected" value={inr(totals.collected)} icon={IndianRupee} tone="success" />
            <StatCard label="Pending" value={inr(totals.pending)} icon={IndianRupee} tone="warning" />
            <StatCard label="Discounts" value={inr(totals.discount)} icon={IndianRupee} tone="chart-3" />
            <StatCard label="Refunded" value={inr(totals.refunded)} icon={IndianRupee} tone="chart-5" />
          </div>
          <div className="flex justify-end">
            <Button size="sm" onClick={openRecordPayment}><Plus className="mr-1 h-4 w-4" /> Record payment</Button>
          </div>
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>Method</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Payable</TableHead>
                    <TableHead>Paid</TableHead>
                    <TableHead>Balance</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {payments.length === 0 && (
                    <TableRow><TableCell colSpan={9} className="py-8 text-center text-sm text-muted-foreground">No payments recorded.</TableCell></TableRow>
                  )}
                  {payments.map((p) => {
                    const s = allUsers.find((u) => u.id === p.studentId);
                    return (
                      <TableRow key={p.id}>
                        <TableCell className="text-sm">{s?.name ?? p.studentId}</TableCell>
                        <TableCell className="text-xs uppercase text-muted-foreground">{p.paymentMethod.replace("_", " ")}</TableCell>
                        <TableCell><Badge variant="outline">{p.paymentType}</Badge></TableCell>
                        <TableCell>{inr(p.payableAmount)}</TableCell>
                        <TableCell>{inr(p.paidAmount)}</TableCell>
                        <TableCell>{inr(p.balanceAmount)}</TableCell>
                        <TableCell><Badge variant={p.status === "paid" ? "default" : "secondary"}>{p.status}</Badge></TableCell>
                        <TableCell className="text-sm text-muted-foreground">{new Date(p.createdAt).toLocaleDateString()}</TableCell>
                        <TableCell className="text-right">
                          {p.status === "paid" && (
                            <Button size="sm" variant="ghost" onClick={() => refundPayment(p)}>Refund</Button>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Dialogs */}
      <CourseFormDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        mode="edit"
        values={form}
        onChange={setForm}
        onSubmit={submitEdit}
      />

      <AdminActionDialog
        open={batchDialog !== null}
        onOpenChange={(o) => !o && setBatchDialog(null)}
        title={batchDialog?.mode === "edit" ? "Edit batch" : "New batch"}
        submitLabel="Save"
        fields={[
          { name: "name", label: "Batch name" },
          { name: "code", label: "Code" },
          { name: "trainerId", label: "Lead trainer", type: "select", options: trainers.map((t) => ({ label: t.name, value: t.id })) },
          { name: "startDate", label: "Start date", type: "date" },
          { name: "endDate", label: "End date", type: "date" },
          { name: "capacity", label: "Capacity", type: "number" },
          { name: "classDays", label: "Class days (comma sep)" },
          { name: "startTime", label: "Start time" },
          { name: "endTime", label: "End time" },
          { name: "deliveryMode", label: "Delivery", type: "select", options: [
            { label: "Online", value: "online" }, { label: "Offline", value: "offline" }, { label: "Hybrid", value: "hybrid" },
          ] },
          { name: "status", label: "Status", type: "select", options: [
            { label: "Upcoming", value: "upcoming" }, { label: "Active", value: "active" },
            { label: "Completed", value: "completed" }, { label: "Cancelled", value: "cancelled" },
          ] },
        ]}
        values={batchForm}
        onValueChange={(n, v) => setBatchForm({ ...batchForm, [n]: v })}
        onSubmit={submitBatch}
      />

      <AdminActionDialog
        open={liveDialog !== null}
        onOpenChange={(o) => !o && setLiveDialog(null)}
        title={liveDialog?.mode === "edit" ? "Edit live class" : "Schedule live class"}
        submitLabel="Save"
        fields={[
          { name: "title", label: "Title" },
          { name: "batchId", label: "Batch", type: "select", options: batches.map((b) => ({ label: b.name, value: b.id })) },
          { name: "trainerId", label: "Trainer", type: "select", options: trainers.map((t) => ({ label: t.name, value: t.id })) },
          { name: "meetingLink", label: "Meeting link" },
          { name: "startDate", label: "Start date", type: "date" },
          { name: "startTime", label: "Start time", type: "time" },
          { name: "endDate", label: "End date", type: "date" },
          { name: "endTime", label: "End time", type: "time" },
          { name: "status", label: "Status", type: "select", options: [
            { label: "Scheduled", value: "scheduled" }, { label: "Live", value: "live" },
            { label: "Completed", value: "completed" }, { label: "Cancelled", value: "cancelled" },
          ] },
        ]}
        values={liveForm}
        onValueChange={(n, v) => setLiveForm({ ...liveForm, [n]: v })}
        onSubmit={submitLive}
      />

      <AdminActionDialog
        open={addByIdOpen}
        onOpenChange={setAddByIdOpen}
        title={`Enroll students in ${course.title}`}
        description="Enter Student IDs, emails, or mobile numbers — one per line or comma-separated for bulk enroll."
        submitLabel="Enroll"
        fields={[
          { name: "identifiers", label: "Student ID / Email / Mobile *", type: "textarea", placeholder: "STU-26-A1B2C\nstudent@lms.dev\n+91 98765 43210" },
          { name: "batchId", label: "Batch *", type: "select", options: [{ label: "Select batch", value: "none" }, ...batches.map((b) => ({ label: b.name, value: b.id }))] },
          { name: "paymentStatus", label: "Payment status *", type: "select", options: [
            { label: "Select payment status", value: "none" }, { label: "Pending", value: "pending" },
            { label: "Paid", value: "paid" }, { label: "Partially paid", value: "partially_paid" },
          ] },
        ]}
        values={addByIdForm}
        onValueChange={(n, v) => setAddByIdForm({ ...addByIdForm, [n]: v })}
        onSubmit={submitAddById}
        extraContent={addByIdIssues.length > 0 ? (
          <div className="rounded-md border border-destructive/40 bg-destructive/5 p-3 text-sm">
            <div className="mb-2 font-medium text-destructive">{addByIdIssues.length} entr{addByIdIssues.length > 1 ? "ies" : "y"} need attention</div>
            <ul className="max-h-40 space-y-1 overflow-y-auto pr-1">
              {addByIdIssues.map((it, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-0.5 text-destructive">•</span>
                  <span className="font-mono text-xs">{it.token}</span>
                  <span className="text-muted-foreground">— {it.reason}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      />

      <AdminActionDialog
        open={enrollDialog !== null}
        onOpenChange={(o) => !o && setEnrollDialog(null)}
        title={enrollDialog ? `Manage ${enrollDialog.student.name}` : ""}
        submitLabel="Save"
        fields={[
          { name: "batchId", label: "Batch", type: "select", options: [{ label: "Unassigned", value: "" }, ...batches.map((b) => ({ label: b.name, value: b.id }))] },
          { name: "status", label: "Status", type: "select", options: [
            { label: "Active", value: "active" }, { label: "Completed", value: "completed" },
            { label: "Suspended", value: "suspended" }, { label: "Cancelled", value: "cancelled" },
          ] },
          { name: "paymentStatus", label: "Payment status", type: "select", options: [
            { label: "Paid", value: "paid" }, { label: "Pending", value: "pending" },
            { label: "Partially paid", value: "partially_paid" }, { label: "Failed", value: "failed" },
            { label: "Refunded", value: "refunded" },
          ] },
          { name: "progressPercentage", label: "Progress %", type: "number" },
        ]}
        values={enrollForm}
        onValueChange={(n, v) => setEnrollForm({ ...enrollForm, [n]: v })}
        onSubmit={submitEnroll}
      />

      <AdminActionDialog
        open={payDialog}
        onOpenChange={setPayDialog}
        title="Record payment"
        submitLabel="Record"
        fields={[
          { name: "studentId", label: "Student", type: "select", options: students.map((s) => ({ label: s.student.name, value: s.student.id })) },
          { name: "amount", label: "Amount (INR)", type: "number" },
          { name: "paymentMethod", label: "Method", type: "select", options: [
            { label: "UPI", value: "upi" }, { label: "Card", value: "card" },
            { label: "Net banking", value: "net_banking" }, { label: "Cash", value: "cash" },
            { label: "Bank transfer", value: "bank_transfer" }, { label: "Razorpay (demo)", value: "demo_razorpay" },
          ] },
          { name: "paymentType", label: "Type", type: "select", options: [
            { label: "Full", value: "full" }, { label: "Installment", value: "installment" }, { label: "Offline", value: "offline" },
          ] },
        ]}
        values={payForm}
        onValueChange={(n, v) => setPayForm({ ...payForm, [n]: v })}
        onSubmit={submitPayment}
      />

      <div className="mt-6 flex items-center gap-2 text-sm text-muted-foreground">
        <Users className="h-4 w-4" /> This view mirrors the same store used by trainer and student portals.
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b py-1 last:border-b-0">
      <div className="text-xs uppercase tracking-wide text-muted-foreground">{label}</div>
      <div className="text-sm">{value}</div>
    </div>
  );
}

function ContentList({ title, icon: Icon, items, empty }: { title: string; icon: React.ComponentType<{ className?: string }>; items: string[]; empty: string }) {
  return (
    <Card>
      <CardHeader><CardTitle className="text-base flex items-center gap-2"><Icon className="h-4 w-4" /> {title}</CardTitle></CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <div className="text-sm text-muted-foreground">{empty}</div>
        ) : (
          <ul className="space-y-1.5 text-sm">
            {items.map((v, i) => (
              <li key={i} className="flex gap-2"><span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />{v}</li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

function SnapBox({ icon: Icon, label, value }: { icon: React.ComponentType<{ className?: string }>; label: string; value: number }) {
  return (
    <div className="flex items-center gap-3 rounded-md border p-3">
      <div className="rounded-md bg-primary/10 p-2 text-primary"><Icon className="h-4 w-4" /></div>
      <div>
        <div className="text-xs text-muted-foreground">{label}</div>
        <div className="text-lg font-semibold">{value}</div>
      </div>
    </div>
  );
}
