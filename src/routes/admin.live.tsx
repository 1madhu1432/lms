import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, Pencil, Trash2, Copy, Video } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/lms-ui";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";
import { courses } from "@/data/mock";
import { AdminActionDialog } from "@/components/admin-action-dialog";

export const Route = createFileRoute("/admin/live")({
  head: () => ({ meta: [
    { title: "Live Classes — Admin" },
    { name: "description", content: "Manage live class links and schedules." },
    { property: "og:title", content: "Live Classes" },
    { property: "og:description", content: "Admin live class link management." },
  ]}),
  component: L,
});

type Live = { id: string; topic: string; course: string; trainer: string; date: string; time: string; link: string; status: "Scheduled" | "Live" | "Ended" };

function L() {
  const [rows, setRows] = useState<Live[]>([
    { id: "l1", topic: "React Server Components Deep Dive", course: "fs-react", trainer: "Priya Sharma", date: "2026-07-25", time: "18:00", link: "https://meet.example.com/rsc-42", status: "Scheduled" },
    { id: "l2", topic: "pandas Advanced Merging", course: "py-ds", trainer: "Arjun Mehta", date: "2026-07-23", time: "19:00", link: "https://meet.example.com/pandas-adv", status: "Live" },
    { id: "l3", topic: "Design Critique Session", course: "ui-ux", trainer: "Neha Kapoor", date: "2026-07-20", time: "17:00", link: "https://meet.example.com/design-crit", status: "Ended" },
  ]);
  const [topic, setTopic] = useState("");
  const [link, setLink] = useState("");
  const [editing, setEditing] = useState<Live | null>(null);
  const [form, setForm] = useState({ topic: "", course: courses[0].id, trainer: courses[0].trainer, date: new Date().toISOString().slice(0, 10), time: "18:00", link: "", status: "Scheduled" });

  const add = () => {
    if (!topic.trim() || !link.trim()) return;
    setRows([{ id: `l-${Date.now()}`, topic, course: courses[0].id, trainer: courses[0].trainer, date: new Date().toISOString().slice(0,10), time: "18:00", link, status: "Scheduled" }, ...rows]);
    setTopic(""); setLink("");
    toast.success("Live class scheduled");
  };
  const openEdit = (live: Live) => {
    setEditing(live);
    setForm({ topic: live.topic, course: live.course, trainer: live.trainer, date: live.date, time: live.time, link: live.link, status: live.status });
  };
  const saveEdit = () => {
    if (!editing || !form.topic.trim() || !form.link.trim()) return toast.error("Topic and meeting link are required");
    setRows(rows.map((row) => row.id === editing.id ? { ...row, topic: form.topic, course: form.course, trainer: form.trainer, date: form.date, time: form.time, link: form.link, status: form.status as Live["status"] } : row));
    setEditing(null);
    toast.success("Live class updated");
  };

  return (
    <div>
      <PageHeader title="Live Class Management" description="Schedule and manage live meeting links." />
      <Card className="mb-4">
        <CardContent className="p-4 grid grid-cols-1 md:grid-cols-[1fr_1fr_auto] gap-2">
          <Input placeholder="Topic" value={topic} onChange={(e) => setTopic(e.target.value)} />
          <Input placeholder="Meeting link (Zoom, Meet, Teams...)" value={link} onChange={(e) => setLink(e.target.value)} />
          <Button onClick={add}><Plus className="mr-1 h-4 w-4" /> Schedule</Button>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Topic</TableHead>
                <TableHead>Course</TableHead>
                <TableHead>Trainer</TableHead>
                <TableHead>When</TableHead>
                <TableHead>Link</TableHead>
                <TableHead>Status</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="font-medium flex items-center gap-2"><Video className="h-4 w-4 text-muted-foreground" />{r.topic}</TableCell>
                  <TableCell>{courses.find((c) => c.id === r.course)?.title}</TableCell>
                  <TableCell>{r.trainer}</TableCell>
                  <TableCell>{r.date} · {r.time}</TableCell>
                  <TableCell><a href={r.link} className="text-primary underline truncate max-w-[180px] inline-block" target="_blank" rel="noreferrer">{r.link}</a></TableCell>
                  <TableCell><Badge variant={r.status === "Live" ? "default" : r.status === "Ended" ? "outline" : "secondary"}>{r.status}</Badge></TableCell>
                  <TableCell className="text-right">
                    <Button size="icon" variant="ghost" onClick={() => { navigator.clipboard.writeText(r.link); toast.success("Link copied"); }}><Copy className="h-4 w-4" /></Button>
                    <Button size="icon" variant="ghost" onClick={() => openEdit(r)}><Pencil className="h-4 w-4" /></Button>
                    <Button size="icon" variant="ghost" onClick={() => { setRows(rows.filter((x) => x.id !== r.id)); toast.success("Live class removed"); }}><Trash2 className="h-4 w-4" /></Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <AdminActionDialog
        open={!!editing}
        onOpenChange={(open) => !open && setEditing(null)}
        title="Edit live class"
        description="Update meeting details, schedule, and status."
        fields={[
          { name: "topic", label: "Topic" },
          { name: "course", label: "Course", type: "select", options: courses.map((course) => ({ label: course.title, value: course.id })) },
          { name: "trainer", label: "Trainer" },
          { name: "date", label: "Date", type: "date" },
          { name: "time", label: "Time", type: "time" },
          { name: "link", label: "Meeting link" },
          { name: "status", label: "Status", type: "select", options: ["Scheduled", "Live", "Ended"].map((value) => ({ label: value, value })) },
        ]}
        values={form}
        onValueChange={(name, value) => setForm({ ...form, [name]: value })}
        onSubmit={saveEdit}
      />
    </div>
  );
}
