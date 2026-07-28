import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { LifeBuoy, Send, MessageSquare, CheckCircle2, Clock, AlertCircle, UserCog, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/lms-ui";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Reveal } from "@/components/reveal";
import { courses } from "@/data/mock";
import {
  loadTickets, saveTickets,
  type SupportTicket, type TicketStatus, type TicketReply, type TicketCategory, type TicketPriority,
} from "@/lib/support-store";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/support")({
  head: () => ({
    meta: [
      { title: "Support Tickets — Admin Portal" },
      { name: "description", content: "Manage and respond to student support tickets across the platform." },
      { property: "og:title", content: "Support Tickets — Admin" },
      { property: "og:description", content: "Platform-wide support inbox." },
    ],
  }),
  component: AdminSupportPage,
});

const ADMIN_NAME = "Ravi (Support)";

const statusMeta: Record<TicketStatus, { label: string; tint: string; icon: React.ComponentType<{ className?: string }> }> = {
  open: { label: "Open", tint: "bg-warning/15 text-warning-foreground", icon: AlertCircle },
  in_progress: { label: "In Progress", tint: "bg-primary/15 text-primary", icon: Clock },
  resolved: { label: "Resolved", tint: "bg-success/15 text-success", icon: CheckCircle2 },
};

const priorityMeta: Record<TicketPriority, string> = {
  low: "bg-muted text-foreground",
  medium: "bg-primary/10 text-primary",
  high: "bg-destructive/15 text-destructive",
};

