import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import type { Dispatch, FormEvent, ReactNode, SetStateAction } from "react";
import {
  ArrowLeft, Upload, Plus, Video, FileText, ClipboardList, HelpCircle,
  Code2, Radio, BookOpen, Pencil, Trash2, Users, Star, FlaskConical, X,
} from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PageHeader } from "@/components/lms-ui";
import { AdminActionDialog } from "@/components/admin-action-dialog";
import type { CodingDifficulty, CodingStatus, Course, QuizStatus } from "@/data/mock";
import {
  courses, recordedVideos, materials, assignments, quizzes,
  codingProblems, liveClasses,
} from "@/data/mock";

type SyllabusItem = Course["syllabus"][number];
type LiveItem = { id: string; course: string; topic: string; day: number; date: string; time: string; trainer: string; platform: "Zoom" | "Meet" };
type VideoItem = { id: string; courseId: string; title: string; day: number; duration: string; thumb: string; watched: boolean; source?: string };
type MaterialItem = { id: string; courseId: string; name: string; day: number; type: string; size: string };
type AssignmentItem = { id: string; courseId: string; title: string; day: number; due: string; marks: number; status: "pending" | "submitted" | "completed"; description: string; score?: number };
type QuizItem = { id: string; day: number; title: string; duration: number; status: QuizStatus; score?: number; questions: { q: string; opts: string[]; answer: number }[] };
type ProblemItem = {
  id: string;
  day: number;
  title: string;
  difficulty: CodingDifficulty;
  status: CodingStatus;
  tags: string[];
  acceptance: number;
  timeLimit: number;
  description: string;
  starter: string;
  fnName: string;
  examples: { input: string; output: string }[];
  testCases: { input: unknown[]; expected: unknown; hidden?: boolean }[];
};


