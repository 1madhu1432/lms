import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Plus, Pencil, Trash2, UserCog, ArrowRight, BookOpen, GraduationCap, IndianRupee, Layers, Users } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { PageHeader, StatCard } from "@/components/lms-ui";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";
import { AdminActionDialog } from "@/components/admin-action-dialog";
import { CourseFormDialog, emptyCourseForm, courseToForm, finalPrice, type CourseFormValues } from "@/components/course-form-dialog";
import { coursesStore, batchesStore, enrollmentsStore, paymentsStore } from "@/features/_core/store";
import { useCourses, useUsersByRole } from "@/features/_core/selectors";
import type * as T from "@/features/_core/types";

export const Route = createFileRoute("/admin/courses/")({
  head: () => ({
    meta: [
      { title: "Courses — Admin" },
      { name: "description", content: "Create, edit, and assign trainers to courses." },
      { property: "og:title", content: "Courses" },
      { property: "og:description", content: "Admin course management." },
    ],
  }),
  component: CoursesPage,
});

const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function CoursesPage() {
  const courses = useCourses();
  const trainers = useUsersByRole("trainer");
  const batches = batchesStore.useAll();
  const enrollments = enrollmentsStore.useAll();
  const payments = paymentsStore.useAll();

  const [q, setQ] = useState("");
  const [courseDialog, setCourseDialog] = useState<null | "create" | "edit">(null);
  const [assignOpen, setAssignOpen] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [form, setForm] = useState<CourseFormValues>(emptyCourseForm());
  const [assignForm, setAssignForm] = useState({ batchId: "", trainerId: trainers[0]?.id ?? "" });

  const rows = useMemo(() => {
    const term = q.trim().toLowerCase();
    return courses
      .map((c) => {
        const cBatches = batches.filter((b) => b.courseId === c.id);
        const cEnr = enrollments.filter((e) => e.courseId === c.id && e.status !== "cancelled");
        const cPay = payments.filter((p) => p.courseId === c.id);
        const trainerIds = new Set(cBatches.flatMap((b) => b.trainerIds));
        const trainerNames = trainers.filter((t) => trainerIds.has(t.id)).map((t) => t.name);
        const revenue = cPay.reduce((s, p) => s + p.paidAmount, 0);
        return { course: c, batches: cBatches, students: cEnr.length, trainers: trainerNames, revenue };
      })
      .filter((r) => !term || r.course.title.toLowerCase().includes(term) || r.course.slug.toLowerCase().includes(term));
  }, [courses, batches, enrollments, payments, trainers, q]);

  const kpis = useMemo(() => {
    const active = courses.filter((c) => c.status === "published").length;
    const totalStudents = enrollments.filter((e) => e.status !== "cancelled").length;
    const totalRevenue = payments.reduce((s, p) => s + p.paidAmount, 0);
    return { total: courses.length, active, totalStudents, totalRevenue };
  }, [courses, enrollments, payments]);

  const activeCourse = courses.find((c) => c.id === activeId);

  const openCreate = () => {
    setActiveId(null);
    setForm(emptyCourseForm());
    setCourseDialog("create");
  };
  const openEdit = (c: T.Course) => {
    setActiveId(c.id);
    setForm(courseToForm(c));
    setCourseDialog("edit");
  };
  const openAssign = (c: T.Course) => {
    setActiveId(c.id);
    const cBatches = batches.filter((b) => b.courseId === c.id);
    const first = cBatches[0];
    setAssignForm({ batchId: first?.id ?? "", trainerId: first?.trainerIds[0] ?? trainers[0]?.id ?? "" });
    setAssignOpen(true);
  };

  const submitCourse = () => {
    if (!form.title.trim()) return toast.error("Title is required");
    const final = finalPrice(form.originalPrice, form.discountPercent);
    const patch: Partial<T.Course> = {
      title: form.title,
      description: form.description,
      categoryId: form.categoryId,
      durationDays: Number(form.durationDays) || 30,
      price: final,
      originalPrice: form.originalPrice || undefined,
      discountPercent: form.discountPercent || undefined,
      status: form.status,
      level: form.level,
      language: form.language,
      thumbnail: form.thumbnail,
      bannerUrl: form.bannerUrl,
      highlights: form.highlights,
      requirements: form.requirements,
      whatYouLearn: form.whatYouLearn,
      updatedAt: new Date().toISOString(),
    };
    if (courseDialog === "create") {
      const id = `c_${Date.now()}`;
      const nowIso = new Date().toISOString();
      const course: T.Course = {
        id, tenantId: "lumen", slug: slugify(form.title),
        currency: "INR", createdAt: nowIso,
        ...patch,
      } as T.Course;
      coursesStore.add(course);
      toast.success("Course created");
    } else if (activeId) {
      coursesStore.update(activeId, patch);
      toast.success("Course updated");
    }
    setCourseDialog(null);
  };

  const submitAssign = () => {
    const targetBatch = batches.find((b) => b.id === assignForm.batchId);
    if (!targetBatch || !assignForm.trainerId) return toast.error("Pick a batch and trainer");
    const ids = new Set(targetBatch.trainerIds);
    ids.add(assignForm.trainerId);
    batchesStore.update(targetBatch.id, { trainerIds: Array.from(ids) });
    toast.success("Trainer assigned to batch");
    setAssignOpen(false);
  };

  const removeCourse = (c: T.Course) => {
    const enrolled = enrollments.some((e) => e.courseId === c.id && e.status !== "cancelled");
    if (enrolled && !confirm(`${c.title} has active enrollments. Delete anyway?`)) return;
    coursesStore.remove(c.id);
    toast.success("Course deleted");
  };

  const courseBatches = activeCourse ? batches.filter((b) => b.courseId === activeCourse.id) : [];

  return (
    <div>
      <PageHeader
        title="Courses"
        description="Create and manage the course catalog. All data is shared with trainer and student portals."
        actions={<Button onClick={openCreate}><Plus className="mr-1 h-4 w-4" /> Create Course</Button>}
      />

      <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Courses" value={kpis.total} icon={BookOpen} />
        <StatCard label="Published" value={kpis.active} icon={Layers} tone="success" />
        <StatCard label="Total Enrollments" value={kpis.totalStudents} icon={GraduationCap} tone="chart-3" />
        <StatCard label="Total Revenue" value={inr(kpis.totalRevenue)} icon={IndianRupee} tone="chart-5" />
      </div>

      <div className="mb-3 flex items-center gap-2">
        <Input placeholder="Search courses…" value={q} onChange={(e) => setQ(e.target.value)} className="max-w-xs" />
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Course</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Batches</TableHead>
                <TableHead>Trainers</TableHead>
                <TableHead>Students</TableHead>
                <TableHead>Pricing</TableHead>
                <TableHead>Revenue</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map(({ course, batches: b, students, trainers: tn, revenue }) => {
                const orig = course.originalPrice ?? course.price;
                const disc = course.discountPercent ?? 0;
                return (
                  <TableRow key={course.id}>
                    <TableCell>
                      <Link to="/admin/courses/$courseId" params={{ courseId: course.id }} className="flex items-center gap-2 hover:underline">
                        {(course.thumbnail || course.bannerUrl) && (
                          <img src={course.thumbnail || course.bannerUrl} alt="" className="h-9 w-14 shrink-0 rounded object-cover" />
                        )}
                        <div className="min-w-0">
                          <div className="truncate font-medium">{course.title}</div>
                          <div className="truncate text-xs text-muted-foreground">{course.slug}</div>
                        </div>
                      </Link>
                    </TableCell>
                    <TableCell><Badge variant={course.status === "published" ? "default" : "secondary"}>{course.status}</Badge></TableCell>
                    <TableCell>{b.length}</TableCell>
                    <TableCell className="max-w-[180px] truncate text-sm">{tn.join(", ") || "—"}</TableCell>
                    <TableCell>
                      <Link to="/admin/courses/$courseId" params={{ courseId: course.id }} className="inline-flex items-center gap-1 font-medium hover:underline">
                        <Users className="h-3.5 w-3.5" /> {students}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col leading-tight">
                        <span className="font-medium">{inr(course.price)}</span>
                        {disc > 0 && orig > course.price && (
                          <span className="text-xs text-muted-foreground">
                            <span className="line-through">{inr(orig)}</span>{" "}
                            <span className="text-emerald-600">{disc}% off</span>
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{inr(revenue)}</TableCell>
                    <TableCell className="text-right">
                      <Button size="icon" variant="ghost" aria-label="Open" asChild>
                        <Link to="/admin/courses/$courseId" params={{ courseId: course.id }}><ArrowRight className="h-4 w-4" /></Link>
                      </Button>
                      <Button size="icon" variant="ghost" aria-label="Assign trainer" onClick={() => openAssign(course)}><UserCog className="h-4 w-4" /></Button>
                      <Button size="icon" variant="ghost" aria-label="Edit" onClick={() => openEdit(course)}><Pencil className="h-4 w-4" /></Button>
                      <Button size="icon" variant="ghost" aria-label="Delete" onClick={() => removeCourse(course)}><Trash2 className="h-4 w-4" /></Button>
                    </TableCell>
                  </TableRow>
                );
              })}
              {rows.length === 0 && (
                <TableRow><TableCell colSpan={8} className="py-8 text-center text-sm text-muted-foreground">No courses match your search.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <CourseFormDialog
        open={courseDialog !== null}
        onOpenChange={(o) => !o && setCourseDialog(null)}
        mode={courseDialog === "edit" ? "edit" : "create"}
        values={form}
        onChange={setForm}
        onSubmit={submitCourse}
      />

      <AdminActionDialog
        open={assignOpen}
        onOpenChange={setAssignOpen}
        title="Assign trainer to batch"
        description={activeCourse ? `Add a trainer to a batch of ${activeCourse.title}.` : ""}
        submitLabel="Save"
        fields={[
          { name: "batchId", label: "Batch", type: "select", options: courseBatches.map((b) => ({ label: `${b.name} (${b.status})`, value: b.id })) },
          { name: "trainerId", label: "Trainer", type: "select", options: trainers.map((t) => ({ label: t.name, value: t.id })) },
        ]}
        values={assignForm}
        onValueChange={(name, value) => setAssignForm({ ...assignForm, [name]: value })}
        onSubmit={submitAssign}
      />
    </div>
  );
}
