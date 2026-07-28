import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { UploadCloud, Pencil, Trash2, Plus } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { PageHeader } from "@/components/lms-ui";
import { AdminActionDialog } from "@/components/admin-action-dialog";
import { recordedVideos, courses } from "@/data/mock";
import { toast } from "sonner";

export const Route = createFileRoute("/trainer/videos")({
  head: () => ({
    meta: [
      { title: "Videos — Trainer" },
      { name: "description", content: "Upload and manage recorded lesson videos course-wise." },
      { property: "og:title", content: "Videos" },
      { property: "og:description", content: "Manage videos." },
    ],
  }),
  component: Videos,
});

type VideoRow = {
  id: string;
  courseId: string;
  title: string;
  day: number;
  duration: string;
  thumb: string;
  watched: boolean;
  source?: string;
};

function Videos() {
  const [courseId, setCourseId] = useState<string>(courses[0].id);
  const [rows, setRows] = useState<VideoRow[]>(recordedVideos.map((v) => ({ ...v })));
  const [dialog, setDialog] = useState<"create" | "edit" | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [form, setForm] = useState({ title: "", day: "1", duration: "10:00", source: "" });

  const filtered = rows.filter((v) => v.courseId === courseId);

  const openCreate = () => {
    setActiveId(null);
    setForm({ title: "", day: "1", duration: "10:00", source: "" });
    setDialog("create");
  };
  const openEdit = (v: VideoRow) => {
    setActiveId(v.id);
    setForm({ title: v.title, day: String(v.day), duration: v.duration, source: v.source ?? "" });
    setDialog("edit");
  };
  const submit = () => {
    if (!form.title.trim()) return toast.error("Title is required");
    if (dialog === "create") {
      setRows([{
        id: `v-${Date.now()}`, courseId, title: form.title,
        day: Number(form.day) || 1, duration: form.duration || "0:00",
        thumb: "https://images.unsplash.com/photo-1522199755839-a2bacb67c546?w=640",
        watched: false, source: form.source || undefined,
      }, ...rows]);
      toast.success("Video added");
    }
    if (dialog === "edit" && activeId) {
      setRows(rows.map((r) => r.id === activeId
        ? { ...r, title: form.title, day: Number(form.day) || 1, duration: form.duration, source: form.source || undefined }
        : r));
      toast.success("Video updated");
    }
    setDialog(null);
  };
  const del = (id: string) => { setRows(rows.filter((r) => r.id !== id)); toast.success("Video removed"); };

  return (
    <div>
      <PageHeader
        title="Videos"
        description="Upload recorded lessons for a specific course."
        actions={<Button onClick={openCreate}><Plus className="mr-1 h-4 w-4" /> New Video</Button>}
      />

      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
            <div className="space-y-1.5">
              <Label>Select Course</Label>
              <Select value={courseId} onValueChange={setCourseId}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {courses.map((c) => <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <Button onClick={openCreate}><UploadCloud className="mr-1 h-4 w-4" /> Upload to this course</Button>
          </div>
        </CardContent>
      </Card>

      {filtered.length === 0 ? (
        <div className="rounded-lg border p-6 text-center text-sm text-muted-foreground">No videos uploaded to this course yet.</div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((v) => (
            <Card key={v.id} className="overflow-hidden pt-0">
              <div className="relative aspect-video w-full bg-muted">
                <img src={v.thumb} alt="" className="h-full w-full object-cover" loading="lazy" />
                <Badge className="absolute right-2 top-2" variant="secondary">{v.duration}</Badge>
                <Badge className="absolute left-2 top-2">Day {v.day}</Badge>
              </div>
              <CardContent className="p-3">
                <div className="truncate text-sm font-medium">{v.title}</div>
                <div className="mt-2 flex gap-1">
                  <Button size="sm" variant="outline" className="flex-1" onClick={() => openEdit(v)}><Pencil className="mr-1 h-3 w-3" /> Edit</Button>
                  <Button size="icon" variant="ghost" onClick={() => del(v.id)} aria-label="Delete video"><Trash2 className="h-4 w-4" /></Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <AdminActionDialog
        open={dialog !== null}
        title={dialog === "edit" ? "Edit video" : "New video"}
        submitLabel={dialog === "edit" ? "Save" : "Add"}
        fields={[
          { name: "title", label: "Title", placeholder: "Intro to Hooks" },
          { name: "day", label: "Day", type: "number" },
          { name: "duration", label: "Duration (mm:ss)", placeholder: "24:10" },
          { name: "source", label: "Video URL (optional)", placeholder: "https://…" },
        ]}
        values={form}
        onOpenChange={(o) => !o && setDialog(null)}
        onValueChange={(name, value) => setForm((prev) => ({ ...prev, [name]: value }))}
        onSubmit={submit}
      />
    </div>
  );
}
