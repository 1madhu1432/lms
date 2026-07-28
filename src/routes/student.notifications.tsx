import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Bell, CheckCheck, ClipboardList, Video, Award, HelpCircle, Megaphone, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/lms-ui";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Reveal } from "@/components/reveal";

export const Route = createFileRoute("/student/notifications")({
  head: () => ({
    meta: [
      { title: "Notifications — Student Portal" },
      { name: "description", content: "Announcements, reminders and updates across your courses." },
      { property: "og:title", content: "Notifications" },
      { property: "og:description", content: "Stay on top of class alerts and updates." },
    ],
  }),
  component: NotificationsPage,
});

type NotifType = "assignment" | "live" | "certificate" | "quiz" | "announcement";
type Notif = {
  id: string;
  type: NotifType;
  title: string;
  body: string;
  time: string;
  read: boolean;
};

const seed: Notif[] = [
  { id: "n1", type: "live", title: "Live class starting soon", body: "React Hooks deep-dive begins in 15 min with Ankit S.", time: "10 min ago", read: false },
  { id: "n2", type: "assignment", title: "Assignment due tomorrow", body: "Submit 'Todo App with Context API' before 11:59 PM.", time: "1 hr ago", read: false },
  { id: "n3", type: "quiz", title: "Quiz result published", body: "You scored 8/10 in JS Fundamentals — Quiz #3.", time: "3 hr ago", read: false },
  { id: "n4", type: "certificate", title: "Certificate unlocked 🎉", body: "You've completed 'Intro to Tailwind'. Download your certificate now.", time: "Yesterday", read: true },
  { id: "n5", type: "announcement", title: "Platform maintenance", body: "Scheduled downtime on Sat 2:00–2:30 AM IST.", time: "2 days ago", read: true },
  { id: "n6", type: "assignment", title: "New assignment posted", body: "Day 12 · REST API integration exercise is live.", time: "3 days ago", read: true },
];

const typeMeta: Record<NotifType, { icon: React.ComponentType<{ className?: string }>; tint: string; label: string }> = {
  assignment: { icon: ClipboardList, tint: "bg-primary/10 text-primary", label: "Assignment" },
  live: { icon: Video, tint: "bg-warning/15 text-warning-foreground", label: "Live" },
  certificate: { icon: Award, tint: "bg-success/15 text-success", label: "Certificate" },
  quiz: { icon: HelpCircle, tint: "bg-chart-3/15 text-chart-3", label: "Quiz" },
  announcement: { icon: Megaphone, tint: "bg-accent text-accent-foreground", label: "Update" },
};

function NotificationsPage() {
  const [items, setItems] = useState<Notif[]>(seed);
  const [tab, setTab] = useState<"all" | "unread">("all");

  const filtered = tab === "unread" ? items.filter((n) => !n.read) : items;
  const unreadCount = items.filter((n) => !n.read).length;

  const markAll = () => setItems((prev) => prev.map((n) => ({ ...n, read: true })));
  const toggle = (id: string) => setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read: !n.read } : n)));
  const remove = (id: string) => setItems((prev) => prev.filter((n) => n.id !== id));

  return (
    <div>
      <PageHeader
        title="Notifications"
        description="Announcements, reminders, and course updates in one place."
        actions={
          <Button variant="outline" size="sm" onClick={markAll} disabled={unreadCount === 0}>
            <CheckCheck className="mr-2 h-4 w-4" /> Mark all read
          </Button>
        }
      />

      <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)} className="mb-4">
        <TabsList>
          <TabsTrigger value="all">All <Badge variant="secondary" className="ml-2">{items.length}</Badge></TabsTrigger>
          <TabsTrigger value="unread">Unread <Badge variant="secondary" className="ml-2">{unreadCount}</Badge></TabsTrigger>
        </TabsList>
      </Tabs>

      {filtered.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-2 py-16 text-center">
            <Bell className="h-8 w-8 text-muted-foreground" />
            <div className="text-sm font-medium">You're all caught up</div>
            <p className="text-xs text-muted-foreground">No notifications to show right now.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3">
          {filtered.map((n, i) => {
            const meta = typeMeta[n.type];
            const Icon = meta.icon;
            return (
              <Reveal key={n.id} delay={i * 50} y={8}>
                <Card
                  className={`transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md hover:border-primary/40 ${
                    n.read ? "" : "border-l-4 border-l-primary bg-primary/[0.03]"
                  }`}
                >
                  <CardContent className="flex items-start gap-3 p-4">
                    <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg ${meta.tint}`}>
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <div className="text-sm font-semibold">{n.title}</div>
                        <Badge variant="outline" className="text-[10px]">{meta.label}</Badge>
                        {!n.read && <span className="h-1.5 w-1.5 rounded-full bg-primary" />}
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground">{n.body}</p>
                      <div className="mt-2 text-xs text-muted-foreground">{n.time}</div>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-2">
                      <Button size="sm" variant="ghost" onClick={() => toggle(n.id)}>
                        {n.read ? "Mark unread" : "Mark read"}
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => remove(n.id)}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </Reveal>
            );
          })}
        </div>
      )}
    </div>
  );
}
