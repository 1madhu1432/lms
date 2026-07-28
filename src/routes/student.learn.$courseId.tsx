import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  ArrowLeft, PlayCircle, CheckCircle2, FileText, FileCode, Presentation, Download, Eye,
  Video as VideoIcon, Calendar, Clock, ExternalLink, Award, Play, Pause, ChevronDown, ChevronsDownUp, ChevronsUpDown,
  Star, ThumbsUp, ThumbsDown,
} from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { courses, liveClasses, recordedVideos, materials, assignments, quizzes, codingProblems, type Course } from "@/data/mock";
import { VideoPlayerDialog } from "@/components/video-player-dialog";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { MaterialPreviewDialog } from "@/components/material-preview-dialog";
import { downloadCertificatePdf } from "@/lib/certificate-download";


export const Route = createFileRoute("/student/learn/$courseId")({
  loader: ({ params }) => {
    const course = courses.find((c) => c.id === params.courseId);
    if (!course) throw notFound();
    return { course };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `Learning: ${loaderData?.course.title ?? "Course"} — Lumen LMS` },
      { name: "description", content: `Continue learning ${loaderData?.course.title ?? "your course"}.` },
      { property: "og:title", content: `Learning: ${loaderData?.course.title ?? "Course"}` },
      { property: "og:description", content: "Continue your course." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Learn,
});

const materialIcon: Record<string, typeof FileText> = {
  PDF: FileText, PPT: Presentation, Source: FileCode, DOC: FileText,
};

const tabs = [
  { id: "syllabus", label: "Syllabus" },
  { id: "live", label: "Live Classes" },
  { id: "recorded", label: "Recorded" },
  { id: "materials", label: "Materials" },
  { id: "assignments", label: "Assignments" },
  { id: "quiz", label: "Quiz" },
  { id: "coding", label: "Coding Practice" },
  { id: "results", label: "Results" },
  { id: "certificate", label: "Certificate" },
];

function groupByDay<T extends { day: number }>(items: T[]): [number, T[]][] {
  const map = new Map<number, T[]>();
  for (const it of items) {
    const arr = map.get(it.day) ?? [];
    arr.push(it);
    map.set(it.day, arr);
  }
  return [...map.entries()].sort((a, b) => a[0] - b[0]);
}

const COURSE_START = new Date(2026, 6, 20); // 20 Jul 2026
function dayToDate(day: number) {
  const d = new Date(COURSE_START);
  d.setDate(d.getDate() + (day - 1));
  return d;
}
function formatDayDate(day: number) {
  return dayToDate(day).toLocaleDateString(undefined, { weekday: "short", day: "2-digit", month: "short" });
}
function formatDayBadge(day: number) {
  return dayToDate(day).toLocaleDateString(undefined, { day: "2-digit", month: "short" });
}

function DayTimeline<T extends { day: number }>({
  items,
  children,
  renderHeaderMeta,
}: {
  items: T[];
  children: (day: number, dayItems: T[]) => React.ReactNode;
  renderHeaderMeta?: (day: number, dayItems: T[]) => React.ReactNode;
}) {
  const groups = groupByDay(items);
  const [open, setOpen] = useState<Record<number, boolean>>(() =>
    Object.fromEntries(groups.map(([d]) => [d, true])),
  );
  const allOpen = groups.every(([d]) => open[d]);
  const toggleAll = () => {
    const next = !allOpen;
    setOpen(Object.fromEntries(groups.map(([d]) => [d, next])));
  };
  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button size="sm" variant="outline" onClick={toggleAll}>
          {allOpen ? (
            <><ChevronsDownUp className="mr-1 h-3.5 w-3.5" /> Collapse all</>
          ) : (
            <><ChevronsUpDown className="mr-1 h-3.5 w-3.5" /> Expand all</>
          )}
        </Button>
      </div>
      {groups.map(([day, dayItems]) => {
        const isOpen = open[day] ?? true;
        return (
          <section key={day} className="rounded-xl border bg-card">
            <button
              type="button"
              onClick={() => setOpen((s) => ({ ...s, [day]: !isOpen }))}
              className="flex w-full items-center gap-3 rounded-xl p-3 text-left transition hover:bg-accent/50"
              aria-expanded={isOpen}
            >
              <div className="grid h-8 w-14 place-items-center rounded-lg bg-primary/10 px-1 text-[10px] font-semibold leading-tight text-primary">{formatDayBadge(day)}</div>
              <div className="text-sm font-semibold">{formatDayDate(day)}</div>
              {renderHeaderMeta ? (
                <div className="flex flex-wrap items-center gap-1.5">{renderHeaderMeta(day, dayItems)}</div>
              ) : (
                <Badge variant="outline" className="text-xs">{dayItems.length}</Badge>
              )}
              <ChevronDown className={`ml-auto h-4 w-4 text-muted-foreground transition ${isOpen ? "rotate-180" : ""}`} />
            </button>
            {isOpen && (
              <div className="border-t p-3 sm:p-4">
                {children(day, dayItems)}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}

function Learn() {
  const { course } = Route.useLoaderData() as { course: Course };

  return (
    <div>
      <Button variant="ghost" size="sm" asChild className="mb-3 -ml-3">
        <Link to="/student/courses"><ArrowLeft className="mr-1 h-4 w-4" /> All courses</Link>
      </Button>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <div className="text-xs uppercase tracking-wide text-muted-foreground">{course.category}</div>
          <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">{course.title}</h1>
          <div className="mt-1 text-sm text-muted-foreground">By {course.trainer}</div>
        </div>
        <div className="w-full max-w-xs">
          <div className="mb-1 flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Overall progress</span>
            <span className="font-medium">{course.progress}%</span>
          </div>
          <Progress value={course.progress} />
        </div>
      </div>

      <Tabs defaultValue="syllabus" className="w-full">
        <TabsList className="w-full justify-start overflow-x-auto">
          {tabs.map((t) => (
            <TabsTrigger key={t.id} value={t.id}>
              {t.label}
            </TabsTrigger>
          ))}
        </TabsList>
        <div className="mt-4">
          <TabsContent value="syllabus">
            <div className="space-y-4">
              {course.syllabus.map((m, i) => (
                <Card key={m.module}>
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <div className="grid h-8 w-8 place-items-center rounded-lg bg-primary/10 text-sm font-semibold text-primary">{i + 1}</div>
                      <CardTitle className="text-base">{m.module}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {m.chapters.map((ch) => (
                      <div key={ch.title} className="rounded-lg border p-3">
                        <div className="text-sm font-medium">{ch.title}</div>
                        <ul className="mt-2 space-y-1.5">
                          {ch.lessons.map((l, li) => (
                            <li key={l} className="flex items-center justify-between text-sm">
                              <span className="inline-flex items-center gap-2">
                                {li < 2 ? <CheckCircle2 className="h-4 w-4 text-success" /> : <Play className="h-4 w-4 text-muted-foreground" />}
                                {l}
                              </span>
                              <span className="text-xs text-muted-foreground">{10 + li * 2} min</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="live">
            <DayTimeline items={liveClasses}>
              {(day, items) => (
                <div className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    {items.map((l) => (
                      <Card key={l.id}>
                        <CardContent className="p-5">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <div className="font-medium">{l.topic}</div>
                              <div className="text-xs text-muted-foreground">{l.course} · {l.trainer}</div>
                            </div>
                            <Badge variant={l.platform === "Zoom" ? "default" : "secondary"}>{l.platform}</Badge>
                          </div>
                          <div className="mt-3 flex items-center gap-4 text-xs text-muted-foreground">
                            <span className="inline-flex items-center gap-1"><Calendar className="h-3 w-3" /> {l.date}</span>
                            <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" /> {l.time}</span>
                          </div>
                          <div className="mt-4 flex gap-2">
                            <Button size="sm" className="flex-1"><VideoIcon className="mr-1 h-4 w-4" /> Join Zoom</Button>
                            <Button size="sm" variant="outline" className="flex-1"><ExternalLink className="mr-1 h-4 w-4" /> Google Meet</Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                  <DailyClassReview day={day} />
                </div>
              )}
            </DayTimeline>
          </TabsContent>


          <TabsContent value="recorded">
            <RecordedTab />
          </TabsContent>





          <TabsContent value="materials">
            <MaterialsTab />
          </TabsContent>


          <TabsContent value="assignments">
            <AssignmentsPanel />
          </TabsContent>

          <TabsContent value="quiz">
            <QuizPanel />
          </TabsContent>

          <TabsContent value="coding">
            <CodingPracticePanel />
          </TabsContent>

          <TabsContent value="results">
            <ResultsPanel courseProgress={course.progress} />
          </TabsContent>

          <TabsContent value="certificate">
            <CertificatePanel course={course} completed={course.progress === 100} />
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}

function RecordedTab() {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const active = activeIdx != null ? recordedVideos[activeIdx] : null;
  return (
    <>
      <DayTimeline items={recordedVideos}>
        {(_day, items) => (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((v) => {
              const idx = recordedVideos.findIndex((r) => r.id === v.id);
              const isActive = activeIdx === idx;
              return (
              <Card key={v.id} className={cn("overflow-hidden pt-0", isActive && "ring-2 ring-primary border-primary")}>
                <button
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  className="group relative aspect-video w-full overflow-hidden bg-muted"
                >
                  <img src={v.thumb} alt={v.title} className="h-full w-full object-cover" loading="lazy" />
                  <div className="absolute inset-0 grid place-items-center bg-black/30 opacity-0 transition group-hover:opacity-100">
                    <PlayCircle className="h-12 w-12 text-white" />
                  </div>
                  {isActive && (
                    <div className="absolute left-2 top-2 rounded bg-primary px-2 py-0.5 text-xs font-semibold text-primary-foreground shadow">
                      Now Playing
                    </div>
                  )}
                  <Badge className="absolute right-2 top-2" variant="secondary">{v.duration}</Badge>
                </button>
                <CardContent className="p-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0 truncate text-sm font-medium">{v.title}</div>
                    {v.watched && <CheckCircle2 className="h-4 w-4 shrink-0 text-success" />}
                  </div>
                  <Button
                    variant={isActive ? "default" : "outline"}
                    size="sm"
                    className="mt-2 w-full"
                    onClick={() => setActiveIdx(idx)}
                  >
                    {isActive ? (
                      <><Pause className="mr-1 h-3.5 w-3.5" /> Playing</>
                    ) : (
                      <><Play className="mr-1 h-3.5 w-3.5" /> Watch</>
                    )}
                  </Button>
                </CardContent>
              </Card>
              );
            })}
          </div>
        )}
      </DayTimeline>
      <VideoPlayerDialog
        open={active != null}
        onOpenChange={(o) => !o && setActiveIdx(null)}
        title={active?.title ?? ""}
        poster={active?.thumb}
        hasPrev={activeIdx != null && activeIdx > 0}
        hasNext={activeIdx != null && activeIdx < recordedVideos.length - 1}
        onPrev={() => setActiveIdx((i) => (i != null && i > 0 ? i - 1 : i))}
        onNext={() => setActiveIdx((i) => (i != null && i < recordedVideos.length - 1 ? i + 1 : i))}
      />
    </>
  );
}

function MaterialsTab() {
  const { courseId } = Route.useParams();
  const [preview, setPreview] = useState<typeof materials[number] | null>(null);
  const [bulkBusy, setBulkBusy] = useState(false);

  const courseMaterials = materials.filter((m) => m.courseId === courseId);

  const buildBlob = (m: typeof materials[number]) => {
    const content = `${m.name}\n\nType: ${m.type}\nSize: ${m.size}\nDay: ${m.day}\n\n(Demo file generated locally — replace with real asset URL in production.)`;
    const mime = m.type === "PDF" ? "application/pdf" : m.type === "Source" ? "application/zip" : "text/plain";
    return new Blob([content], { type: mime });
  };

  const triggerDownload = (m: typeof materials[number]) => {
    const url = URL.createObjectURL(buildBlob(m));
    const a = document.createElement("a");
    a.href = url;
    a.download = m.name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const download = (m: typeof materials[number]) => {
    triggerDownload(m);
    toast.success(`Downloading ${m.name}`);
  };

  const downloadAll = async () => {
    if (!courseMaterials.length || bulkBusy) return;
    setBulkBusy(true);
    const t = toast.loading(`Preparing ${courseMaterials.length} files…`);
    for (let i = 0; i < courseMaterials.length; i++) {
      triggerDownload(courseMaterials[i]);
      // Stagger so browsers accept multiple downloads
      await new Promise((r) => setTimeout(r, 250));
    }
    toast.success(`Downloaded ${courseMaterials.length} files`, { id: t });
    setBulkBusy(false);
  };

  return (
    <>
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="text-sm text-muted-foreground">
          {courseMaterials.length} file{courseMaterials.length === 1 ? "" : "s"} in this course
        </div>
        <Button
          size="sm"
          onClick={downloadAll}
          disabled={!courseMaterials.length || bulkBusy}
        >
          <Download className="mr-2 h-4 w-4" />
          {bulkBusy ? "Downloading…" : "Download all"}
        </Button>
      </div>

      <DayTimeline items={courseMaterials}>
        {(_day, items) => (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((m) => {
              const Icon = materialIcon[m.type] ?? FileText;
              return (
                <Card key={m.id}>
                  <CardContent className="flex items-center gap-3 p-4">
                    <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium">{m.name}</div>
                      <div className="text-xs text-muted-foreground">{m.type} · {m.size}</div>
                    </div>
                    <div className="flex gap-1">
                      <Button size="icon" variant="ghost" aria-label="View" onClick={() => setPreview(m)}>
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button size="icon" variant="ghost" aria-label="Download" onClick={() => download(m)}>
                        <Download className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </DayTimeline>

      <MaterialPreviewDialog
        material={preview}
        onClose={() => setPreview(null)}
        onDownload={(m) => download(m as typeof materials[number])}
      />

    </>
  );
}






function DailyClassReview({ day }: { day: number }) {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [sentiment, setSentiment] = useState<"good" | "bad" | null>(null);
  const [comment, setComment] = useState("");
  const [submitted, setSubmitted] = useState(false);

  if (submitted) {
    return (
      <Card className="border-success/40 bg-success/5">
        <CardContent className="flex items-center gap-3 p-4 text-sm">
          <CheckCircle2 className="h-5 w-5 text-success" />
          <div>
            <div className="font-medium">Thanks for rating Day {day}!</div>
            <div className="text-xs text-muted-foreground">Your feedback helps the trainer improve.</div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const submit = () => {
    if (!rating) return toast.error("Please select a star rating");
    setSubmitted(true);
    toast.success(`Day ${day} review submitted (${rating}★)`);
  };

  return (
    <Card className="border-dashed">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm">Rate today's class · Day {day}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              onMouseEnter={() => setHover(n)}
              onMouseLeave={() => setHover(0)}
              onClick={() => setRating(n)}
              aria-label={`${n} star`}
            >
              <Star className={`h-6 w-6 transition ${n <= (hover || rating) ? "fill-warning text-warning" : "text-muted-foreground/40"}`} />
            </button>
          ))}
          {rating > 0 && <span className="ml-2 text-xs text-muted-foreground">{rating}/5</span>}
        </div>
        <div className="flex gap-2">
          <Button
            type="button"
            size="sm"
            variant={sentiment === "good" ? "default" : "outline"}
            onClick={() => setSentiment("good")}
          >
            <ThumbsUp className="mr-1.5 h-3.5 w-3.5" /> Good
          </Button>
          <Button
            type="button"
            size="sm"
            variant={sentiment === "bad" ? "default" : "outline"}
            onClick={() => setSentiment("bad")}
          >
            <ThumbsDown className="mr-1.5 h-3.5 w-3.5" /> Bad
          </Button>
        </div>
        <Textarea
          rows={2}
          placeholder="Optional feedback for the trainer…"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
        />
        <div className="flex justify-end">
          <Button size="sm" onClick={submit}>Submit review</Button>
        </div>
      </CardContent>
    </Card>
  );
}

function AssignmentsPanel() {
  const [tab, setTab] = useState<"pending" | "submitted" | "completed">("pending");
  const list = assignments.filter((a) => a.status === tab);
  const [selected, setSelected] = useState<string | null>(null);
  const active = list.find((a) => a.id === selected) ?? list[0];

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <div className="lg:col-span-1">
        <Tabs value={tab} onValueChange={(v) => { setTab(v as typeof tab); setSelected(null); }}>
          <TabsList className="w-full">
            <TabsTrigger value="pending" className="flex-1">Pending</TabsTrigger>
            <TabsTrigger value="submitted" className="flex-1">Submitted</TabsTrigger>
            <TabsTrigger value="completed" className="flex-1">Completed</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="mt-3">
          {list.length === 0 ? (
            <div className="rounded-lg border p-4 text-sm text-muted-foreground">No {tab} assignments.</div>
          ) : (
            <DayTimeline
              items={list}
              renderHeaderMeta={(day) => {
                const dayAll = assignments.filter((a) => a.day === day);
                const p = dayAll.filter((a) => a.status === "pending").length;
                const s = dayAll.filter((a) => a.status === "submitted").length;
                const c = dayAll.filter((a) => a.status === "completed").length;
                return (
                  <>
                    {p > 0 && <Badge variant="outline" className="text-xs">Pending {p}</Badge>}
                    {s > 0 && <Badge variant="secondary" className="text-xs">Submitted {s}</Badge>}
                    {c > 0 && <Badge className="bg-success/15 text-success hover:bg-success/15 text-xs">Completed {c}</Badge>}
                  </>
                );
              }}
            >
              {(_day, items) => (
                <div className="space-y-2">
                  {items.map((a) => (
                    <button
                      key={a.id}
                      onClick={() => setSelected(a.id)}
                      className={`w-full rounded-lg border p-3 text-left transition hover:border-primary/50 ${(active?.id === a.id) ? "border-primary bg-primary/5" : ""}`}
                    >
                      <div className="text-sm font-medium">{a.title}</div>
                      <div className="mt-1 text-xs text-muted-foreground">Due {a.due} · {a.marks} marks</div>
                    </button>
                  ))}
                </div>
              )}
            </DayTimeline>
          )}
        </div>


      </div>

      <div className="lg:col-span-2">
        {active ? (
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="text-lg">{active.title}</CardTitle>
                <Badge variant={active.status === "completed" ? "default" : "secondary"} className="capitalize">
                  {active.status}
                </Badge>
              </div>
              <div className="text-xs text-muted-foreground">Due {active.due} · {active.marks} marks</div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">{active.description}</p>

              {"score" in active && active.score !== undefined ? (
                <div className="mt-4 rounded-lg border p-4">
                  <div className="text-xs uppercase text-muted-foreground">Your Score</div>
                  <div className="text-2xl font-semibold">{active.score} / {active.marks}</div>
                </div>
              ) : active.id === "a3" ? (
                <CodingAssignmentUI />
              ) : (
                <div className="mt-4 space-y-3">
                  <Label htmlFor="submission">Your submission</Label>
                  <Textarea id="submission" placeholder="Paste your solution or a link to your repo…" rows={6} />
                  <div className="flex justify-end gap-2">
                    <Button variant="outline">Save Draft</Button>
                    <Button>Submit</Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="rounded-lg border p-6 text-sm text-muted-foreground">Select an assignment to view details.</div>
        )}
      </div>
    </div>
  );
}

function CodingAssignmentUI() {
  const [code, setCode] = useState(
    `function twoSum(nums, target) {\n  const map = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const need = target - nums[i];\n    if (map.has(need)) return [map.get(need), i];\n    map.set(nums[i], i);\n  }\n  return [];\n}`,
  );
  const [ran, setRan] = useState(false);
  return (
    <div className="mt-4 space-y-3">
      <div className="rounded-lg border bg-muted/40 p-3 text-sm">
        <div className="font-medium">Problem</div>
        <p className="mt-1 text-muted-foreground">Given nums = [2,7,11,15] and target = 9, return indices of the two numbers that add up to target.</p>
      </div>
      <div className="flex items-center justify-between gap-2">
        <Select defaultValue="javascript">
          <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="javascript">JavaScript</SelectItem>
            <SelectItem value="python">Python</SelectItem>
            <SelectItem value="java">Java</SelectItem>
            <SelectItem value="cpp">C++</SelectItem>
          </SelectContent>
        </Select>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setRan(true)}>Run</Button>
          <Button onClick={() => setRan(true)}>Submit</Button>
        </div>
      </div>
      <Textarea
        value={code}
        onChange={(e) => setCode(e.target.value)}
        rows={12}
        className="font-mono text-xs leading-relaxed"
        spellCheck={false}
      />
      {ran && (
        <div className="rounded-lg border bg-background p-3 font-mono text-xs">
          <div className="mb-1 flex items-center gap-2 text-success">
            <CheckCircle2 className="h-4 w-4" /> All test cases passed (3/3)
          </div>
          <div className="text-muted-foreground">
            ✓ Case 1: [2,7,11,15], 9 → [0,1]<br />
            ✓ Case 2: [3,2,4], 6 → [1,2]<br />
            ✓ Case 3: [3,3], 6 → [0,1]
          </div>
        </div>
      )}
    </div>
  );
}

type QuizItem = (typeof quizzes)[number];

function QuizRunner({ quiz, onExit }: { quiz: QuizItem; onExit: () => void }) {
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [seconds, setSeconds] = useState(quiz.duration);
  const q = quiz.questions[i];
  const score = quiz.questions.reduce((acc, qq, idx) => acc + (answers[idx] === qq.answer ? 1 : 0), 0);

  if (submitted) {
    return (
      <Card>
        <CardHeader><CardTitle>Quiz Result — Day {quiz.day}</CardTitle></CardHeader>
        <CardContent className="text-center">
          <div className="mx-auto grid h-24 w-24 place-items-center rounded-full bg-success/15 text-4xl font-bold text-success">
            {score}/{quiz.questions.length}
          </div>
          <div className="mt-3 text-sm text-muted-foreground">
            You scored {Math.round((score / quiz.questions.length) * 100)}%.
          </div>
          <div className="mt-4 flex justify-center gap-2">
            <Button variant="outline" onClick={onExit}>Back to quizzes</Button>
            <Button onClick={() => { setSubmitted(false); setI(0); setAnswers({}); setSeconds(quiz.duration); }}>Retake</Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle>{quiz.title}</CardTitle>
            <div className="mt-1 text-xs text-muted-foreground">Day {quiz.day}</div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="font-mono">
              <Clock className="mr-1 h-3 w-3" />
              {String(Math.floor(seconds / 60)).padStart(2, "0")}:{String(seconds % 60).padStart(2, "0")}
            </Badge>
            <Button size="sm" variant="ghost" onClick={onExit}>Exit</Button>
          </div>
        </div>
        <div className="mt-2 text-xs text-muted-foreground">Question {i + 1} of {quiz.questions.length}</div>
        <Progress value={((i + 1) / quiz.questions.length) * 100} className="mt-2" />
      </CardHeader>
      <CardContent>
        <div className="text-base font-medium">{q.q}</div>
        <RadioGroup
          value={answers[i]?.toString() ?? ""}
          onValueChange={(v) => setAnswers({ ...answers, [i]: Number(v) })}
          className="mt-4 space-y-2"
        >
          {q.opts.map((opt, oi) => (
            <label key={oi} className="flex cursor-pointer items-center gap-3 rounded-lg border p-3 hover:bg-accent/50">
              <RadioGroupItem value={oi.toString()} id={`q${i}-${oi}`} />
              <span className="text-sm">{opt}</span>
            </label>
          ))}
        </RadioGroup>
        <div className="mt-6 flex justify-between">
          <Button variant="outline" disabled={i === 0} onClick={() => setI(i - 1)}>Previous</Button>
          {i < quiz.questions.length - 1 ? (
            <Button onClick={() => setI(i + 1)}>Next</Button>
          ) : (
            <Button onClick={() => { setSubmitted(true); setSeconds(seconds); }}>Submit Quiz</Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function QuizPanel() {
  const [activeId, setActiveId] = useState<string | null>(null);
  const active = quizzes.find((q) => q.id === activeId);
  if (active) return <QuizRunner quiz={active} onExit={() => setActiveId(null)} />;

  return (
    <DayTimeline
      items={quizzes}
      renderHeaderMeta={(_day, items) => {
        const p = items.filter((q) => q.status === "pending").length;
        const a = items.filter((q) => q.status === "attempted").length;
        const c = items.filter((q) => q.status === "completed").length;
        return (
          <>
            {p > 0 && <Badge variant="outline" className="text-xs">Pending {p}</Badge>}
            {a > 0 && <Badge variant="secondary" className="text-xs">Attempted {a}</Badge>}
            {c > 0 && <Badge className="bg-success/15 text-success hover:bg-success/15 text-xs">Completed {c}</Badge>}
          </>
        );
      }}
    >
      {(_day, items) => (
        <div className="grid gap-2 sm:grid-cols-2">
          {items.map((qz) => (
            <div key={qz.id} className="flex items-center justify-between gap-3 rounded-lg border p-3">
              <div className="min-w-0">
                <div className="truncate text-sm font-medium">{qz.title}</div>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <span>{qz.questions.length} Qs</span>
                  <span>·</span>
                  <span>{Math.round(qz.duration / 60)} min</span>
                  {qz.status === "completed" && typeof qz.score === "number" && (
                    <>
                      <span>·</span>
                      <span className="text-success">Score {qz.score}/{qz.questions.length}</span>
                    </>
                  )}
                  {qz.status === "attempted" && typeof qz.score === "number" && (
                    <>
                      <span>·</span>
                      <span>Last {qz.score}/{qz.questions.length}</span>
                    </>
                  )}
                </div>
              </div>
              <Button size="sm" variant={qz.status === "pending" ? "default" : "outline"} onClick={() => setActiveId(qz.id)}>
                {qz.status === "completed" ? "Review" : qz.status === "attempted" ? "Resume" : "Start"}
              </Button>
            </div>
          ))}
        </div>
      )}
    </DayTimeline>
  );
}

function ResultsPanel({ courseProgress }: { courseProgress: number }) {
  const submissions = assignments.filter((a) => a.status === "completed");
  const totalMarks = submissions.reduce((a, b) => a + b.marks, 0);
  const scored = submissions.reduce((a, b) => a + (b.score ?? 0), 0);
  const pct = totalMarks ? Math.round((scored / totalMarks) * 100) : 0;
  const grade = pct >= 90 ? "A+" : pct >= 80 ? "A" : pct >= 70 ? "B" : pct >= 60 ? "C" : "D";

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-4">
        <Card><CardContent className="p-5"><div className="text-xs text-muted-foreground">Overall Progress</div><div className="mt-1 text-2xl font-semibold">{courseProgress}%</div></CardContent></Card>
        <Card><CardContent className="p-5"><div className="text-xs text-muted-foreground">Assignments Score</div><div className="mt-1 text-2xl font-semibold">{scored}/{totalMarks || "-"}</div></CardContent></Card>
        <Card><CardContent className="p-5"><div className="text-xs text-muted-foreground">Attendance</div><div className="mt-1 text-2xl font-semibold">88%</div></CardContent></Card>
        <Card><CardContent className="p-5"><div className="text-xs text-muted-foreground">Grade</div><div className="mt-1 text-2xl font-semibold text-primary">{grade}</div></CardContent></Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Assignment Breakdown</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Assignment</TableHead>
                <TableHead>Due</TableHead>
                <TableHead className="text-right">Score</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {assignments.map((a) => (
                <TableRow key={a.id}>
                  <TableCell className="font-medium">{a.title}</TableCell>
                  <TableCell>{a.due}</TableCell>
                  <TableCell className="text-right">{a.score !== undefined ? `${a.score}/${a.marks}` : "—"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

function CertificatePanel({ course, completed }: { course: Course; completed: boolean }) {
  const handleDownloadCertificate = async () => {
    try {
      await downloadCertificatePdf({
        student: "Aditi Rao",
        course: course.title,
        trainer: course.trainer,
        issued: "Jul 21, 2026",
        serial: `LMS-${course.id.toUpperCase()}-2026`,
        duration: course.duration,
      });
      toast.success("Certificate downloaded");
    } catch (error) {
      console.error(error);
      toast.error("Download failed");
    }
  };

  if (!completed) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center py-12 text-center">
          <Award className="h-12 w-12 text-muted-foreground" />
          <div className="mt-3 text-lg font-medium">Certificate locked</div>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            Complete all modules to unlock and download your certificate. You're currently at {course.progress}%.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="p-6">
        <div className="rounded-xl border-4 border-double border-primary/40 bg-gradient-to-br from-primary/5 to-accent/40 p-8 text-center md:p-12">
          <div className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Certificate of Completion</div>
          <div className="mt-4 text-sm text-muted-foreground">This certifies that</div>
          <div className="mt-1 text-3xl font-bold tracking-tight md:text-4xl">Aditi Rao</div>
          <div className="mt-3 text-sm text-muted-foreground">has successfully completed the course</div>
          <div className="mt-1 text-xl font-semibold text-primary md:text-2xl">{course.title}</div>
          <div className="mt-6 flex flex-wrap justify-around gap-4 text-xs text-muted-foreground">
            <div>
              <div className="text-foreground">{course.trainer}</div>
              <div>Instructor</div>
            </div>
            <div>
              <div className="text-foreground">Jul 21, 2026</div>
              <div>Issued</div>
            </div>
            <div>
              <div className="font-mono text-foreground">LMS-{course.id.toUpperCase()}-2026</div>
              <div>Certificate ID</div>
            </div>
          </div>
        </div>
        <div className="mt-4 flex justify-center gap-2">
          <Button onClick={handleDownloadCertificate}><Download className="mr-1.5 h-4 w-4" /> Download PDF</Button>
          <Button variant="outline">Share on LinkedIn</Button>
        </div>
      </CardContent>
    </Card>
  );
}

type CodingProblem = (typeof codingProblems)[number];

type TestResult = {
  idx: number;
  hidden: boolean;
  pass: boolean;
  input: unknown[];
  expected: unknown;
  got: unknown;
  error?: string;
  ms: number;
};

function deepEqual(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (typeof a !== typeof b) return false;
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false;
    return a.every((v, i) => deepEqual(v, b[i]));
  }
  if (a && b && typeof a === "object" && typeof b === "object") {
    const ak = Object.keys(a as object).sort();
    const bk = Object.keys(b as object).sort();
    if (ak.length !== bk.length || ak.some((k, i) => k !== bk[i])) return false;
    return ak.every((k) => deepEqual((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k]));
  }
  return false;
}

function runTests(code: string, fnName: string, cases: CodingProblem["testCases"], includeHidden: boolean): TestResult[] {
  const results: TestResult[] = [];
  let fn: ((...args: unknown[]) => unknown) | null = null;
  let compileError: string | null = null;
  try {
    // eslint-disable-next-line @typescript-eslint/no-implied-eval
    fn = new Function(`${code}\n;return typeof ${fnName} === 'function' ? ${fnName} : null;`)() as typeof fn;
    if (!fn) compileError = `Function "${fnName}" is not defined.`;
  } catch (err) {
    compileError = err instanceof Error ? err.message : String(err);
  }
  cases.forEach((c, idx) => {
    if (c.hidden && !includeHidden) return;
    const start = performance.now();
    if (compileError || !fn) {
      results.push({ idx, hidden: !!c.hidden, pass: false, input: c.input, expected: c.expected, got: undefined, error: compileError ?? "no function", ms: 0 });
      return;
    }
    try {
      const got = (fn as (...args: unknown[]) => unknown).apply(null, c.input);
      const ms = performance.now() - start;
      results.push({ idx, hidden: !!c.hidden, pass: deepEqual(got, c.expected), input: c.input, expected: c.expected, got, ms });
    } catch (err) {
      results.push({ idx, hidden: !!c.hidden, pass: false, input: c.input, expected: c.expected, got: undefined, error: err instanceof Error ? err.message : String(err), ms: performance.now() - start });
    }
  });
  return results;
}

const fmt = (v: unknown) => {
  try { return JSON.stringify(v); } catch { return String(v); }
};

function CodingPracticeRunner({ problem, onExit }: { problem: CodingProblem; onExit: () => void }) {
  const [code, setCode] = useState(problem.starter);
  const [results, setResults] = useState<TestResult[] | null>(null);
  const [verdict, setVerdict] = useState<string | null>(null);

  const run = () => {
    const r = runTests(code, problem.fnName, problem.testCases, false);
    setResults(r);
    const passed = r.filter((x) => x.pass).length;
    setVerdict(`${passed}/${r.length} sample test cases passed`);
  };
  const submit = () => {
    const r = runTests(code, problem.fnName, problem.testCases, true);
    setResults(r);
    const passed = r.filter((x) => x.pass).length;
    const total = r.length;
    if (passed === total) {
      const totalMs = r.reduce((s, x) => s + x.ms, 0);
      setVerdict(`✓ Accepted — ${passed}/${total} test cases passed · Runtime ${totalMs.toFixed(1)} ms`);
    } else {
      setVerdict(`✗ Wrong Answer — ${passed}/${total} test cases passed`);
    }
  };

  const diffClass =
    problem.difficulty === "Easy" ? "bg-success/15 text-success" :
    problem.difficulty === "Medium" ? "bg-amber-500/15 text-amber-600 dark:text-amber-400" :
    "bg-destructive/15 text-destructive";

  const allPassed = results && results.length > 0 && results.every((r) => r.pass);

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs text-muted-foreground">Day {problem.day}</div>
              <CardTitle className="text-lg">{problem.title}</CardTitle>
            </div>
            <div className="flex items-center gap-2">
              <Badge className={`${diffClass} hover:${diffClass}`}>{problem.difficulty}</Badge>
              <Button size="sm" variant="ghost" onClick={onExit}>Exit</Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground">{problem.description}</p>
          <div className="flex flex-wrap gap-1.5">
            {problem.tags.map((t) => (
              <Badge key={t} variant="outline" className="text-xs">{t}</Badge>
            ))}
          </div>
          <div className="rounded-lg border bg-muted/30 p-3">
            <div className="text-xs font-semibold uppercase text-muted-foreground">Example</div>
            {problem.examples.map((ex, idx) => (
              <div key={idx} className="mt-2 font-mono text-xs">
                <div><span className="text-muted-foreground">Input:</span> {ex.input}</div>
                <div><span className="text-muted-foreground">Output:</span> {ex.output}</div>
              </div>
            ))}
          </div>
          <div>
            <div className="mb-2 text-xs font-semibold uppercase text-muted-foreground">
              Sample Test Cases ({problem.testCases.filter((c) => !c.hidden).length} visible · {problem.testCases.filter((c) => c.hidden).length} hidden)
            </div>
            <div className="space-y-1.5">
              {problem.testCases.filter((c) => !c.hidden).map((c, i) => (
                <div key={i} className="rounded-md border bg-muted/20 p-2 font-mono text-[11px]">
                  <div><span className="text-muted-foreground">Input:</span> {c.input.map(fmt).join(", ")}</div>
                  <div><span className="text-muted-foreground">Expected:</span> {fmt(c.expected)}</div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-2">
            <CardTitle className="text-base">Code Editor</CardTitle>
            <Badge variant="outline" className="font-mono text-xs">JavaScript</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <Textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            spellCheck={false}
            className="min-h-64 font-mono text-xs"
          />
          <div className="mt-3 flex gap-2">
            <Button size="sm" variant="outline" onClick={run}><Play className="mr-1 h-3.5 w-3.5" /> Run</Button>
            <Button size="sm" onClick={submit}><CheckCircle2 className="mr-1 h-3.5 w-3.5" /> Submit</Button>
          </div>
          {verdict && (
            <div className={`mt-3 rounded-lg border p-2.5 text-xs font-medium ${
              allPassed ? "border-success/40 bg-success/10 text-success" :
              results ? "border-destructive/40 bg-destructive/10 text-destructive" :
              "bg-muted/40"
            }`}>{verdict}</div>
          )}
          {results && results.length > 0 && (
            <div className="mt-3 space-y-1.5">
              {results.map((r) => (
                <details key={r.idx} className="rounded-md border bg-muted/20 p-2 text-xs" open={!r.pass}>
                  <summary className="flex cursor-pointer items-center justify-between gap-2">
                    <span className="flex items-center gap-2">
                      <span className={r.pass ? "text-success" : "text-destructive"}>{r.pass ? "✓" : "✗"}</span>
                      <span className="font-medium">Test #{r.idx + 1}</span>
                      {r.hidden && <Badge variant="outline" className="text-[10px]">hidden</Badge>}
                    </span>
                    <span className="text-muted-foreground">{r.ms.toFixed(1)} ms</span>
                  </summary>
                  <div className="mt-2 space-y-1 font-mono text-[11px]">
                    {!r.hidden && <div><span className="text-muted-foreground">Input:</span> {r.input.map(fmt).join(", ")}</div>}
                    <div><span className="text-muted-foreground">Expected:</span> {fmt(r.expected)}</div>
                    <div><span className="text-muted-foreground">Got:</span> {r.error ? <span className="text-destructive">{r.error}</span> : fmt(r.got)}</div>
                  </div>
                </details>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function CodingPracticePanel() {
  const [activeId, setActiveId] = useState<string | null>(null);
  const active = codingProblems.find((p) => p.id === activeId);
  if (active) return <CodingPracticeRunner problem={active} onExit={() => setActiveId(null)} />;

  return (
    <DayTimeline
      items={codingProblems}
      renderHeaderMeta={(_day, items) => {
        const p = items.filter((x) => x.status === "pending").length;
        const a = items.filter((x) => x.status === "attempted").length;
        const s = items.filter((x) => x.status === "solved").length;
        return (
          <>
            {p > 0 && <Badge variant="outline" className="text-xs">Pending {p}</Badge>}
            {a > 0 && <Badge variant="secondary" className="text-xs">Attempted {a}</Badge>}
            {s > 0 && <Badge className="bg-success/15 text-success hover:bg-success/15 text-xs">Solved {s}</Badge>}
          </>
        );
      }}
    >
      {(_day, items) => (
        <div className="grid gap-2 sm:grid-cols-2">
          {items.map((pr) => {
            const diffClass =
              pr.difficulty === "Easy" ? "bg-success/15 text-success" :
              pr.difficulty === "Medium" ? "bg-amber-500/15 text-amber-600 dark:text-amber-400" :
              "bg-destructive/15 text-destructive";
            return (
              <div key={pr.id} className="flex items-start justify-between gap-3 rounded-lg border p-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <Badge className={`${diffClass} hover:${diffClass} text-xs`}>{pr.difficulty}</Badge>
                    <div className="truncate text-sm font-medium">{pr.title}</div>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5">
                    {pr.tags.slice(0, 3).map((t) => (
                      <Badge key={t} variant="outline" className="text-[10px]">{t}</Badge>
                    ))}
                    <span className="text-xs text-muted-foreground">· {pr.timeLimit} min</span>
                  </div>
                </div>
                <Button size="sm" variant={pr.status === "pending" ? "default" : "outline"} onClick={() => setActiveId(pr.id)}>
                  {pr.status === "solved" ? "Review" : pr.status === "attempted" ? "Resume" : "Solve"}
                </Button>
              </div>
            );
          })}
        </div>
      )}
    </DayTimeline>
  );
}
