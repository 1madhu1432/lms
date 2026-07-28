import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/lms-ui";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { courses } from "@/data/mock";
import { toast } from "sonner";
import { AdminActionDialog } from "@/components/admin-action-dialog";

export const Route = createFileRoute("/admin/quizzes")({
  head: () => ({ meta: [
    { title: "Quizzes — Admin" },
    { name: "description", content: "Manage all quizzes across courses." },
    { property: "og:title", content: "Quizzes" },
    { property: "og:description", content: "Admin quiz management." },
  ]}),
  component: Q,
});

type Quiz = { id: string; title: string; course: string; questions: number; duration: number; attempts: number; status: "Published" | "Draft" };

function Q() {
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [quizzes, setQuizzes] = useState<Quiz[]>([
    { id: "q1", title: "React Hooks Fundamentals", course: "fs-react", questions: 10, duration: 15, attempts: 842, status: "Published" },
    { id: "q2", title: "Node.js Basics", course: "fs-react", questions: 8, duration: 12, attempts: 621, status: "Published" },
    { id: "q3", title: "pandas & DataFrames", course: "py-ds", questions: 12, duration: 20, attempts: 512, status: "Published" },
    { id: "q4", title: "Design Systems Quiz", course: "ui-ux", questions: 6, duration: 10, attempts: 240, status: "Draft" },
  ]);
  const [dialog, setDialog] = useState<"create" | "edit" | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [form, setForm] = useState({ title: "", course: courses[0].id, questions: "10", duration: "15", status: "Draft" });
  const shown = (filter === "all" ? quizzes : quizzes.filter((q) => q.course === filter)).filter((quiz) => quiz.title.toLowerCase().includes(query.toLowerCase()));
  const openCreate = () => {
    setActiveId(null);
    setForm({ title: "", course: courses[0].id, questions: "10", duration: "15", status: "Draft" });
    setDialog("create");
  };
  const openEdit = (quiz: Quiz) => {
    setActiveId(quiz.id);
    setForm({ title: quiz.title, course: quiz.course, questions: String(quiz.questions), duration: String(quiz.duration), status: quiz.status });
    setDialog("edit");
  };
  const submit = () => {
    if (!form.title.trim()) return toast.error("Quiz title is required");
    const next = { title: form.title, course: form.course, questions: Number(form.questions) || 0, duration: Number(form.duration) || 0, status: form.status as Quiz["status"] };
    if (dialog === "create") {
      setQuizzes([{ id: `q-${Date.now()}`, attempts: 0, ...next }, ...quizzes]);
      toast.success("Quiz created");
    }
    if (dialog === "edit" && activeId) {
      setQuizzes(quizzes.map((quiz) => quiz.id === activeId ? { ...quiz, ...next } : quiz));
      toast.success("Quiz updated");
    }
    setDialog(null);
  };

  return (
    <div>
      <PageHeader title="Quiz Management" description="All quizzes across the platform."
        actions={<Button onClick={openCreate}><Plus className="mr-1 h-4 w-4" /> New Quiz</Button>} />
      <Card className="mb-4">
        <CardContent className="p-4 flex gap-3 items-center">
          <div className="text-sm text-muted-foreground">Filter by course:</div>
          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger className="w-64"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All courses</SelectItem>
              {courses.map((c) => <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>)}
            </SelectContent>
          </Select>
          <div className="flex-1" />
          <Input className="w-64" placeholder="Search quizzes..." value={query} onChange={(event) => setQuery(event.target.value)} />
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Quiz</TableHead>
                <TableHead>Course</TableHead>
                <TableHead>Questions</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead>Attempts</TableHead>
                <TableHead>Status</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {shown.map((q) => (
                <TableRow key={q.id}>
                  <TableCell className="font-medium">{q.title}</TableCell>
                  <TableCell>{courses.find((c) => c.id === q.course)?.title}</TableCell>
                  <TableCell>{q.questions}</TableCell>
                  <TableCell>{q.duration} min</TableCell>
                  <TableCell>{q.attempts}</TableCell>
                  <TableCell><Badge variant={q.status === "Published" ? "default" : "secondary"}>{q.status}</Badge></TableCell>
                  <TableCell className="text-right">
                    <Button size="icon" variant="ghost" onClick={() => openEdit(q)}><Pencil className="h-4 w-4" /></Button>
                    <Button size="icon" variant="ghost" onClick={() => { setQuizzes(quizzes.filter((x) => x.id !== q.id)); toast.success("Quiz removed"); }}><Trash2 className="h-4 w-4" /></Button>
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
        title={dialog === "edit" ? "Edit quiz" : "New quiz"}
        description="Set quiz course, question count, duration, and publish status."
        submitLabel={dialog === "edit" ? "Save" : "Create"}
        fields={[
          { name: "title", label: "Quiz title" },
          { name: "course", label: "Course", type: "select", options: courses.map((course) => ({ label: course.title, value: course.id })) },
          { name: "questions", label: "Questions", type: "number" },
          { name: "duration", label: "Duration minutes", type: "number" },
          { name: "status", label: "Status", type: "select", options: ["Draft", "Published"].map((value) => ({ label: value, value })) },
        ]}
        values={form}
        onValueChange={(name, value) => setForm({ ...form, [name]: value })}
        onSubmit={submit}
      />
    </div>
  );
}
