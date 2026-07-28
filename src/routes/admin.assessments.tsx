import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/lms-ui";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { courses } from "@/data/mock";
import { toast } from "sonner";
import { AdminActionDialog } from "@/components/admin-action-dialog";

export const Route = createFileRoute("/admin/assessments")({
  head: () => ({ meta: [
    { title: "Assessments — Admin" },
    { name: "description", content: "Manage graded assessments and finals." },
    { property: "og:title", content: "Assessments" },
    { property: "og:description", content: "Admin assessment management." },
  ]}),
  component: A,
});

type Row = { id: string; title: string; course: string; type: "Midterm" | "Final" | "Practical"; weight: number; scheduled: string; status: "Scheduled" | "Live" | "Closed" };

function A() {
  const [rows, setRows] = useState<Row[]>([
    { id: "as1", title: "Full-Stack Midterm", course: "fs-react", type: "Midterm", weight: 30, scheduled: "2026-08-10", status: "Scheduled" },
    { id: "as2", title: "Full-Stack Final Project", course: "fs-react", type: "Final", weight: 50, scheduled: "2026-09-25", status: "Scheduled" },
    { id: "as3", title: "ML Capstone", course: "py-ds", type: "Final", weight: 60, scheduled: "2026-09-15", status: "Scheduled" },
    { id: "as4", title: "Design Portfolio Review", course: "ui-ux", type: "Practical", weight: 40, scheduled: "2026-08-28", status: "Live" },
  ]);
  const [dialog, setDialog] = useState<"create" | "edit" | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [form, setForm] = useState({ title: "", course: courses[0].id, type: "Midterm", weight: "30", scheduled: new Date().toISOString().slice(0, 10), status: "Scheduled" });
  const openCreate = () => {
    setActiveId(null);
    setForm({ title: "", course: courses[0].id, type: "Midterm", weight: "30", scheduled: new Date().toISOString().slice(0, 10), status: "Scheduled" });
    setDialog("create");
  };
  const openEdit = (row: Row) => {
    setActiveId(row.id);
    setForm({ title: row.title, course: row.course, type: row.type, weight: String(row.weight), scheduled: row.scheduled, status: row.status });
    setDialog("edit");
  };
  const submit = () => {
    if (!form.title.trim()) return toast.error("Assessment title is required");
    const next = { title: form.title, course: form.course, type: form.type as Row["type"], weight: Number(form.weight) || 0, scheduled: form.scheduled, status: form.status as Row["status"] };
    if (dialog === "create") {
      setRows([{ id: `as-${Date.now()}`, ...next }, ...rows]);
      toast.success("Assessment created");
    }
    if (dialog === "edit" && activeId) {
      setRows(rows.map((row) => row.id === activeId ? { ...row, ...next } : row));
      toast.success("Assessment updated");
    }
    setDialog(null);
  };

  return (
    <div>
      <PageHeader title="Assessment Management" description="Midterms, finals, and practical assessments."
        actions={<Button onClick={openCreate}><Plus className="mr-1 h-4 w-4" /> New Assessment</Button>} />
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Course</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Weight</TableHead>
                <TableHead>Scheduled</TableHead>
                <TableHead>Status</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="font-medium">{r.title}</TableCell>
                  <TableCell>{courses.find((c) => c.id === r.course)?.title}</TableCell>
                  <TableCell><Badge variant="outline">{r.type}</Badge></TableCell>
                  <TableCell>{r.weight}%</TableCell>
                  <TableCell>{r.scheduled}</TableCell>
                  <TableCell><Badge variant={r.status === "Live" ? "default" : "secondary"}>{r.status}</Badge></TableCell>
                  <TableCell className="text-right">
                    <Button size="icon" variant="ghost" onClick={() => openEdit(r)}><Pencil className="h-4 w-4" /></Button>
                    <Button size="icon" variant="ghost" onClick={() => { setRows(rows.filter((x) => x.id !== r.id)); toast.success("Assessment removed"); }}><Trash2 className="h-4 w-4" /></Button>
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
        title={dialog === "edit" ? "Edit assessment" : "New assessment"}
        description="Set course, assessment type, weight, date, and status."
        submitLabel={dialog === "edit" ? "Save" : "Create"}
        fields={[
          { name: "title", label: "Title" },
          { name: "course", label: "Course", type: "select", options: courses.map((course) => ({ label: course.title, value: course.id })) },
          { name: "type", label: "Type", type: "select", options: ["Midterm", "Final", "Practical"].map((value) => ({ label: value, value })) },
          { name: "weight", label: "Weight %", type: "number" },
          { name: "scheduled", label: "Scheduled date", type: "date" },
          { name: "status", label: "Status", type: "select", options: ["Scheduled", "Live", "Closed"].map((value) => ({ label: value, value })) },
        ]}
        values={form}
        onValueChange={(name, value) => setForm({ ...form, [name]: value })}
        onSubmit={submit}
      />
    </div>
  );
}
