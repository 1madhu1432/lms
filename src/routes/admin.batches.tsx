import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, Trash2, Pencil } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/lms-ui";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { batches as seed, courses, trainers } from "@/data/mock";
import { toast } from "sonner";
import { AdminActionDialog } from "@/components/admin-action-dialog";

export const Route = createFileRoute("/admin/batches")({
  head: () => ({
    meta: [
      { title: "Batches — Admin" },
      { name: "description", content: "Create batches and assign students and trainers." },
      { property: "og:title", content: "Batches" },
      { property: "og:description", content: "Batch management." },
    ],
  }),
  component: B,
});

function B() {
  const [rows, setRows] = useState(seed.map((b) => ({ ...b })));
  const [dialog, setDialog] = useState<"create" | "edit" | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", course: courses[0].title, trainer: trainers[0].name, students: "0", start: new Date().toISOString().slice(0, 10) });
  const openCreate = () => {
    setActiveId(null);
    setForm({ name: "", course: courses[0].title, trainer: trainers[0].name, students: "0", start: new Date().toISOString().slice(0, 10) });
    setDialog("create");
  };
  const openEdit = (batch: (typeof rows)[number]) => {
    setActiveId(batch.id);
    setForm({ name: batch.name, course: batch.course, trainer: batch.trainer, students: String(batch.students), start: batch.start });
    setDialog("edit");
  };
  const submit = () => {
    if (!form.name.trim()) return toast.error("Batch name is required");
    const next = { name: form.name, course: form.course, trainer: form.trainer, students: Number(form.students) || 0, start: form.start };
    if (dialog === "create") {
      setRows([{ id: `b-${Date.now()}`, ...next }, ...rows]);
      toast.success("Batch created");
    }
    if (dialog === "edit" && activeId) {
      setRows(rows.map((row) => row.id === activeId ? { ...row, ...next } : row));
      toast.success("Batch updated");
    }
    setDialog(null);
  };
  return (
    <div>
      <PageHeader
        title="Batches"
        description="Group students into cohorts, assign trainers and start dates."
        actions={<Button onClick={openCreate}><Plus className="mr-1 h-4 w-4" /> Create Batch</Button>}
      />
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Batch</TableHead>
                <TableHead>Course</TableHead>
                <TableHead>Trainer</TableHead>
                <TableHead>Students</TableHead>
                <TableHead>Start Date</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((b) => (
                <TableRow key={b.id}>
                  <TableCell className="font-mono font-medium">{b.name}</TableCell>
                  <TableCell className="text-muted-foreground">{b.course}</TableCell>
                  <TableCell>{b.trainer}</TableCell>
                  <TableCell>{b.students}</TableCell>
                  <TableCell>{b.start}</TableCell>
                  <TableCell className="text-right">
                    <Button size="icon" variant="ghost" onClick={() => openEdit(b)}><Pencil className="h-4 w-4" /></Button>
                    <Button size="icon" variant="ghost" onClick={() => { setRows(rows.filter((x) => x.id !== b.id)); toast.success("Batch removed"); }}><Trash2 className="h-4 w-4" /></Button>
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
        title={dialog === "edit" ? "Edit batch" : "Create batch"}
        description="Set cohort name, course, trainer, students, and start date."
        submitLabel={dialog === "edit" ? "Save" : "Create"}
        fields={[
          { name: "name", label: "Batch name" },
          { name: "course", label: "Course", type: "select", options: courses.map((course) => ({ label: course.title, value: course.title })) },
          { name: "trainer", label: "Trainer", type: "select", options: trainers.map((trainer) => ({ label: trainer.name, value: trainer.name })) },
          { name: "students", label: "Students", type: "number" },
          { name: "start", label: "Start date", type: "date" },
        ]}
        values={form}
        onValueChange={(name, value) => setForm({ ...form, [name]: value })}
        onSubmit={submit}
      />
    </div>
  );
}
