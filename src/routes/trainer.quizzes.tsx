import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, Trash2, Pencil, ClipboardList } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PageHeader } from "@/components/lms-ui";
import { courses } from "@/data/mock";
import { toast } from "sonner";

export const Route = createFileRoute("/trainer/quizzes")({
  head: () => ({
    meta: [
      { title: "Quizzes — Trainer" },
      { name: "description", content: "Create quizzes and publish them to your cohort." },
      { property: "og:title", content: "Quizzes" },
      { property: "og:description", content: "Create quizzes." },
    ],
  }),
  component: QZ,
});

type QuizQuestion = { q: string; opts: string[]; correct: number };
type Quiz = { id: string; title: string; courseId: string; duration: number; day: number; questions: QuizQuestion[] };

const emptyQuestion = (): QuizQuestion => ({ q: "", opts: ["", "", "", ""], correct: 0 });
const initialQuizzes: Quiz[] = [
  { id: "q-1", title: "React Fundamentals Quiz", courseId: courses[0].id, duration: 10, day: 3, questions: [emptyQuestion(), emptyQuestion()] },
  { id: "q-2", title: "Node & Express Basics", courseId: courses[0].id, duration: 15, day: 7, questions: [emptyQuestion(), emptyQuestion(), emptyQuestion()] },
];

function QZ() {
  const [quizzes, setQuizzes] = useState<Quiz[]>(initialQuizzes);
  const [editor, setEditor] = useState<Quiz | null>(null);

  const openCreate = () => setEditor({ id: `q-${Date.now()}`, title: "", courseId: courses[0].id, duration: 10, day: 1, questions: [emptyQuestion()] });
  const openEdit = (q: Quiz) => setEditor({ ...q, questions: q.questions.map((qq) => ({ ...qq, opts: [...qq.opts] })) });

  const save = () => {
    if (!editor) return;
    if (!editor.title.trim()) return toast.error("Quiz title is required");
    setQuizzes((prev) => prev.some((x) => x.id === editor.id) ? prev.map((x) => x.id === editor.id ? editor : x) : [editor, ...prev]);
    toast.success("Quiz saved");
    setEditor(null);
  };
  const del = (id: string) => { setQuizzes(quizzes.filter((q) => q.id !== id)); toast.success("Quiz removed"); };

  return (
    <div>
      <PageHeader
        title="Quizzes"
        description="Compose quizzes with multiple-choice questions and publish them."
        actions={<Button onClick={openCreate}><Plus className="mr-1 h-4 w-4" /> New Quiz</Button>}
      />

      <div className="space-y-2">
        {quizzes.length === 0 ? (
          <Card><CardContent className="p-6 text-center text-sm text-muted-foreground">No quizzes yet. Create one to get started.</CardContent></Card>
        ) : quizzes.map((q) => (
          <Card key={q.id}>
            <CardContent className="flex items-center justify-between p-3">
              <div className="flex items-center gap-3">
                <div className="grid h-9 w-9 place-items-center rounded-lg bg-primary/10 text-primary"><ClipboardList className="h-4 w-4" /></div>
                <div>
                  <div className="text-sm font-medium">{q.title || "Untitled quiz"}</div>
                  <div className="text-xs text-muted-foreground">
                    {courses.find((c) => c.id === q.courseId)?.title} · Day {q.day} · {q.duration} min · {q.questions.length} question{q.questions.length === 1 ? "" : "s"}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <Button size="icon" variant="ghost" onClick={() => openEdit(q)} aria-label="Edit"><Pencil className="h-4 w-4" /></Button>
                <Button size="icon" variant="ghost" onClick={() => del(q.id)} aria-label="Delete"><Trash2 className="h-4 w-4" /></Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={!!editor} onOpenChange={(o) => !o && setEditor(null)}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader><DialogTitle>{editor && quizzes.some((x) => x.id === editor.id) ? "Edit Quiz" : "New Quiz"}</DialogTitle></DialogHeader>
          {editor && (
            <Card className="border-0 shadow-none">
              <CardHeader className="px-0 pt-0"><CardTitle className="text-base">Quiz Details</CardTitle></CardHeader>
              <CardContent className="space-y-4 px-0">
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="space-y-1.5">
                    <Label>Course</Label>
                    <Select value={editor.courseId} onValueChange={(v) => setEditor({ ...editor, courseId: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>{courses.map((c) => <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5"><Label>Title</Label><Input value={editor.title} onChange={(e) => setEditor({ ...editor, title: e.target.value })} placeholder="React Fundamentals Quiz" /></div>
                  <div className="space-y-1.5"><Label>Duration (min)</Label><Input type="number" value={editor.duration} onChange={(e) => setEditor({ ...editor, duration: Number(e.target.value) || 0 })} /></div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5"><Label>Day</Label><Input type="number" min={1} value={editor.day} onChange={(e) => setEditor({ ...editor, day: Number(e.target.value) || 1 })} /></div>
                </div>

                <div className="space-y-3">
                  {editor.questions.map((q, qi) => (
                    <div key={qi} className="rounded-lg border p-4">
                      <div className="mb-3 flex items-center justify-between">
                        <Badge variant="secondary">Question {qi + 1}</Badge>
                        {editor.questions.length > 1 && (
                          <Button size="icon" variant="ghost" onClick={() => setEditor({ ...editor, questions: editor.questions.filter((_, i) => i !== qi) })}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                      <Input
                        placeholder="Question text…"
                        className="mb-3"
                        value={q.q}
                        onChange={(e) => setEditor({ ...editor, questions: editor.questions.map((x, i) => i === qi ? { ...x, q: e.target.value } : x) })}
                      />
                      <div className="grid gap-2 sm:grid-cols-2">
                        {q.opts.map((opt, oi) => (
                          <div key={oi} className="flex items-center gap-2">
                            <input
                              type="radio"
                              name={`q-${qi}`}
                              checked={q.correct === oi}
                              onChange={() => setEditor({ ...editor, questions: editor.questions.map((x, i) => i === qi ? { ...x, correct: oi } : x) })}
                            />
                            <Input
                              placeholder={`Option ${oi + 1}`}
                              value={opt}
                              onChange={(e) => setEditor({ ...editor, questions: editor.questions.map((x, i) => i === qi ? { ...x, opts: x.opts.map((o, j) => j === oi ? e.target.value : o) } : x) })}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" onClick={() => setEditor({ ...editor, questions: [...editor.questions, emptyQuestion()] })}>
                    <Plus className="mr-1 h-4 w-4" /> Add Question
                  </Button>
                  <Button onClick={save}>Save Quiz</Button>
                </div>
              </CardContent>
            </Card>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