function AdminSupportPage() {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [tab, setTab] = useState<"all" | TicketStatus>("all");
  const [categoryFilter, setCategoryFilter] = useState<"all" | TicketCategory>("all");
  const [courseFilter, setCourseFilter] = useState<string>("all");
  const [q, setQ] = useState("");
  const [detail, setDetail] = useState<SupportTicket | null>(null);
  const [reply, setReply] = useState("");

  useEffect(() => {
    setTickets(loadTickets());
  }, []);

  const persist = (updater: (all: SupportTicket[]) => SupportTicket[]) => {
    const next = updater(loadTickets());
    saveTickets(next);
    setTickets(next);
  };

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return tickets
      .filter((t) => (tab === "all" ? true : t.status === tab))
      .filter((t) => (categoryFilter === "all" ? true : t.category === categoryFilter))
      .filter((t) => (courseFilter === "all" ? true : t.courseId === courseFilter))
      .filter((t) =>
        !needle
          ? true
          : t.subject.toLowerCase().includes(needle) ||
            t.student.toLowerCase().includes(needle) ||
            t.id.toLowerCase().includes(needle),
      );
  }, [tickets, tab, categoryFilter, courseFilter, q]);

  const counts = {
    all: tickets.length,
    open: tickets.filter((t) => t.status === "open").length,
    in_progress: tickets.filter((t) => t.status === "in_progress").length,
    resolved: tickets.filter((t) => t.status === "resolved").length,
  };

  const updateStatus = (id: string, status: TicketStatus) => {
    persist((all) => all.map((t) => (t.id === id ? { ...t, status, updated: "Just now" } : t)));
    setDetail((d) => (d && d.id === id ? { ...d, status, updated: "Just now" } : d));
    toast.success(`Ticket marked ${statusMeta[status].label}`);
  };

  const remove = (id: string) => {
    persist((all) => all.filter((t) => t.id !== id));
    setDetail(null);
    toast.success("Ticket deleted");
  };

  const sendReply = () => {
    if (!reply.trim() || !detail) return;
    const newReply: TicketReply = {
      id: `r${Date.now()}`, author: ADMIN_NAME, role: "admin", text: reply, time: "Just now",
    };
    persist((all) =>
      all.map((t) =>
        t.id === detail.id
          ? { ...t, replies: [...t.replies, newReply], updated: "Just now", status: t.status === "open" ? "in_progress" : t.status }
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
        description="Platform-wide support inbox across all students and courses."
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

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)}>
          <TabsList>
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="open">Open</TabsTrigger>
            <TabsTrigger value="in_progress">In Progress</TabsTrigger>
            <TabsTrigger value="resolved">Resolved</TabsTrigger>
          </TabsList>
        </Tabs>
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search by subject, student, ID…"
          className="w-full sm:w-64"
        />
        <div className="w-full sm:w-48">
          <Select value={categoryFilter} onValueChange={(v) => setCategoryFilter(v as typeof categoryFilter)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              <SelectItem value="technical">Technical</SelectItem>
              <SelectItem value="billing">Billing</SelectItem>
              <SelectItem value="course">Course</SelectItem>
              <SelectItem value="account">Account</SelectItem>
              <SelectItem value="other">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="w-full sm:w-56">
          <Select value={courseFilter} onValueChange={setCourseFilter}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All courses</SelectItem>
              {courses.map((c) => (
                <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-2 py-14 text-center">
            <LifeBuoy className="h-8 w-8 text-muted-foreground" />
            <div className="text-sm font-medium">No tickets match this view</div>
            <p className="text-xs text-muted-foreground">Try clearing filters or search terms.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3">
          {filtered.map((t, i) => {
            const s = statusMeta[t.status];
            const Icon = s.icon;
            return (
              <Reveal key={t.id} delay={i * 40} y={10}>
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
                        <Badge variant="secondary" className="text-[10px] capitalize">{t.category}</Badge>
                        <Badge className={`${priorityMeta[t.priority]} border-0 text-[10px] capitalize`} variant="secondary">
                          {t.priority}
                        </Badge>
                        {t.courseTitle && <Badge variant="outline" className="text-[10px]">{t.courseTitle}</Badge>}
                        <span>· From {t.student}</span>
                        {t.assignedTo && <span>· Assigned to {t.assignedTo}</span>}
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
                {detail.courseTitle && <Badge variant="secondary">{detail.courseTitle}</Badge>}
                <Badge variant="outline" className="capitalize">{detail.category}</Badge>
                <Badge className={`${priorityMeta[detail.priority]} border-0 capitalize`} variant="secondary">
                  {detail.priority} priority
                </Badge>
                <span className="inline-flex items-center gap-1 text-primary">
                  <UserCog className="h-3 w-3" /> From {detail.student}
                </span>
                <Badge className={statusMeta[detail.status].tint + " border-0"} variant="secondary">
                  {statusMeta[detail.status].label}
                </Badge>
                <span>· Opened {detail.created}</span>
              </div>

              <div className="mt-2 flex flex-wrap gap-2">
                <Button size="sm" variant="outline" onClick={() => updateStatus(detail.id, "in_progress")}>Mark In Progress</Button>
                <Button size="sm" variant="outline" onClick={() => updateStatus(detail.id, "resolved")}>Mark Resolved</Button>
                <Button size="sm" variant="ghost" onClick={() => updateStatus(detail.id, "open")}>Reopen</Button>
                <Button size="sm" variant="destructive" className="ml-auto" onClick={() => remove(detail.id)}>
                  <Trash2 className="mr-2 h-4 w-4" /> Delete
                </Button>
              </div>

              <Card className="mt-2">
                <CardHeader className="pb-2"><CardTitle className="text-sm">Conversation</CardTitle></CardHeader>
                <CardContent className="max-h-72 space-y-3 overflow-y-auto">
                  {detail.replies.map((r) => (
                    <div key={r.id} className={`flex ${r.role === "admin" ? "justify-end" : "justify-start"}`}>
                      <div
                        className={`max-w-[80%] rounded-lg px-3 py-2 text-sm ${
                          r.role === "admin" ? "bg-primary text-primary-foreground" : "bg-muted"
                        }`}
                      >
                        <div className="mb-0.5 text-[10px] opacity-70">{r.author} · {r.role} · {r.time}</div>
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
                  placeholder="Reply as support…"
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