const COURSE_START = new Date(2026, 6, 20); // 20 Jul 2026
function dayToDate(day: number) {
  const d = new Date(COURSE_START);
  d.setDate(d.getDate() + (day - 1));
  return d;
}
function formatDayDate(day: number) {
  return dayToDate(day).toLocaleDateString(undefined, { weekday: "short", day: "2-digit", month: "short" });
}
function toISO(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
function dateToDay(iso: string) {
  if (!iso) return 1;
  const [y, m, d] = iso.split("-").map(Number);
  const target = new Date(y, (m || 1) - 1, d || 1);
  const diff = Math.round((target.getTime() - COURSE_START.getTime()) / 86400000);
  return Math.max(1, diff + 1);
}

export const Route = createFileRoute("/trainer/courses/$courseId")({
  head: ({ params }) => {
    const c = courses.find((x) => x.id === params.courseId);
    const title = c ? `Manage ${c.title} — Trainer` : "Course — Trainer";
    return {
      meta: [
        { title },
        { name: "description", content: "Manage course uploads, live classes, assignments, quizzes and coding practice." },
        { property: "og:title", content: title },
        { property: "og:description", content: "Course management workspace." },
      ],
    };
  },
  loader: ({ params }): { course: Course } => {
    const course = courses.find((c) => c.id === params.courseId);
    if (!course) throw notFound();
    return { course };
  },
  component: CourseManage,
  notFoundComponent: () => (
    <div className="p-6">
      <div className="text-lg font-medium">Course not found</div>
      <Link to="/trainer/courses" className="text-sm text-primary underline">Back to courses</Link>
    </div>
  ),
});

function CourseManage() {
  const { course } = Route.useLoaderData();

  const [notice, setNotice] = useState("Ready to manage this course.");
  const [activeTab, setActiveTab] = useState("syllabus");
  const [syllabus, setSyllabus] = useState<SyllabusItem[]>(() => course.syllabus);
  const [liveItems, setLiveItems] = useState<LiveItem[]>(() => liveClasses.filter((l) => l.course === course.title));
  const [videoItems, setVideoItems] = useState<VideoItem[]>(() => recordedVideos.filter((v) => v.courseId === course.id));
  const [materialItems, setMaterialItems] = useState<MaterialItem[]>(() => materials.filter((m) => m.courseId === course.id));
  const [assignmentItems, setAssignmentItems] = useState<AssignmentItem[]>(() => assignments.filter((a) => a.courseId === course.id));
  const [quizItems, setQuizItems] = useState<QuizItem[]>(() => quizzes);
  const [quizDayFilter, setQuizDayFilter] = useState<number | "all">("all");
  const [problemItems, setProblemItems] = useState<ProblemItem[]>(() => codingProblems);

  const nextId = (prefix: string) => `${prefix}-${Date.now()}-${Math.round(Math.random() * 1000)}`;
  const showNotice = (message: string) => setNotice(message);

  const addModule = () => {
    setSyllabus((current) => [
      ...current,
      { module: `Module ${current.length + 1}: New Module`, chapters: [{ title: "New Chapter", lessons: ["Intro lesson"] }] },
    ]);
    showNotice("Module added.");
  };

  const addLesson = (moduleName: string, lesson: string) => {
    const title = lesson.trim();
    if (!title) {
      showNotice("Enter a lesson title first.");
      return;
    }
    setSyllabus((current) =>
      current.map((module) =>
        module.module === moduleName
          ? {
              ...module,
              chapters: module.chapters.map((chapter, index) =>
                index === 0 ? { ...chapter, lessons: [...chapter.lessons, title] } : chapter,
              ),
            }
          : module,
      ),
    );
    showNotice("Lesson added.");
  };

  const renameModule = (moduleName: string, title: string) => {
    const next = title.trim();
    if (!next) {
      showNotice("Module title cannot be empty.");
      return;
    }
    setSyllabus((current) => current.map((module) => (module.module === moduleName ? { ...module, module: next } : module)));
    showNotice("Module updated.");
  };

  const removeModule = (moduleName: string) => {
    setSyllabus((current) => current.filter((module) => module.module !== moduleName));
    showNotice("Module removed.");
  };

  const renameChapter = (moduleName: string, chapterTitle: string, nextTitle: string) => {
    const next = nextTitle.trim();
    if (!next) return;
    setSyllabus((current) =>
      current.map((module) =>
        module.module === moduleName
          ? { ...module, chapters: module.chapters.map((ch) => (ch.title === chapterTitle ? { ...ch, title: next } : ch)) }
          : module,
      ),
    );
    showNotice("Chapter updated.");
  };

  const renameLesson = (moduleName: string, chapterTitle: string, index: number, nextLesson: string) => {
    const next = nextLesson.trim();
    if (!next) return;
    setSyllabus((current) =>
      current.map((module) =>
        module.module === moduleName
          ? {
              ...module,
              chapters: module.chapters.map((ch) =>
                ch.title === chapterTitle
                  ? { ...ch, lessons: ch.lessons.map((l, i) => (i === index ? next : l)) }
                  : ch,
              ),
            }
          : module,
      ),
    );
    showNotice("Lesson updated.");
  };

  const removeLesson = (moduleName: string, chapterTitle: string, index: number) => {
    setSyllabus((current) =>
      current.map((module) =>
        module.module === moduleName
          ? {
              ...module,
              chapters: module.chapters.map((ch) =>
                ch.title === chapterTitle ? { ...ch, lessons: ch.lessons.filter((_, i) => i !== index) } : ch,
              ),
            }
          : module,
      ),
    );
    showNotice("Lesson removed.");
  };

  const renameItem = <T extends { id: string; title?: string; name?: string; topic?: string }>(
    setter: Dispatch<SetStateAction<T[]>>,
    id: string,
    key: keyof T,
    value: string,
  ) => {
    const next = value.trim();
    if (!next) return;
    setter((current) => current.map((item) => (item.id === id ? { ...item, [key]: next } : item)));
    showNotice("Updated.");
  };

  const addLiveClass = (values: Record<string, string>) => {
    const topic = values.topic?.trim() || "New live class";
    setLiveItems((current) => [
      { id: nextId("live"), course: course.title, topic, day: Number(values.day || 1), date: values.date || "2026-07-21", time: values.time || "10:00", trainer: course.trainer, platform: "Zoom" },
      ...current,
    ]);
    showNotice("Live class scheduled.");
  };

  const addVideo = (values: Record<string, string>) => {
    const title = values.title?.trim() || "New recorded lesson";
    const url = values.url?.trim();
    const file = values.file?.trim();
    if (!url && !file) {
      showNotice("Add a video URL or choose a file to upload.");
      return;
    }
    const source = url ? `Link: ${url}` : `File: ${file}`;
    setVideoItems((current) => [
      { id: nextId("video"), courseId: course.id, title, day: Number(values.day || 1), duration: values.duration || "20:00", thumb: course.image, watched: false, source },
      ...current,
    ]);
    showNotice(url ? "Video link added." : "Video file uploaded.");
  };

  const addMaterial = (values: Record<string, string>) => {
    const name = values.name?.trim() || "New material.pdf";
    setMaterialItems((current) => [
      { id: nextId("material"), courseId: course.id, name, day: Number(values.day || 1), type: values.type || "PDF", size: "1.2 MB" },
      ...current,
    ]);
    showNotice("Material uploaded.");
  };

  const addAssignment = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget).entries()) as Record<string, string>;
    setAssignmentItems((current) => [
      {
        id: nextId("assignment"),
        courseId: course.id,
        title: data.title?.trim() || "New assignment",
        day: Number(data.day || 1),
        due: data.due || "2026-07-25",
        marks: Number(data.marks || 100),
        status: "pending",
        description: data.description?.trim() || "New course assignment.",
      },
      ...current,
    ]);
    event.currentTarget.reset();
    showNotice("Assignment created.");
  };

  const addQuiz = (payload: { title: string; day: number; duration: number; questions: { q: string; opts: string[]; answer: number }[] }) => {
    setQuizItems((current) => [
      {
        id: nextId("quiz"),
        title: payload.title.trim() || "New quiz",
        day: payload.day || 1,
        duration: payload.duration || 600,
        status: "pending",
        questions: payload.questions.length ? payload.questions : [{ q: "Sample question?", opts: ["A", "B", "C", "D"], answer: 0 }],
      },
      ...current,
    ]);
    showNotice("Quiz created.");
  };


  const addProblem = (problem: ProblemItem) => {
    setProblemItems((current) => [problem, ...current]);
    showNotice("Coding problem added.");
  };
  const updateProblem = (problem: ProblemItem) => {
    setProblemItems((current) => current.map((p) => (p.id === problem.id ? problem : p)));
    showNotice("Coding problem updated.");
  };
  const [editingProblem, setEditingProblem] = useState<ProblemItem | null>(null);
  const [editingQuiz, setEditingQuiz] = useState<QuizItem | null>(null);
  const updateQuiz = (payload: { title: string; day: number; duration: number; questions: { q: string; opts: string[]; answer: number }[] }) => {
    if (!editingQuiz) return;
    setQuizItems((cur) => cur.map((q) => (q.id === editingQuiz.id ? { ...q, title: payload.title || q.title, day: payload.day || q.day, duration: payload.duration || q.duration, questions: payload.questions.length ? payload.questions : q.questions } : q)));
    setEditingQuiz(null);
    showNotice("Quiz updated.");
  };

  type EditKind = "live" | "video" | "material" | "assignment";
  const [editing, setEditing] = useState<{ kind: EditKind; id: string } | null>(null);
  const [editValues, setEditValues] = useState<Record<string, string>>({});

  const openEdit = (kind: EditKind, item: Record<string, unknown>) => {
    setEditing({ kind, id: String(item.id) });
    const v: Record<string, string> = {};
    Object.entries(item).forEach(([k, val]) => { v[k] = val == null ? "" : String(val); });
    setEditValues(v);
  };
  const setEditField = (name: string, value: string) =>
    setEditValues((prev) => ({ ...prev, [name]: value }));

  const editConfigs: Record<EditKind, { title: string; fields: { name: string; label: string; type?: "text" | "number" | "date" | "time" | "textarea" | "select"; options?: { label: string; value: string }[] }[] }> = {
    live: {
      title: "Edit Live Class",
      fields: [
        { name: "topic", label: "Topic" },
        { name: "day", label: "Day", type: "number" },
        { name: "date", label: "Date", type: "date" },
        { name: "time", label: "Time", type: "time" },
        { name: "platform", label: "Platform", type: "select", options: [{ label: "Zoom", value: "Zoom" }, { label: "Meet", value: "Meet" }] },
      ],
    },
    video: {
      title: "Edit Video",
      fields: [
        { name: "title", label: "Title" },
        { name: "day", label: "Day", type: "number" },
        { name: "duration", label: "Duration" },
        { name: "source", label: "Source (link/file note)" },
      ],
    },
    material: {
      title: "Edit Material",
      fields: [
        { name: "name", label: "File name" },
        { name: "day", label: "Day", type: "number" },
        { name: "type", label: "Type" },
        { name: "size", label: "Size" },
      ],
    },
    assignment: {
      title: "Edit Assignment",
      fields: [
        { name: "title", label: "Title" },
        { name: "day", label: "Day", type: "number" },
        { name: "due", label: "Due date", type: "date" },
        { name: "marks", label: "Marks", type: "number" },
        { name: "description", label: "Description", type: "textarea" },
      ],
    },
  };

  const submitEdit = () => {
    if (!editing) return;
    const { kind, id } = editing;
    const apply = <T extends { id: string }>(setter: Dispatch<SetStateAction<T[]>>, coerce: (v: Record<string, string>, prev: T) => T) => {
      setter((cur) => cur.map((it) => (it.id === id ? coerce(editValues, it) : it)));
    };
    if (kind === "live") {
      apply(setLiveItems, (v, prev) => ({ ...prev, topic: v.topic || prev.topic, day: Number(v.day) || prev.day, date: v.date || prev.date, time: v.time || prev.time, platform: (v.platform === "Meet" ? "Meet" : "Zoom") as "Zoom" | "Meet" }));
    } else if (kind === "video") {
      apply(setVideoItems, (v, prev) => ({ ...prev, title: v.title || prev.title, day: Number(v.day) || prev.day, duration: v.duration || prev.duration, source: v.source || prev.source }));
    } else if (kind === "material") {
      apply(setMaterialItems, (v, prev) => ({ ...prev, name: v.name || prev.name, day: Number(v.day) || prev.day, type: v.type || prev.type, size: v.size || prev.size }));
    } else if (kind === "assignment") {
      apply(setAssignmentItems, (v, prev) => ({ ...prev, title: v.title || prev.title, day: Number(v.day) || prev.day, due: v.due || prev.due, marks: Number(v.marks) || prev.marks, description: v.description || prev.description }));
    }
    setEditing(null);
    showNotice("Updated.");
  };





  return (
    <div>
      <PageHeader
        title={course.title}
        description={`${course.category} · ${course.duration} · ${course.students} students`}
        actions={
          <Button asChild variant="outline" size="sm">
            <Link to="/trainer/courses"><ArrowLeft className="mr-1 h-4 w-4" /> All Courses</Link>
          </Button>
        }
      />

      <Card className="mb-4 overflow-hidden">
        <div className="flex flex-col gap-4 p-4 sm:flex-row">
          <img src={course.image} alt="" className="h-32 w-full rounded object-cover sm:w-56" />
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary">{course.category}</Badge>
              <Badge variant="outline">{course.duration}</Badge>
              <Badge variant="outline"><Star className="mr-1 h-3 w-3" />{course.rating}</Badge>
              <Badge variant="outline"><Users className="mr-1 h-3 w-3" />{course.students}</Badge>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">{course.overview}</p>
          </div>
        </div>
      </Card>

      <div className="mb-4 rounded-md border bg-muted/30 px-3 py-2 text-xs text-muted-foreground" role="status">
        {notice}
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="flex w-full flex-wrap justify-start gap-1">
          <TabsTrigger value="syllabus"><BookOpen className="mr-1 h-4 w-4" />Syllabus</TabsTrigger>
          <TabsTrigger value="live"><Radio className="mr-1 h-4 w-4" />Live</TabsTrigger>
          <TabsTrigger value="videos"><Video className="mr-1 h-4 w-4" />Videos</TabsTrigger>
          <TabsTrigger value="materials"><FileText className="mr-1 h-4 w-4" />Materials</TabsTrigger>
          <TabsTrigger value="assignments"><ClipboardList className="mr-1 h-4 w-4" />Assignments</TabsTrigger>
          <TabsTrigger value="quizzes"><HelpCircle className="mr-1 h-4 w-4" />Quizzes</TabsTrigger>
          <TabsTrigger value="coding"><Code2 className="mr-1 h-4 w-4" />Coding</TabsTrigger>
        </TabsList>

        <TabsContent value="syllabus" className="mt-4 space-y-3">
          {syllabus.map((m: Course["syllabus"][number]) => (
            <Card key={m.module}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <InlineEdit
                    value={m.module}
                    onSave={(v) => renameModule(m.module, v)}
                    className="text-sm font-medium"
                    ariaLabel={`Edit ${m.module}`}
                  />
                  <Button size="icon" variant="ghost" onClick={() => removeModule(m.module)} aria-label={`Delete ${m.module}`}><Trash2 className="h-4 w-4" /></Button>
                </div>
                <div className="mt-2 space-y-2">
                  {m.chapters.map((ch: Course["syllabus"][number]["chapters"][number]) => (
                    <div key={ch.title} className="rounded-md bg-muted/40 p-2">
                      <InlineEdit
                        value={ch.title}
                        onSave={(v) => renameChapter(m.module, ch.title, v)}
                        className="text-xs font-medium"
                        ariaLabel={`Edit chapter ${ch.title}`}
                      />
                      <div className="mt-1 space-y-1">
                        {ch.lessons.map((lesson, index) => (
                          <div key={`${lesson}-${index}`} className="flex items-center justify-between gap-2">
                            <InlineEdit
                              value={lesson}
                              onSave={(v) => renameLesson(m.module, ch.title, index, v)}
                              className="text-xs text-muted-foreground flex-1"
                              ariaLabel={`Edit lesson ${lesson}`}
                            />
                            <Button size="icon" variant="ghost" onClick={() => removeLesson(m.module, ch.title, index)} aria-label={`Delete lesson ${lesson}`}><Trash2 className="h-3.5 w-3.5" /></Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                <LessonForm moduleName={m.module} onAdd={addLesson} />
              </CardContent>
            </Card>
          ))}
          <Button size="sm" variant="outline" onClick={addModule}><Plus className="mr-1 h-4 w-4" /> Add Module</Button>
        </TabsContent>

        <TabsContent value="live" className="mt-4">
          <UploadForm
            title="Schedule Live Class"
            fields={[
              { key: "topic", label: "Topic", placeholder: "Session topic" },
              { key: "day", label: "Day", type: "number", placeholder: "1" },
              { key: "date", label: "Date", type: "date" },
              { key: "time", label: "Time", type: "time" },
            ]}
            submitLabel="Schedule"
            onSubmit={addLiveClass}
          />
          <div className="mt-4 space-y-2">
            {liveItems.length === 0 && <EmptyRow label="No live classes yet." />}
            {liveItems.map((l) => (
              <Card key={l.id}><CardContent className="flex items-center justify-between p-3">
                <div>
                  <div className="text-sm font-medium">{l.topic}</div>
                  <div className="text-xs text-muted-foreground">Day {l.day} · {l.date} · {l.time} · {l.platform}</div>
                </div>
                <RowActions onEdit={() => openEdit("live", l as unknown as Record<string, unknown>)} onDelete={() => setLiveItems((current) => current.filter((item) => item.id !== l.id))} />
              </CardContent></Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="videos" className="mt-4">
          <UploadForm
            title="Upload Recorded Video"
            fields={[
              { key: "title", label: "Title", placeholder: "Lesson title" },
              { key: "day", label: "Day", type: "number", placeholder: "1" },
              { key: "duration", label: "Duration", placeholder: "24:10" },
              { key: "url", label: "Video URL (YouTube / Vimeo / MP4)", placeholder: "https://…" },
              { key: "file", label: "Or upload video file", type: "file" },
            ]}
            submitLabel="Upload"
            onSubmit={addVideo}
          />
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {videoItems.length === 0 && <EmptyRow label="No videos yet." />}
            {videoItems.map((v) => (
              <Card key={v.id}><CardContent className="p-3">
                <img src={v.thumb} alt="" className="mb-2 aspect-video w-full rounded object-cover" />
                <div className="text-sm font-medium">{v.title}</div>
                {v.source && <div className="mt-1 truncate text-[10px] text-muted-foreground" title={v.source}>{v.source}</div>}
                <div className="mt-1 flex items-center justify-between text-xs text-muted-foreground">
                  <span>Day {v.day} · {v.duration}</span>
                  <RowActions onEdit={() => openEdit("video", v as unknown as Record<string, unknown>)} onDelete={() => setVideoItems((current) => current.filter((item) => item.id !== v.id))} />
                </div>
              </CardContent></Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="materials" className="mt-4">
          <UploadForm
            title="Upload Material"
            fields={[
              { key: "name", label: "File name", placeholder: "Handbook.pdf" },
              { key: "day", label: "Day", type: "number", placeholder: "1" },
              { key: "type", label: "Type", placeholder: "PDF / PPT / DOC" },
              { key: "file", label: "File", type: "file" },
            ]}
            submitLabel="Upload"
            onSubmit={addMaterial}
          />
          <div className="mt-4 space-y-2">
            {materialItems.length === 0 && <EmptyRow label="No materials yet." />}
            {materialItems.map((m) => (
              <Card key={m.id}><CardContent className="flex items-center justify-between p-3">
                <div>
                  <div className="text-sm font-medium">{m.name}</div>
                  <div className="text-xs text-muted-foreground">Day {m.day} · {m.type} · {m.size}</div>
                </div>
                <RowActions onEdit={() => openEdit("material", m as unknown as Record<string, unknown>)} onDelete={() => setMaterialItems((current) => current.filter((item) => item.id !== m.id))} />
              </CardContent></Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="assignments" className="mt-4">
          <Card><form onSubmit={addAssignment}><CardContent className="space-y-3 p-4">
            <div className="text-sm font-medium">Create Assignment</div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Title"><Input name="title" placeholder="Assignment title" /></Field>
              <Field label="Day"><Input name="day" type="number" placeholder="1" /></Field>
              <Field label="Due date"><Input name="due" type="date" /></Field>
              <Field label="Marks"><Input name="marks" type="number" placeholder="100" /></Field>
            </div>
            <Field label="Description"><Textarea name="description" rows={3} placeholder="Describe the task…" /></Field>
            <div><Button size="sm" type="submit"><Plus className="mr-1 h-4 w-4" />Create</Button></div>
          </CardContent></form></Card>
          <div className="mt-4 space-y-2">
            {assignmentItems.length === 0 && <EmptyRow label="No assignments yet." />}
            {assignmentItems.map((a) => (
              <Card key={a.id}><CardContent className="flex items-center justify-between p-3">
                <div>
                  <div className="text-sm font-medium">{a.title}</div>
                  <div className="text-xs text-muted-foreground">Day {a.day} · Due {a.due} · {a.marks} marks</div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="capitalize">{a.status}</Badge>
                  <RowActions onEdit={() => openEdit("assignment", a as unknown as Record<string, unknown>)} onDelete={() => setAssignmentItems((current) => current.filter((item) => item.id !== a.id))} />
                </div>
              </CardContent></Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="quizzes" className="mt-4">
          <QuizBuilder onCreate={addQuiz} />
          <div className="mt-4 space-y-3">
            <div className="flex flex-col gap-3 rounded-md border bg-muted/30 p-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-muted-foreground">Jump to date:</span>
                {["all", ...Array.from(new Set(quizItems.map((q) => q.day))).sort((a, b) => a - b)].map((day) => {
                  const active = quizDayFilter === day;
                  const label = day === "all" ? "All" : `Day ${day}`;
                  return (
                    <Button
                      key={day}
                      type="button"
                      size="sm"
                      variant={active ? "default" : "outline"}
                      className="h-7 text-xs"
                      onClick={() => setQuizDayFilter(day as number | "all")}
                    >
                      {label}
                    </Button>
                  );
                })}
              </div>
              <div className="w-full sm:w-48">
                <Select value={String(quizDayFilter)} onValueChange={(v) => setQuizDayFilter(v === "all" ? "all" : Number(v))}>
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue placeholder="Filter by day" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All dates</SelectItem>
                    {Array.from(new Set(quizItems.map((q) => q.day))).sort((a, b) => a - b).map((day) => (
                      <SelectItem key={day} value={String(day)}>
                        Day {day} — {formatDayDate(day)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {Array.from(new Set(quizItems.map((q) => q.day))).sort((a, b) => a - b).filter((day) => quizDayFilter === "all" || day === quizDayFilter).map((day) => (
              <div key={day}>
                <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  <span>Day {day}</span>
                  <Badge variant="secondary" className="text-[10px] font-normal">{formatDayDate(day)}</Badge>
                </div>
                <div className="space-y-2">
                  {quizItems.filter((q) => q.day === day).map((q) => (
                    <Card key={q.id}><CardContent className="p-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-sm font-medium">{q.title}</div>
                          <div className="text-xs text-muted-foreground">{q.questions.length} questions · {q.duration}s</div>
                        </div>
                        <div className="flex items-center gap-1">
                          <Badge variant="outline" className="capitalize">{q.status}</Badge>
                          <Button size="icon" variant="ghost" onClick={() => setEditingQuiz(q)} aria-label="Edit quiz"><Pencil className="h-4 w-4" /></Button>
                          <Button size="icon" variant="ghost" onClick={() => setQuizItems((current) => current.filter((item) => item.id !== q.id))} aria-label="Delete quiz"><Trash2 className="h-4 w-4" /></Button>
                        </div>
                      </div>
                      <ol className="mt-2 space-y-1 pl-4 text-xs list-decimal">
                        {q.questions.map((qq, i) => (
                          <li key={i}>
                            <span className="font-medium">{qq.q}</span>
                            <span className="ml-2 text-muted-foreground">Ans: {qq.opts[qq.answer]}</span>
                          </li>
                        ))}
                      </ol>
                    </CardContent></Card>
                  ))}
                </div>
              </div>
            ))}
            {quizDayFilter !== "all" && quizItems.filter((q) => q.day === quizDayFilter).length === 0 && (
              <EmptyRow label="No quizzes on this day." />
            )}
          </div>
        </TabsContent>

        <TabsContent value="coding" className="mt-4">
          <CodingProblemForm onAdd={addProblem} />
          <div className="mt-4 space-y-2">
            {problemItems.map((p) => (
              <Card key={p.id}><CardContent className="flex items-center justify-between p-3">
                <div>
                  <InlineEdit value={p.title} onSave={(v) => renameItem(setProblemItems, p.id, "title", v)} className="text-sm font-medium" ariaLabel={`Edit ${p.title}`} />
                  <div className="text-xs text-muted-foreground">
                    Day {p.day} · {p.difficulty} · {p.tags.join(", ")}
                    {p.testCases?.length ? ` · ${p.testCases.length} test${p.testCases.length > 1 ? "s" : ""}` : ""}
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <Button size="icon" variant="ghost" onClick={() => setEditingProblem(p)} aria-label="Edit problem"><Pencil className="h-4 w-4" /></Button>
                  <Button size="icon" variant="ghost" onClick={() => setProblemItems((current) => current.filter((item) => item.id !== p.id))} aria-label="Delete problem"><Trash2 className="h-4 w-4" /></Button>
                </div>
              </CardContent></Card>
            ))}
          </div>
          <Dialog open={!!editingProblem} onOpenChange={(o) => !o && setEditingProblem(null)}>
            <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
              <DialogHeader><DialogTitle>Edit Coding Problem</DialogTitle></DialogHeader>
              {editingProblem && (
                <CodingProblemForm
                  initial={editingProblem}
                  onAdd={(p) => { updateProblem(p); setEditingProblem(null); }}
                  submitLabel="Save Changes"
                  hideHeader
                />
              )}
            </DialogContent>
          </Dialog>


        </TabsContent>
      </Tabs>

      {editing && (
        <AdminActionDialog
          open={!!editing}
          onOpenChange={(o) => !o && setEditing(null)}
          title={editConfigs[editing.kind].title}
          submitLabel="Save Changes"
          fields={editConfigs[editing.kind].fields}
          values={editValues}
          onValueChange={setEditField}
          onSubmit={submitEdit}
        />
      )}

      <Dialog open={!!editingQuiz} onOpenChange={(o) => !o && setEditingQuiz(null)}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Edit Quiz</DialogTitle></DialogHeader>
          {editingQuiz && (
            <QuizBuilder
              initial={{ title: editingQuiz.title, day: editingQuiz.day, duration: editingQuiz.duration, questions: editingQuiz.questions }}
              onCreate={updateQuiz}
              submitLabel="Save Changes"
              hideHeader
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="space-y-1">
      <Label className="text-xs">{label}</Label>
      {children}
    </div>
  );
}

type DraftTest = { input: string; expected: string; hidden: boolean };
const emptyTest = (): DraftTest => ({ input: "", expected: "", hidden: false });

function CodingProblemForm({ onAdd, initial, submitLabel, hideHeader }: { onAdd: (p: ProblemItem) => void; initial?: ProblemItem; submitLabel?: string; hideHeader?: boolean }) {
  const [tests, setTests] = useState<DraftTest[]>(
    initial?.testCases?.length
      ? initial.testCases.map((t) => ({
          input: t.input.map((v) => JSON.stringify(v)).join(", "),
          expected: JSON.stringify(t.expected),
          hidden: !!t.hidden,
        }))
      : [emptyTest()]
  );

  const update = (i: number, patch: Partial<DraftTest>) =>
    setTests((prev) => prev.map((t, idx) => (idx === i ? { ...t, ...patch } : t)));
  const remove = (i: number) =>
    setTests((prev) => (prev.length === 1 ? [emptyTest()] : prev.filter((_, idx) => idx !== i)));

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget).entries()) as Record<string, string>;
    let parsed: ProblemItem["testCases"];
    try {
      parsed = tests
        .filter((t) => t.input.trim() || t.expected.trim())
        .map((t, i) => {
          const input = JSON.parse(`[${t.input.trim() || ""}]`);
          const expected = JSON.parse(t.expected.trim() || "null");
          if (!Array.isArray(input)) throw new Error(`Test ${i + 1}: input must be arguments`);
          return { input, expected, hidden: t.hidden };
        });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Invalid test case JSON");
      return;
    }
    if (parsed.length === 0) {
      toast.error("Add at least one test case");
      return;
    }
    const id = initial?.id ?? `problem-${Date.now()}-${Math.round(Math.random() * 1000)}`;
    onAdd({
      id,
      title: data.title?.trim() || initial?.title || "New coding problem",
      day: Number(data.day || initial?.day || 1),
      difficulty: (data.difficulty || initial?.difficulty || "Easy") as CodingDifficulty,
      status: initial?.status ?? "pending",
      tags: (data.tags || initial?.tags.join(", ") || "practice").split(",").map((t) => t.trim()).filter(Boolean),
      acceptance: initial?.acceptance ?? 0,
      timeLimit: Number(data.timeLimit || initial?.timeLimit || 20),
      description: data.description?.trim() || initial?.description || "Solve the problem.",
      starter: data.starter || initial?.starter || "function solve() {\n  // ...\n}",
      fnName: data.fnName?.trim() || initial?.fnName || "solve",
      examples: initial?.examples ?? [{ input: "sample input", output: "sample output" }],
      testCases: parsed,
    });
    if (!initial) {
      event.currentTarget.reset();
      setTests([emptyTest()]);
    }
  };

  return (
    <Card><form onSubmit={handleSubmit}><CardContent className="space-y-3 p-4">
      {!hideHeader && <div className="text-sm font-medium">Add Coding Problem</div>}
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Title"><Input name="title" placeholder="Problem title" defaultValue={initial?.title} /></Field>
        <Field label="Day"><Input name="day" type="number" placeholder="1" defaultValue={initial?.day} /></Field>
        <Field label="Difficulty">
          <select name="difficulty" defaultValue={initial?.difficulty ?? "Easy"} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
        </Field>
        <Field label="Tags (comma-separated)"><Input name="tags" placeholder="array, hash-map" defaultValue={initial?.tags.join(", ")} /></Field>
        <Field label="Function name"><Input name="fnName" placeholder="reverseString" defaultValue={initial?.fnName} /></Field>
        <Field label="Time limit (min)"><Input name="timeLimit" type="number" placeholder="20" defaultValue={initial?.timeLimit} /></Field>
      </div>
      <Field label="Description"><Textarea name="description" rows={3} placeholder="Problem statement…" defaultValue={initial?.description} /></Field>
      <Field label="Starter code"><Textarea name="starter" rows={4} className="font-mono text-xs" placeholder={"function solve() {\n  // ...\n}"} defaultValue={initial?.starter} /></Field>


      <div className="space-y-2 rounded-lg border bg-muted/30 p-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FlaskConical className="h-4 w-4 text-primary" />
            <Label className="text-xs font-medium">Test Cases</Label>
            <Badge variant="secondary">{tests.length}</Badge>
          </div>
          <Button type="button" size="sm" variant="outline" onClick={() => setTests((p) => [...p, emptyTest()])}>
            <Plus className="mr-1 h-3.5 w-3.5" /> Add
          </Button>
        </div>
        <p className="text-[11px] text-muted-foreground">
          Input = comma-separated JSON args (e.g. <code>"hello"</code> or <code>[1,2], 3</code>).
          Expected = JSON (e.g. <code>"olleh"</code>, <code>[1,2]</code>, <code>true</code>).
        </p>
        <div className="space-y-2">
          {tests.map((t, i) => (
            <div key={i} className="rounded-md border bg-background p-2">
              <div className="mb-1.5 flex items-center justify-between">
                <Badge variant="outline">Test #{i + 1}</Badge>
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Checkbox checked={t.hidden} onCheckedChange={(v) => update(i, { hidden: Boolean(v) })} />
                    Hidden
                  </label>
                  <Button type="button" size="icon" variant="ghost" className="h-6 w-6" onClick={() => remove(i)} aria-label="Remove test">
                    <X className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
              <div className="grid gap-1.5 sm:grid-cols-2">
                <Input className="font-mono text-xs" placeholder='Input args, e.g. "hello"' value={t.input} onChange={(e) => update(i, { input: e.target.value })} />
                <Input className="font-mono text-xs" placeholder='Expected, e.g. "olleh"' value={t.expected} onChange={(e) => update(i, { expected: e.target.value })} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div><Button size="sm" type="submit"><Plus className="mr-1 h-4 w-4" />{submitLabel ?? "Add Problem"}</Button></div>
    </CardContent></form></Card>
  );
}



type FieldSpec = { key: string; label: string; type?: string; placeholder?: string };
function UploadForm({ title, fields, submitLabel, onSubmit }: { title: string; fields: FieldSpec[]; submitLabel: string; onSubmit: (values: Record<string, string>) => void }) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget).entries()) as Record<string, string>;
    onSubmit(values);
    event.currentTarget.reset();
  };

  return (
    <Card><form onSubmit={handleSubmit}><CardContent className="space-y-3 p-4">
      <div className="text-sm font-medium">{title}</div>
      <div className="grid gap-3 sm:grid-cols-2">
        {fields.map((f) => (
          <Field key={f.key} label={f.label}>
            <Input name={f.key} type={f.type ?? "text"} placeholder={f.placeholder} />
          </Field>
        ))}
      </div>
      <Separator />
      <div><Button size="sm" type="submit"><Upload className="mr-1 h-4 w-4" />{submitLabel}</Button></div>
    </CardContent></form></Card>
  );
}

function LessonForm({ moduleName, onAdd }: { moduleName: string; onAdd: (moduleName: string, lesson: string) => void }) {
  const [lesson, setLesson] = useState("");

  return (
    <form
      className="mt-2 flex gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        onAdd(moduleName, lesson);
        setLesson("");
      }}
    >
      <Input value={lesson} onChange={(event) => setLesson(event.target.value)} placeholder="Add lesson title…" className="h-8 text-xs" />
      <Button size="sm" variant="outline" type="submit">Add Lesson</Button>
    </form>
  );
}

function RowActions({ onEdit, onDelete }: { onEdit: () => void; onDelete: () => void }) {
  return (
    <div className="flex gap-1">
      <Button size="icon" variant="ghost" onClick={onEdit} aria-label="Edit item"><Pencil className="h-4 w-4" /></Button>
      <Button size="icon" variant="ghost" onClick={onDelete} aria-label="Delete item"><Trash2 className="h-4 w-4" /></Button>
    </div>
  );
}

function EmptyRow({ label }: { label: string }) {
  return <div className="rounded-md border border-dashed p-4 text-center text-xs text-muted-foreground">{label}</div>;
}

function InlineEdit({
  value,
  onSave,
  className,
  ariaLabel,
}: {
  value: string;
  onSave: (next: string) => void;
  className?: string;
  ariaLabel?: string;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);

  if (!editing) {
    const start = () => { setDraft(value); setEditing(true); };
    return (
      <span className="inline-flex items-center gap-1">
        <button
          type="button"
          onClick={start}
          aria-label={ariaLabel}
          className={`text-left hover:underline decoration-dotted underline-offset-4 ${className ?? ""}`}
        >
          {value}
        </button>
        <Button
          size="icon"
          variant="ghost"
          className="h-6 w-6 opacity-70 hover:opacity-100"
          onClick={start}
          aria-label={ariaLabel ?? "Edit"}
          type="button"
        >
          <Pencil className="h-3.5 w-3.5" />
        </Button>
      </span>
    );
  }

  const commit = () => {
    setEditing(false);
    if (draft.trim() && draft !== value) onSave(draft);
  };

  return (
    <Input
      autoFocus
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          commit();
        } else if (e.key === "Escape") {
          setEditing(false);
        }
      }}
      className={`h-7 text-xs ${className ?? ""}`}
    />
  );
}

type QuizQuestion = { q: string; opts: string[]; answer: number };

function QuizBuilder({ onCreate, initial, submitLabel, hideHeader }: { onCreate: (payload: { title: string; day: number; duration: number; questions: QuizQuestion[] }) => void; initial?: { title: string; day: number; duration: number; questions: QuizQuestion[] }; submitLabel?: string; hideHeader?: boolean }) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [date, setDate] = useState(initial ? toISO(dayToDate(initial.day)) : toISO(COURSE_START));
  const [duration, setDuration] = useState(String(initial?.duration ?? "600"));
  const [questions, setQuestions] = useState<QuizQuestion[]>(initial?.questions?.length ? initial.questions.map((q) => ({ ...q, opts: [...q.opts] })) : [{ q: "", opts: ["", "", "", ""], answer: 0 }]);

  const updateQ = (i: number, patch: Partial<QuizQuestion>) => {
    setQuestions((cur) => cur.map((q, idx) => (idx === i ? { ...q, ...patch } : q)));
  };
  const updateOpt = (i: number, oi: number, value: string) => {
    setQuestions((cur) => cur.map((q, idx) => (idx === i ? { ...q, opts: q.opts.map((o, j) => (j === oi ? value : o)) } : q)));
  };

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cleaned = questions
      .map((q) => ({ q: q.q.trim(), opts: q.opts.map((o) => o.trim()), answer: q.answer }))
      .filter((q) => q.q && q.opts.every((o) => o));
    onCreate({ title, day: dateToDay(date), duration: Number(duration) || 600, questions: cleaned });
    if (!initial) {
      setTitle("");
      setDate(toISO(COURSE_START));
      setDuration("600");
      setQuestions([{ q: "", opts: ["", "", "", ""], answer: 0 }]);
    }
  };

  return (
    <Card><form onSubmit={submit}><CardContent className="space-y-3 p-4">
      {!hideHeader && <div className="text-sm font-medium">Create Quiz</div>}
      <div className="grid gap-3 sm:grid-cols-3">
        <Field label="Title"><Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Quiz title" /></Field>
        <Field label="Date"><Input value={date} onChange={(e) => setDate(e.target.value)} type="date" /></Field>
        <Field label="Duration (sec)"><Input value={duration} onChange={(e) => setDuration(e.target.value)} type="number" placeholder="600" /></Field>
      </div>

      <Separator />
      <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Questions & Answers</div>

      <div className="space-y-3">
        {questions.map((q, i) => (
          <div key={i} className="rounded-md border p-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-medium text-muted-foreground">Q{i + 1}</div>
              {questions.length > 1 && (
                <Button type="button" size="icon" variant="ghost" onClick={() => setQuestions((c) => c.filter((_, idx) => idx !== i))} aria-label="Remove question"><Trash2 className="h-4 w-4" /></Button>
              )}
            </div>
            <Input value={q.q} onChange={(e) => updateQ(i, { q: e.target.value })} placeholder="Question text" />
            <div className="grid gap-2 sm:grid-cols-2">
              {q.opts.map((o, oi) => (
                <label key={oi} className={`flex items-center gap-2 rounded-md border px-2 py-1 text-xs ${q.answer === oi ? "border-primary bg-primary/5" : ""}`}>
                  <input type="radio" name={`answer-${i}`} checked={q.answer === oi} onChange={() => updateQ(i, { answer: oi })} />
                  <Input value={o} onChange={(e) => updateOpt(i, oi, e.target.value)} placeholder={`Option ${String.fromCharCode(65 + oi)}`} className="h-7 text-xs" />
                </label>
              ))}
            </div>
            <div className="text-[10px] text-muted-foreground">Tick the radio next to the correct answer.</div>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-2">
        <Button type="button" size="sm" variant="outline" onClick={() => setQuestions((c) => [...c, { q: "", opts: ["", "", "", ""], answer: 0 }])}>
          <Plus className="mr-1 h-4 w-4" />Add Question
        </Button>
        <Button size="sm" type="submit"><Plus className="mr-1 h-4 w-4" />{submitLabel ?? "Create Quiz"}</Button>
      </div>
    </CardContent></form></Card>
  );
}
