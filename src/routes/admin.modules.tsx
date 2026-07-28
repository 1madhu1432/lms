import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, Trash2, ChevronDown, ChevronRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/lms-ui";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { courses } from "@/data/mock";

export const Route = createFileRoute("/admin/modules")({
  head: () => ({ meta: [
    { title: "Modules & Lessons — Admin" },
    { name: "description", content: "Manage modules, chapters, and lessons." },
    { property: "og:title", content: "Modules" },
    { property: "og:description", content: "Structure course content." },
  ]}),
  component: M,
});

function M() {
  const [courseId, setCourseId] = useState(courses[0].id);
  const course = courses.find((c) => c.id === courseId)!;
  const [open, setOpen] = useState<Record<string, boolean>>({ "0": true });
  const [newModule, setNewModule] = useState("");
  const [modules, setModules] = useState(course.syllabus);

  const addModule = () => {
    if (!newModule.trim()) return;
    setModules([...modules, { module: newModule, chapters: [] }]);
    setNewModule("");
  };

  return (
    <div>
      <PageHeader title="Modules & Lessons" description="Build the syllabus for each course." />
      <Card className="mb-4">
        <CardContent className="p-4 flex flex-wrap gap-2 items-center">
          <div className="text-sm text-muted-foreground">Course:</div>
          <Select value={courseId} onValueChange={(v) => { setCourseId(v); setModules(courses.find((c) => c.id === v)!.syllabus); }}>
            <SelectTrigger className="w-64"><SelectValue /></SelectTrigger>
            <SelectContent>{courses.map((c) => <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>)}</SelectContent>
          </Select>
          <div className="flex-1" />
          <Input className="w-64" placeholder="New module title" value={newModule} onChange={(e) => setNewModule(e.target.value)} />
          <Button onClick={addModule}><Plus className="mr-1 h-4 w-4" /> Add Module</Button>
        </CardContent>
      </Card>
      <div className="space-y-3">
        {modules.map((m, i) => {
          const isOpen = open[i] ?? false;
          const lessonCount = m.chapters.reduce((s, ch) => s + ch.lessons.length, 0);
          return (
            <Card key={i}>
              <CardContent className="p-4">
                <div className="flex w-full items-center gap-2">
                  <button className="flex flex-1 items-center gap-2 text-left" onClick={() => setOpen({ ...open, [i]: !isOpen })}>
                    {isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                    <div className="font-medium">{m.module}</div>
                    <Badge variant="secondary">{m.chapters.length} chapters</Badge>
                    <Badge variant="outline">{lessonCount} lessons</Badge>
                  </button>
                  <Button size="icon" variant="ghost" onClick={() => setModules(modules.filter((_, x) => x !== i))} aria-label="Delete module">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                {isOpen && (
                  <div className="mt-3 space-y-2 pl-6">
                    {m.chapters.map((ch, ci) => (
                      <div key={ci} className="rounded border p-3">
                        <div className="font-medium text-sm mb-1">{ch.title}</div>
                        <ul className="text-sm text-muted-foreground space-y-1">
                          {ch.lessons.map((l, li) => <li key={li}>• {l}</li>)}
                        </ul>
                      </div>
                    ))}
                    {m.chapters.length === 0 && <div className="text-sm text-muted-foreground">No chapters yet.</div>}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
