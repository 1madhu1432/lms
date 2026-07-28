import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, Code2, Pencil, Trash2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/lms-ui";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AdminActionDialog } from "@/components/admin-action-dialog";
import { assignments, students, courses } from "@/data/mock";
import { toast } from "sonner";

export const Route = createFileRoute("/trainer/assignments")({
  head: () => ({
    meta: [
      { title: "Assignments — Trainer" },
      { name: "description", content: "Create and grade coding and text assignments." },
      { property: "og:title", content: "Assignments" },
      { property: "og:description", content: "Assignments." },
    ],
  }),
  component: A,
});

type AssignRow = {
  id: string;
  title: string;
  course: string;
  day: number;
  due: string;
  marks: number;
  type: "text" | "coding";
};

function A() {
  const [rows, setRows] = useState<AssignRow[]>(
    assignments.map((a) => {
      const courseTitle = courses.find((c) => c.id === a.courseId)?.title ?? courses[0].title;
      return {
        id: a.id, title: a.title, course: courseTitle, day: a.day ?? 1,
        due: a.due ?? new Date().toISOString().slice(0, 10),
        marks: a.marks ?? 100,
        type: (a as { type?: "text" | "coding" }).type ?? "coding",
      };
    })
  );
  const [dialog, setDialog] = useState<"create" | "edit" | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const today = new Date().toISOString().slice(0, 10);
  const [form, setForm] = useState({ title: "", course: courses[0].title, day: "1", due: today, marks: "100", type: "coding" });

  const openCreate = () => {
    setActiveId(null);
    setForm({ title: "", course: courses[0].title, day: "1", due: today, marks: "100", type: "coding" });
    setDialog("create");
  };
  const openEdit = (r: AssignRow) => {
    setActiveId(r.id);
    setForm({ title: r.title, course: r.course, day: String(r.day), due: r.due, marks: String(r.marks), type: r.type });
    setDialog("edit");
  };
  const submit = () => {
    if (!form.title.trim()) return toast.error("Title required");
    const base = { title: form.title, course: form.course, day: Number(form.day) || 1, due: form.due, marks: Number(form.marks) || 0, type: form.type as "text" | "coding" };
    if (dialog === "create") {
      setRows([{ id: `a-${Date.now()}`, ...base }, ...rows]);
      toast.success("Assignment created");
    }
    if (dialog === "edit" && activeId) {
      setRows(rows.map((r) => r.id === activeId ? { ...r, ...base } : r));
      toast.success("Assignment updated");
    }
    setDialog(null);
  };
  const del = (id: string) => { setRows(rows.filter((r) => r.id !== id)); toast.success("Assignment removed"); };

  return (
    <div>
      <PageHeader
        title="Assignments"
        description="Create coding or written assignments and review submissions."
        actions={<Button onClick={openCreate}><Plus className="mr-1 h-4 w-4" /> New Assignment</Button>}
      />

      <Card>
        <CardHeader><CardTitle className="text-base">Assignments</CardTitle></CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Course</TableHead>
                <TableHead>Day</TableHead>
                <TableHead>Due</TableHead>
                <TableHead>Marks</TableHead>
                <TableHead>Type</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="font-medium">{r.title}</TableCell>
                  <TableCell className="text-muted-foreground">{r.course}</TableCell>
                  <TableCell><Badge variant="outline">Day {r.day}</Badge></TableCell>
                  <TableCell>{r.due}</TableCell>
                  <TableCell>{r.marks}</TableCell>
                  <TableCell>
                    <Badge variant={r.type === "coding" ? "default" : "secondary"} className="capitalize gap-1">
                      {r.type === "coding" && <Code2 className="h-3 w-3" />} {r.type}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button size="icon" variant="ghost" onClick={() => openEdit(r)} aria-label="Edit"><Pencil className="h-4 w-4" /></Button>
                    <Button size="icon" variant="ghost" onClick={() => del(r.id)} aria-label="Delete"><Trash2 className="h-4 w-4" /></Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card className="mt-6">
        <CardHeader><CardTitle className="text-base">Recent Submissions</CardTitle></CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student</TableHead>
                <TableHead>Assignment</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {students.slice(0, 5).map((s, i) => (
                <TableRow key={s.id}>
                  <TableCell>{s.name}</TableCell>
                  <TableCell className="text-muted-foreground">{rows[i % Math.max(rows.length, 1)]?.title ?? "—"}</TableCell>
                  <TableCell><Badge variant={i % 2 ? "default" : "secondary"} className="capitalize">{i % 2 ? "graded" : "pending"}</Badge></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <AdminActionDialog
        open={dialog !== null}
        title={dialog === "edit" ? "Edit assignment" : "New assignment"}
        submitLabel={dialog === "edit" ? "Save" : "Create"}
        fields={[
          { name: "title", label: "Title", placeholder: "Assignment title" },
          { name: "course", label: "Course", type: "select", options: courses.map((c) => ({ label: c.title, value: c.title })) },
          { name: "day", label: "Day", type: "number" },
          { name: "due", label: "Due date", type: "date" },
          { name: "marks", label: "Marks", type: "number" },
          { name: "type", label: "Type", type: "select", options: [{ label: "Written", value: "text" }, { label: "Coding", value: "coding" }] },
        ]}
        values={form}
        onOpenChange={(o) => !o && setDialog(null)}
        onValueChange={(name, value) => setForm((prev) => ({ ...prev, [name]: value }))}
        onSubmit={submit}
      />
    </div>
  );
}
