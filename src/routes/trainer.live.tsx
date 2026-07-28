import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, ExternalLink, Video as VideoIcon, Pencil, Trash2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader } from "@/components/lms-ui";
import { AdminActionDialog } from "@/components/admin-action-dialog";
import { liveClasses, courses } from "@/data/mock";
import { toast } from "sonner";

export const Route = createFileRoute("/trainer/live")({
  head: () => ({
    meta: [
      { title: "Live Classes — Trainer" },
      { name: "description", content: "Schedule and manage your upcoming live classes." },
      { property: "og:title", content: "Live Classes" },
      { property: "og:description", content: "Schedule classes." },
    ],
  }),
  component: Live,
});

type LiveRow = { id: string; course: string; topic: string; day: number; date: string; time: string; trainer: string; platform: "Zoom" | "Meet" };

function Live() {
  const [rows, setRows] = useState<LiveRow[]>(liveClasses.map((l) => ({ ...l })));
  const [dialog, setDialog] = useState<"create" | "edit" | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const today = new Date().toISOString().slice(0, 10);
  const [form, setForm] = useState({ course: courses[0].title, topic: "", day: "1", date: today, time: "10:00", platform: "Zoom" });

  const openCreate = () => {
    setActiveId(null);
    setForm({ course: courses[0].title, topic: "", day: "1", date: today, time: "10:00", platform: "Zoom" });
    setDialog("create");
  };
  const openEdit = (l: LiveRow) => {
    setActiveId(l.id);
    setForm({ course: l.course, topic: l.topic, day: String(l.day), date: l.date, time: l.time, platform: l.platform });
    setDialog("edit");
  };
  const submit = () => {
    if (!form.topic.trim()) return toast.error("Topic is required");
    const base = {
      course: form.course, topic: form.topic, day: Number(form.day) || 1,
      date: form.date, time: form.time, platform: (form.platform as "Zoom" | "Meet"),
    };
    if (dialog === "create") {
      setRows([{ id: `l-${Date.now()}`, trainer: "You", ...base }, ...rows]);
      toast.success("Class scheduled");
    }
    if (dialog === "edit" && activeId) {
      setRows(rows.map((r) => r.id === activeId ? { ...r, ...base } : r));
      toast.success("Class updated");
    }
    setDialog(null);
  };
  const del = (id: string) => { setRows(rows.filter((r) => r.id !== id)); toast.success("Class removed"); };

  return (
    <div>
      <PageHeader
        title="Live Classes"
        description="Schedule Zoom or Google Meet sessions for your cohorts."
        actions={<Button onClick={openCreate}><Plus className="mr-1 h-4 w-4" /> Schedule Class</Button>}
      />
      <Card>
        <CardHeader><CardTitle className="text-base">Scheduled Classes</CardTitle></CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Topic</TableHead>
                <TableHead>Course</TableHead>
                <TableHead>Date / Time</TableHead>
                <TableHead>Platform</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((l) => (
                <TableRow key={l.id}>
                  <TableCell className="font-medium">{l.topic}</TableCell>
                  <TableCell className="text-muted-foreground">{l.course}</TableCell>
                  <TableCell>{l.date} · {l.time}</TableCell>
                  <TableCell><Badge variant="outline">{l.platform}</Badge></TableCell>
                  <TableCell className="text-right">
                    <Button size="sm" variant="ghost" onClick={() => toast.success("Meeting link opened")}><VideoIcon className="mr-1 h-3.5 w-3.5" />Start <ExternalLink className="ml-1 h-3 w-3" /></Button>
                    <Button size="icon" variant="ghost" onClick={() => openEdit(l)} aria-label="Edit"><Pencil className="h-4 w-4" /></Button>
                    <Button size="icon" variant="ghost" onClick={() => del(l.id)} aria-label="Delete"><Trash2 className="h-4 w-4" /></Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <AdminActionDialog
        open={dialog !== null}
        title={dialog === "edit" ? "Edit class" : "Schedule class"}
        submitLabel={dialog === "edit" ? "Save" : "Schedule"}
        fields={[
          { name: "course", label: "Course", type: "select", options: courses.map((c) => ({ label: c.title, value: c.title })) },
          { name: "topic", label: "Topic", placeholder: "Topic of the class" },
          { name: "day", label: "Day", type: "number" },
          { name: "date", label: "Date", type: "date" },
          { name: "time", label: "Time", type: "time" },
          { name: "platform", label: "Platform", type: "select", options: [{ label: "Zoom", value: "Zoom" }, { label: "Google Meet", value: "Meet" }] },
        ]}
        values={form}
        onOpenChange={(o) => !o && setDialog(null)}
        onValueChange={(name, value) => setForm((prev) => ({ ...prev, [name]: value }))}
        onSubmit={submit}
      />
    </div>
  );
}
