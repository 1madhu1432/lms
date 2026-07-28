import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { LifeBuoy, Plus, Send, MessageSquare, CheckCircle2, Clock, AlertCircle, UserCog } from "lucide-react";
import { PageHeader } from "@/components/lms-ui";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Reveal } from "@/components/reveal";
import { courses } from "@/data/mock";
import {
  loadTickets, saveTickets,
  type SupportTicket, type TicketCategory, type TicketPriority, type TicketStatus, type TicketReply,
} from "@/lib/support-store";

export const Route = createFileRoute("/student/support")({
  head: () => ({
    meta: [
      { title: "Support Tickets — Student Portal" },
      { name: "description", content: "Raise support tickets. Course issues route directly to your trainer." },
      { property: "og:title", content: "Support Tickets" },
      { property: "og:description", content: "Get help from your trainer or the LMS team." },
    ],
  }),
  component: SupportPage,
});

const STUDENT_NAME = "Aditi Rao";

const statusMeta: Record<TicketStatus, { label: string; tint: string; icon: React.ComponentType<{ className?: string }> }> = {
  open: { label: "Open", tint: "bg-warning/15 text-warning-foreground", icon: AlertCircle },
  in_progress: { label: "In Progress", tint: "bg-primary/15 text-primary", icon: Clock },
  resolved: { label: "Resolved", tint: "bg-success/15 text-success", icon: CheckCircle2 },
};

const priorityTone: Record<TicketPriority, string> = {
  low: "text-muted-foreground",
  medium: "text-warning-foreground",
  high: "text-destructive",
};

const categoryLabel: Record<TicketCategory, string> = {
  technical: "Technical",
  billing: "Billing",
  course: "Course",
  account: "Account",
  other: "Other",
};

