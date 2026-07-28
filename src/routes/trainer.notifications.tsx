import { createFileRoute } from "@tanstack/react-router";
import { Bell, CheckCheck, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/lms-ui";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { notificationsStore } from "@/features/_core/store";
import { useCurrentUser } from "@/features/auth/store";

export const Route = createFileRoute("/trainer/notifications")({
  head: () => ({
    meta: [
      { title: "Notifications — Trainer Portal" },
      { name: "description", content: "Trainer reminders, enrollment alerts, and class updates." },
      { property: "og:title", content: "Trainer Notifications" },
      { property: "og:description", content: "Trainer reminders and course alerts." },
    ],
  }),
  component: TrainerNotificationsPage,
});

function TrainerNotificationsPage() {
  const currentUser = useCurrentUser();
  const notifications = notificationsStore.useAll();
  const items = notifications
    .filter((n) => n.userId === currentUser?.id)
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  const unreadCount = items.filter((n) => !n.read).length;

  const markAllRead = () => {
    if (!currentUser) return;
    notificationsStore.setAll(
      notifications.map((n) => (n.userId === currentUser.id ? { ...n, read: true } : n)),
    );
  };

  return (
    <div>
      <PageHeader
        title="Notifications"
        description="Trainer alerts for classes, enrollments, submissions, and support activity."
        actions={
          <Button variant="outline" size="sm" onClick={markAllRead} disabled={unreadCount === 0}>
            <CheckCheck className="mr-2 h-4 w-4" /> Mark all read
          </Button>
        }
      />

      {items.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-2 py-16 text-center">
            <Bell className="h-8 w-8 text-muted-foreground" />
            <div className="text-sm font-medium">No notifications</div>
            <p className="text-xs text-muted-foreground">Trainer updates will appear here.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3">
          {items.map((notification) => (
            <Card key={notification.id} className={notification.read ? "" : "border-l-4 border-l-primary bg-primary/[0.03]"}>
              <CardContent className="flex items-start gap-3 p-4">
                <span className="mt-1 grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                  <Bell className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="text-sm font-semibold">{notification.title}</div>
                    {!notification.read && <Badge>New</Badge>}
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">{notification.body}</p>
                  <div className="mt-2 text-xs text-muted-foreground">
                    {new Date(notification.createdAt).toLocaleString()}
                  </div>
                </div>
                <div className="flex shrink-0 gap-2">
                  <Button size="sm" variant="ghost" onClick={() => notificationsStore.update(notification.id, { read: !notification.read })}>
                    {notification.read ? "Mark unread" : "Mark read"}
                  </Button>
                  <Button size="icon" variant="ghost" aria-label="Delete notification" onClick={() => notificationsStore.remove(notification.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}