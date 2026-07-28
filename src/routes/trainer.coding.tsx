import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, Pencil, Trash2, Code2, ChevronDown, X, Eye, EyeOff, FlaskConical } from "lucide-react";
import { PageHeader } from "@/components/lms-ui";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { codingProblems, courses, type CodingDifficulty, type CodingTestCase } from "@/data/mock";
import { toast } from "sonner";

export const Route = createFileRoute("/trainer/coding")({
  head: () => ({
    meta: [
      { title: "Coding Practice — Trainer" },
      { name: "description", content: "Author coding problems with test cases and organize them by day." },
      { property: "og:title", content: "Coding Practice" },
      { property: "og:description", content: "Manage coding problems and test cases." },
    ],
  }),
  component: CodingPage,
});

type DraftTest = { input: string; expected: string; hidden: boolean };

const emptyTest = (): DraftTest => ({ input: "", expected: "", hidden: false });

type Problem = (typeof codingProblems)[number];

function CodingPage() {
  const [problems, setProblems] = useState<Problem[]>(codingProblems.map((p) => ({ ...p })));
  const [openDays, setOpenDays] = useState<Record<number, boolean>>({ 1: true });
  const [openTests, setOpenTests] = useState<Record<string, boolean>>({});
  const [tests, setTests] = useState<DraftTest[]>([emptyTest()]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [titleInput, setTitleInput] = useState("");

  const byDay = problems.reduce<Record<number, Problem[]>>((acc, p) => {
    (acc[p.day] ||= []).push(p);
    return acc;
  }, {});
  const days = Object.keys(byDay).map(Number).sort((a, b) => a - b);

  function updateTest(i: number, patch: Partial<DraftTest>) {
    setTests((prev) => prev.map((t, idx) => (idx === i ? { ...t, ...patch } : t)));
  }
  function addTest() { setTests((prev) => [...prev, emptyTest()]); }
  function removeTest(i: number) {
    setTests((prev) => (prev.length === 1 ? [emptyTest()] : prev.filter((_, idx) => idx !== i)));
  }

  function handlePublish(e: React.FormEvent) {
    e.preventDefault();
    try {
      const parsed: CodingTestCase[] = tests
        .filter((t) => t.input.trim() || t.expected.trim())
        .map((t, i) => {
          const input = JSON.parse(`[${t.input.trim() || ""}]`);
          const expected = JSON.parse(t.expected.trim() || "null");
          if (!Array.isArray(input)) throw new Error(`Test ${i + 1}: input must be argument list`);
          return { input, expected, hidden: t.hidden };
        });
      if (parsed.length === 0) throw new Error("Add at least one test case");
      toast.success(`Problem published with ${parsed.length} test case${parsed.length > 1 ? "s" : ""}`);
      setTests([emptyTest()]);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Invalid test case JSON");
    }
  }

  return (
    <div>
      <PageHeader
        title="Coding Practice"
        description="Create problems, define test cases, and publish them day-wise."
        actions={<Button><Plus className="mr-1 h-4 w-4" /> New Problem</Button>}
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_400px]">
        <div className="space-y-3">
          {days.map((d) => {
            const items = byDay[d];
            const isOpen = openDays[d] ?? false;
            return (
              <Collapsible key={d} open={isOpen} onOpenChange={(o) => setOpenDays((s) => ({ ...s, [d]: o }))}>
                <Card>
                  <CollapsibleTrigger asChild>
                    <button className="flex w-full items-center justify-between px-4 py-3 text-left hover:bg-muted/40">
                      <div className="flex items-center gap-3">
                        <Badge variant="secondary">Day {d}</Badge>
                        <span className="text-sm font-medium">{items.length} problem{items.length > 1 ? "s" : ""}</span>
                      </div>
                      <ChevronDown className={`h-4 w-4 transition ${isOpen ? "rotate-180" : ""}`} />
                    </button>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <CardContent className="space-y-2 border-t pt-3">
                      {items.map((p) => {
                        const tOpen = openTests[p.id] ?? false;
                        const visible = p.testCases.filter((t) => !t.hidden).length;
                        const hidden = p.testCases.length - visible;
                        return (
                          <div key={p.id} className="rounded-lg border">
                            <div className="flex items-center gap-3 p-3">
                              <div className="grid h-9 w-9 place-items-center rounded-lg bg-primary/10 text-primary">
                                <Code2 className="h-4 w-4" />
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="truncate text-sm font-medium">{p.title}</div>
                                <div className="mt-0.5 flex flex-wrap gap-1 text-xs text-muted-foreground">
                                  {p.tags.map((t) => (<span key={t}>#{t}</span>))}
                                </div>
                              </div>
                              <Badge variant="outline" className="gap-1">
                                <FlaskConical className="h-3 w-3" />
                                {p.testCases.length} test{p.testCases.length > 1 ? "s" : ""}
                              </Badge>
                              <Badge variant={p.difficulty === "Easy" ? "secondary" : p.difficulty === "Medium" ? "default" : "destructive"}>
                                {p.difficulty}
                              </Badge>
                              <Button size="icon" variant="ghost" onClick={() => setOpenTests((s) => ({ ...s, [p.id]: !tOpen }))} title="Toggle test cases">
                                <ChevronDown className={`h-4 w-4 transition ${tOpen ? "rotate-180" : ""}`} />
                              </Button>
                              <Button size="icon" variant="ghost" onClick={() => { setEditingId(p.id); setTitleInput(p.title); }} aria-label="Edit"><Pencil className="h-4 w-4" /></Button>
                              <Button size="icon" variant="ghost" onClick={() => { setProblems((prev) => prev.filter((x) => x.id !== p.id)); toast.success("Problem removed"); }} aria-label="Delete"><Trash2 className="h-4 w-4" /></Button>
                            </div>
                            {tOpen && (
                              <div className="border-t bg-muted/30 p-3">
                                <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
                                  <span>Function: <code className="rounded bg-background px-1 py-0.5">{p.fnName}(...)</code></span>
                                  <span>{visible} visible · {hidden} hidden</span>
                                </div>
                                <div className="space-y-1.5">
                                  {p.testCases.map((tc, i) => (
                                    <div key={i} className="flex items-start gap-2 rounded border bg-background p-2 font-mono text-xs">
                                      <Badge variant="outline" className="shrink-0">#{i + 1}</Badge>
                                      <div className="min-w-0 flex-1 space-y-0.5">
                                        <div><span className="text-muted-foreground">in: </span>{JSON.stringify(tc.input).slice(1, -1)}</div>
                                        <div><span className="text-muted-foreground">out: </span>{JSON.stringify(tc.expected)}</div>
                                      </div>
                                      {tc.hidden
                                        ? <span title="Hidden" className="text-muted-foreground"><EyeOff className="h-3.5 w-3.5" /></span>
                                        : <span title="Visible" className="text-muted-foreground"><Eye className="h-3.5 w-3.5" /></span>}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </CardContent>
                  </CollapsibleContent>
                </Card>
              </Collapsible>
            );
          })}
        </div>

        <Card className="h-fit">
          <CardHeader><CardTitle className="text-base">New Problem</CardTitle></CardHeader>
          <CardContent>
            <form className="space-y-3" onSubmit={handlePublish}>
              <div className="space-y-1.5">
                <Label>Course</Label>
                <Select defaultValue="fs-react">
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {courses.map((c) => <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5"><Label>Title</Label><Input placeholder="e.g. Reverse a String" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Day</Label>
                  <Input type="number" min={1} defaultValue={1} />
                </div>
                <div className="space-y-1.5">
                  <Label>Difficulty</Label>
                  <Select defaultValue="Easy">
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {(["Easy", "Medium", "Hard"] as CodingDifficulty[]).map((d) => (
                        <SelectItem key={d} value={d}>{d}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-1.5"><Label>Problem Statement</Label><Textarea rows={3} placeholder="Describe the problem…" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5"><Label>Function name</Label><Input placeholder="reverseString" /></div>
                <div className="space-y-1.5"><Label>Time limit (min)</Label><Input type="number" min={1} defaultValue={15} /></div>
              </div>
              <div className="space-y-1.5"><Label>Starter Code</Label><Textarea rows={3} className="font-mono text-xs" placeholder="function solve(s) {}" /></div>
              <div className="space-y-1.5"><Label>Tags (comma separated)</Label><Input placeholder="strings, hash-map" /></div>

              <div className="space-y-2 rounded-lg border bg-muted/30 p-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FlaskConical className="h-4 w-4 text-primary" />
                    <Label className="text-sm font-medium">Test Cases</Label>
                    <Badge variant="secondary">{tests.length}</Badge>
                  </div>
                  <Button type="button" size="sm" variant="outline" onClick={addTest}>
                    <Plus className="mr-1 h-3.5 w-3.5" /> Add
                  </Button>
                </div>
                <p className="text-[11px] text-muted-foreground">
                  Input = comma-separated JSON args (e.g. <code>"hello"</code> or <code>[1,2], 3</code>).
                  Expected = JSON (e.g. <code>"olleh"</code>, <code>[1,2,"Fizz"]</code>, <code>true</code>).
                </p>
                <div className="space-y-2">
                  {tests.map((t, i) => (
                    <div key={i} className="rounded-md border bg-background p-2">
                      <div className="mb-1.5 flex items-center justify-between">
                        <Badge variant="outline">Test #{i + 1}</Badge>
                        <div className="flex items-center gap-3">
                          <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <Checkbox
                              checked={t.hidden}
                              onCheckedChange={(v) => updateTest(i, { hidden: Boolean(v) })}
                            />
                            Hidden
                          </label>
                          <Button type="button" size="icon" variant="ghost" className="h-6 w-6" onClick={() => removeTest(i)}>
                            <X className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <Input
                          className="font-mono text-xs"
                          placeholder='Input args, e.g. "hello"'
                          value={t.input}
                          onChange={(e) => updateTest(i, { input: e.target.value })}
                        />
                        <Input
                          className="font-mono text-xs"
                          placeholder='Expected, e.g. "olleh"'
                          value={t.expected}
                          onChange={(e) => updateTest(i, { expected: e.target.value })}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <Button type="submit" className="w-full"><Plus className="mr-1 h-4 w-4" /> Publish Problem</Button>
            </form>
          </CardContent>
        </Card>
      </div>

      <Dialog open={!!editingId} onOpenChange={(o) => !o && setEditingId(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Edit Problem Title</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <Input value={titleInput} onChange={(e) => setTitleInput(e.target.value)} placeholder="Problem title" />
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setEditingId(null)}>Cancel</Button>
              <Button onClick={() => {
                if (!titleInput.trim()) { toast.error("Title required"); return; }
                setProblems((prev) => prev.map((x) => x.id === editingId ? { ...x, title: titleInput } : x));
                toast.success("Problem updated");
                setEditingId(null);
              }}>Save</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