function SupportPage() {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [tab, setTab] = useState<"all" | TicketStatus>("all");
  const [open, setOpen] = useState(false);
  const [detail, setDetail] = useState<SupportTicket | null>(null);
  const [reply, setReply] = useState("");

  useEffect(() => {
    const all = loadTickets().filter((t) => t.student === STUDENT_NAME);
    setTickets(all);
  }, []);

  const persist = (updater: (all: SupportTicket[]) => SupportTicket[]) => {
    const all = loadTickets();
    const next = updater(all);
    saveTickets(next);
    setTickets(next.filter((t) => t.student === STUDENT_NAME));
  };

  const [form, setForm] = useState({
    subject: "",
    category: "course" as TicketCategory,
    priority: "medium" as TicketPriority,
    courseId: courses[0]?.id ?? "",
    description: "",
  });

  const filtered = useMemo(
    () => (tab === "all" ? tickets : tickets.filter((t) => t.status === tab)),
    [tab, tickets],
  );

  const counts = {
    all: tickets.length,
    open: tickets.filter((t) => t.status === "open").length,
    in_progress: tickets.filter((t) => t.status === "in_progress").length,
    resolved: tickets.filter((t) => t.status === "resolved").length,
  };

  const createTicket = () => {
    if (!form.subject.trim() || !form.description.trim()) return;
    const id = `TCK-${Math.floor(2500 + Math.random() * 500)}`;
    const now = "Just now";
    const course = form.category === "course" ? courses.find((c) => c.id === form.courseId) : undefined;
    const ticket: SupportTicket = {
      id,
      student: STUDENT_NAME,
      subject: form.subject,
      category: form.category,
      priority: form.priority,
      status: "open",
      created: now,
      updated: now,
      description: form.description,
      courseId: course?.id,
      courseTitle: course?.title,
      assignedTo: course?.trainer,
      replies: [{ id: "r1", author: STUDENT_NAME, role: "student", text: form.description, time: now }],
    };
    persist((all) => [ticket, ...all]);
    setForm({ subject: "", category: "course", priority: "medium", courseId: courses[0]?.id ?? "", description: "" });
    setOpen(false);
  };

  const sendReply = () => {
    if (!reply.trim() || !detail) return;
    const newReply: TicketReply = { id: `r${Date.now()}`, author: STUDENT_NAME, role: "student", text: reply, time: "Just now" };
    persist((all) =>
      all.map((t) =>
        t.id === detail.id
          ? { ...t, replies: [...t.replies, newReply], updated: "Just now", status: t.status === "resolved" ? "open" : t.status }
          : t,
      ),
    );
    setDetail((d) => (d ? { ...d, replies: [...d.replies, newReply], updated: "Just now" } : d));
    setReply("");
  };

  return (
    <div>
      <PageHeader
        title="Support Tickets"
        description="Raise an issue. Course-related issues go straight to your trainer."
        actions={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button size="sm"><Plus className="mr-2 h-4 w-4" /> New Ticket</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader><DialogTitle>Create a support ticket</DialogTitle></DialogHeader>
              <div className="grid gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="subj">Subject</Label>
                  <Input id="subj" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="Brief summary of the issue" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="grid gap-2">
                    <Label>Category</Label>
                    <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v as TicketCategory })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {(Object.keys(categoryLabel) as TicketCategory[]).map((k) => (
                          <SelectItem key={k} value={k}>{categoryLabel[k]}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label>Priority</Label>
                    <Select value={form.priority} onValueChange={(v) => setForm({ ...form, priority: v as TicketPriority })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {form.category === "course" && (
                  <div className="grid gap-2">
                    <Label>Course</Label>
                    <Select value={form.courseId} onValueChange={(v) => setForm({ ...form, courseId: v })}>
                      <SelectTrigger><SelectValue placeholder="Select course" /></SelectTrigger>
                      <SelectContent>
                        {courses.map((c) => (
                          <SelectItem key={c.id} value={c.id}>
                            {c.title} · {c.trainer}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {form.courseId && (
                      <p className="text-xs text-muted-foreground inline-flex items-center gap-1">
                        <UserCog className="h-3 w-3" />
                        This ticket will be routed to{" "}
                        <span className="font-medium text-foreground">
                          {courses.find((c) => c.id === form.courseId)?.trainer}
                        </span>
                      </p>
                    )}
                  </div>
                )}

                <div className="grid gap-2">
                  <Label htmlFor="desc">Describe the issue</Label>
                  <Textarea id="desc" rows={5} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Include steps, error messages, and course/day if relevant." />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                <Button onClick={createTicket}>Submit Ticket</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        }
      />

      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {([
          { k: "all", label: "Total", n: counts.all, tint: "bg-muted text-foreground" },
          { k: "open", label: "Open", n: counts.open, tint: "bg-warning/15 text-warning-foreground" },
          { k: "in_progress", label: "In Progress", n: counts.in_progress, tint: "bg-primary/15 text-primary" },
          { k: "resolved", label: "Resolved", n: counts.resolved, tint: "bg-success/15 text-success" },
        ] as const).map((s, i) => (
          <Reveal key={s.k} delay={i * 60}>
            <Card className="transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
              <CardContent className="flex items-center gap-3 p-4">
                <span className={`grid h-10 w-10 place-items-center rounded-lg ${s.tint}`}>
                  <LifeBuoy className="h-4 w-4" />
                </span>
                <div>
                  <div className="text-xs uppercase tracking-wide text-muted-foreground">{s.label}</div>
                  <div className="text-lg font-semibold">{s.n}</div>
                </div>
              </CardContent>
            </Card>
          </Reveal>
        ))}
      </div>

      <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)} className="mb-4">
        <TabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="open">Open</TabsTrigger>
          <TabsTrigger value="in_progress">In Progress</TabsTrigger>
          <TabsTrigger value="resolved">Resolved</TabsTrigger>
        </TabsList>
      </Tabs>

      {filtered.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-2 py-14 text-center">
            <LifeBuoy className="h-8 w-8 text-muted-foreground" />
            <div className="text-sm font-medium">No tickets in this view</div>
            <p className="text-xs text-muted-foreground">Create a new ticket if you need help.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3">
          {filtered.map((t, i) => {
            const s = statusMeta[t.status];
            const Icon = s.icon;
            return (
              <Reveal key={t.id} delay={i * 50} y={10}>
                <Card
                  className="cursor-pointer transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:border-primary/40"
                  onClick={() => setDetail(t)}
                >
                  <CardContent className="flex items-start gap-3 p-4">
                    <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg ${s.tint}`}>
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-mono text-muted-foreground">{t.id}</span>
                        <div className="text-sm font-semibold">{t.subject}</div>
                      </div>
                      <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{t.description}</p>
                      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        <Badge variant="outline" className="text-[10px]">{categoryLabel[t.category]}</Badge>
                        {t.courseTitle && (
                          <Badge variant="secondary" className="text-[10px]">{t.courseTitle}</Badge>
                        )}
                        {t.assignedTo && (
                          <span className="inline-flex items-center gap-1 text-primary">
                            <UserCog className="h-3 w-3" /> {t.assignedTo}
                          </span>
                        )}
                        <span className={`capitalize ${priorityTone[t.priority]}`}>· {t.priority} priority</span>
                        <span>· Updated {t.updated}</span>
                        <span className="inline-flex items-center gap-1"><MessageSquare className="h-3 w-3" /> {t.replies.length}</span>
                      </div>
                    </div>
                    <Badge className={`${s.tint} border-0`} variant="secondary">{s.label}</Badge>
                  </CardContent>
                </Card>
              </Reveal>
            );
          })}
        </div>
      )}

      <Dialog open={!!detail} onOpenChange={(o) => !o && setDetail(null)}>
        <DialogContent className="sm:max-w-2xl">
          {detail && (
            <>
              <DialogHeader>
                <DialogTitle className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-mono text-muted-foreground">{detail.id}</span>
                  <span>{detail.subject}</span>
                </DialogTitle>
              </DialogHeader>
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <Badge variant="outline">{categoryLabel[detail.category]}</Badge>
                {detail.courseTitle && <Badge variant="secondary">{detail.courseTitle}</Badge>}
                {detail.assignedTo && (
                  <span className="inline-flex items-center gap-1 text-primary">
                    <UserCog className="h-3 w-3" /> Assigned to {detail.assignedTo}
                  </span>
                )}
                <Badge className={statusMeta[detail.status].tint + " border-0"} variant="secondary">
                  {statusMeta[detail.status].label}
                </Badge>
                <span className={`capitalize ${priorityTone[detail.priority]}`}>{detail.priority} priority</span>
                <span>· Opened {detail.created}</span>
              </div>

              <Card className="mt-2">
                <CardHeader className="pb-2"><CardTitle className="text-sm">Conversation</CardTitle></CardHeader>
                <CardContent className="max-h-72 space-y-3 overflow-y-auto">
                  {detail.replies.map((r) => (
                    <div key={r.id} className={`flex ${r.role === "student" ? "justify-end" : "justify-start"}`}>
                      <div
                        className={`max-w-[80%] rounded-lg px-3 py-2 text-sm ${
                          r.role === "student" ? "bg-primary text-primary-foreground" : "bg-muted"
                        }`}
                      >
                        <div className="mb-0.5 text-[10px] opacity-70">{r.author} · {r.role !== "student" ? `${r.role} · ` : ""}{r.time}</div>
                        {r.text}
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <div className="mt-3 flex items-end gap-2">
                <Textarea
                  rows={2}
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  placeholder="Reply…"
                  className="flex-1"
                />
                <Button onClick={sendReply} disabled={!reply.trim()}>
                  <Send className="mr-2 h-4 w-4" /> Send
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
