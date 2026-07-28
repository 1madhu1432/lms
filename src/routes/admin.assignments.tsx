import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { PageHeader, StatCard } from "@/components/lms-ui";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { FileText, CheckCircle2, Clock } from "lucide-react";
import { courses } from "@/data/mock";
import { toast } from "sonner";
import { AdminActionDialog } from "@/components/admin-action-dialog";

export const Route = createFileRoute("/admin/assignments")({
  head: () => ({ meta: [
    { title: "Assignments — Admin" },
    { name: "description", content: "Track and manage assignments across courses." },
    { property: "og:title", content: "Assignments" },
    { property: "og:description", content: "Admin assignment management." },
  ]}),
  component: A,
});

type Assign = { id: string; title: string; course: string; due: string; submitted: number; pending: number; graded: number };

function A() {
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [rows, setRows] = useState<Assign[]>([
    { id: "a1", title: "Build a Todo API", course: "fs-react", due: "2026-08-05", submitted: 120, pending: 42, graded: 108 },
    { id: "a2", title: "React Weather App", course: "fs-react", due: "2026-08-12", submitted: 95, pending: 67, graded: 80 },
    { id: "a3", title: "Data Cleaning Notebook", course: "py-ds", due: "2026-08-09", submitted: 78, pending: 30, graded: 70 },
    { id: "a4", title: "Design a Mobile App", course: "ui-ux", due: "2026-08-15", submitted: 45, pending: 20, graded: 38 },
  ]);
  const [dialog, setDialog] = useState<"create" | "edit" | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [form, setForm] = useState({ title: "", course: courses[0].id, due: new Date().toISOString().slice(0, 10), submitted: "0", pending: "0", graded: "0" });
  const shown = (filter === "all" ? rows : rows.filter((r) => r.course === filter)).filter((row) => row.title.toLowerCase().includes(query.toLowerCase()));
  const totals = rows.reduce((s, r) => ({ s: s.s + r.submitted, p: s.p + r.pending, g: s.g + r.graded }), { s: 0, p: 0, g: 0 });
  const openCreate = () => {
    setActiveId(null);
    setForm({ title: "", course: courses[0].id, due: new Date().toISOString().slice(0, 10), submitted: "0", pending: "0", graded: "0" });
    setDialog("create");
  };
  const openEdit = (assignment: Assign) => {
    setActiveId(assignment.id);
    setForm({ title: assignment.title, course: assignment.course, due: assignment.due, submitted: String(assignment.submitted), pending: String(assignment.pending), graded: String(assignment.graded) });
    setDialog("edit");
  };
  const submit = () => {
    if (!form.title.trim()) return toast.error("Assignment title is required");
    const next = { title: form.title, course: form.course, due: form.due, submitted: Number(form.submitted) || 0, pending: Number(form.pending) || 0, graded: Number(form.graded) || 0 };
    if (dialog === "create") {
      setRows([{ id: `a-${Date.now()}`, ...next }, ...rows]);
      toast.success("Assignment created");
    }
    if (dialog === "edit" && activeId) {
      setRows(rows.map((row) => row.id === activeId ? { ...row, ...next } : row));
      toast.success("Assignment updated");
    }
    setDialog(null);
  };

  return (
    <div>
      <PageHeader title="Assignment Management" description="Assignments across every course and cohort."
        actions={<Button onClick={openCreate}><Plus className="mr-1 h-4 w-4" /> New Assignment</Button>} />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
        <StatCard icon={FileText} label="Submitted" value={totals.s} />
        <StatCard icon={Clock} label="Pending" value={totals.p} />
        <StatCard icon={CheckCircle2} label="Graded" value={totals.g} />
      </div>
      <Card className="mb-4">
        <CardContent className="p-4 flex gap-3 items-center">
          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger className="w-64"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All courses</SelectItem>
              {courses.map((c) => <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>)}
            </SelectContent>
          </Select>
          <Input className="w-64" placeholder="Search assignments..." value={query} onChange={(event) => setQuery(event.target.value)} />
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Assignment</TableHead>
                <TableHead>Course</TableHead>
                <TableHead>Due</TableHead>
                <TableHead>Submitted</TableHead>
                <TableHead>Pending</TableHead>
                <TableHead>Graded</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {shown.map((a) => (
                <TableRow key={a.id}>
                  <TableCell className="font-medium">{a.title}</TableCell>
                  <TableCell>{courses.find((c) => c.id === a.course)?.title}</TableCell>
                  <TableCell>{a.due}</TableCell>
                  <TableCell><Badge>{a.submitted}</Badge></TableCell>
                  <TableCell><Badge variant="secondary">{a.pending}</Badge></TableCell>
                  <TableCell><Badge variant="outline">{a.graded}</Badge></TableCell>
                  <TableCell className="text-right">
                    <Button size="icon" variant="ghost" onClick={() => openEdit(a)}><Pencil className="h-4 w-4" /></Button>
                    <Button size="icon" variant="ghost" onClick={() => { setRows(rows.filter((x) => x.id !== a.id)); toast.success("Assignment removed"); }}><Trash2 className="h-4 w-4" /></Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <AdminActionDialog
        open={dialog !== null}
        onOpenChange={(open) => !open && setDialog(null)}
        title={dialog === "edit" ? "Edit assignment" : "New assignment"}
        description="Manage assignment due date and submission counts."
        submitLabel={dialog === "edit" ? "Save" : "Create"}
        fields={[
          { name: "title", label: "Title" },
          { name: "course", label: "Course", type: "select", options: courses.map((course) => ({ label: course.title, value: course.id })) },
          { name: "due", label: "Due date", type: "date" },
          { name: "submitted", label: "Submitted", type: "number" },
          { name: "pending", label: "Pending", type: "number" },
          { name: "graded", label: "Graded", type: "number" },
        ]}
        values={form}
        onValueChange={(name, value) => setForm({ ...form, [name]: value })}
        onSubmit={submit}
      />
    </div>
  );
}
