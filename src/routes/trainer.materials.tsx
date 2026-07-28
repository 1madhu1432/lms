import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { UploadCloud, FileText, Trash2, Pencil, Plus } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageHeader } from "@/components/lms-ui";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { AdminActionDialog } from "@/components/admin-action-dialog";
import { materials, courses } from "@/data/mock";
import { toast } from "sonner";

export const Route = createFileRoute("/trainer/materials")({
  head: () => ({
    meta: [
      { title: "Materials — Trainer" },
      { name: "description", content: "Upload course materials such as PDFs, slides, and source code — organized course-wise." },
      { property: "og:title", content: "Materials" },
      { property: "og:description", content: "Manage materials." },
    ],
  }),
  component: MatPage,
});

type MatRow = { id: string; courseId: string; name: string; day: number; type: string; size: string };

function MatPage() {
  const [courseId, setCourseId] = useState<string>(courses[0].id);
  const [rows, setRows] = useState<MatRow[]>(materials.map((m) => ({ ...m })));
  const [dialog, setDialog] = useState<"create" | "edit" | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", day: "1", type: "PDF", size: "1.0 MB" });
  const filtered = rows.filter((m) => m.courseId === courseId);

  const openCreate = () => {
    setActiveId(null);
    setForm({ name: "", day: "1", type: "PDF", size: "1.0 MB" });
    setDialog("create");
  };
  const openEdit = (m: MatRow) => {
    setActiveId(m.id);
    setForm({ name: m.name, day: String(m.day), type: m.type, size: m.size });
    setDialog("edit");
  };
  const submit = () => {
    if (!form.name.trim()) return toast.error("File name is required");
    if (dialog === "create") {
      setRows([{ id: `m-${Date.now()}`, courseId, name: form.name, day: Number(form.day) || 1, type: form.type, size: form.size }, ...rows]);
      toast.success("Material added");
    }
    if (dialog === "edit" && activeId) {
      setRows(rows.map((r) => r.id === activeId ? { ...r, name: form.name, day: Number(form.day) || 1, type: form.type, size: form.size } : r));
      toast.success("Material updated");
    }
    setDialog(null);
  };
  const del = (id: string) => { setRows(rows.filter((r) => r.id !== id)); toast.success("Material removed"); };

  return (
    <div>
      <PageHeader
        title="Materials"
        description="Share PDFs, slides, docs, and source code with a specific course cohort."
        actions={<Button onClick={openCreate}><Plus className="mr-1 h-4 w-4" /> New Material</Button>}
      />

      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <Card className="h-fit">
          <CardContent className="space-y-3 p-4">
            <div className="space-y-1.5">
              <Label>Course</Label>
              <Select value={courseId} onValueChange={setCourseId}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {courses.map((c) => <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <Button className="w-full" onClick={openCreate}><UploadCloud className="mr-1 h-4 w-4" /> Upload to this course</Button>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-0">
            <div className="border-b px-4 py-3 text-sm font-medium">
              {courses.find((c) => c.id === courseId)?.title} · {filtered.length} file{filtered.length === 1 ? "" : "s"}
            </div>
            {filtered.length === 0 ? (
              <div className="p-6 text-center text-sm text-muted-foreground">No materials uploaded yet.</div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>File</TableHead>
                    <TableHead>Day</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Size</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((m) => (
                    <TableRow key={m.id}>
                      <TableCell className="flex items-center gap-2 font-medium"><FileText className="h-4 w-4 text-primary" />{m.name}</TableCell>
                      <TableCell><Badge variant="outline">Day {m.day}</Badge></TableCell>
                      <TableCell>{m.type}</TableCell>
                      <TableCell>{m.size}</TableCell>
                      <TableCell className="text-right">
                        <Button size="icon" variant="ghost" onClick={() => openEdit(m)} aria-label="Edit"><Pencil className="h-4 w-4" /></Button>
                        <Button size="icon" variant="ghost" onClick={() => del(m.id)} aria-label="Delete"><Trash2 className="h-4 w-4" /></Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>

      <AdminActionDialog
        open={dialog !== null}
        title={dialog === "edit" ? "Edit material" : "New material"}
        submitLabel={dialog === "edit" ? "Save" : "Add"}
        fields={[
          { name: "name", label: "File name", placeholder: "Week 3 Slides.pptx" },
          { name: "day", label: "Day", type: "number" },
          { name: "type", label: "Type", type: "select", options: ["PDF", "PPT", "DOC", "Source"].map((t) => ({ label: t, value: t })) },
          { name: "size", label: "Size", placeholder: "2.4 MB" },
        ]}
        values={form}
        onOpenChange={(o) => !o && setDialog(null)}
        onValueChange={(name, value) => setForm((prev) => ({ ...prev, [name]: value }))}
        onSubmit={submit}
      />
    </div>
  );
}
