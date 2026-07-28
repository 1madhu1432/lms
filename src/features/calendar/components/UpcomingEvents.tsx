import { Link } from "@tanstack/react-router";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CalendarClock } from "lucide-react";
import { useCalendarEvents } from "../calendar.store";
import type { CalendarRole } from "../calendar.types";
import { getCurrentUser } from "../hooks/use-current-user";
import { EVENT_TYPE_META, canView, fmtDate, fmtTime } from "../calendar.utils";
import { cn } from "@/lib/utils";

export function UpcomingEvents({ role, limit = 5 }: { role: CalendarRole; limit?: number }) {
  const events = useCalendarEvents();
  const user = getCurrentUser(role);
  const now = Date.now();
  const upcoming = events
    .filter((e) => canView(e, user) && new Date(e.startDateTime).getTime() >= now && e.status !== "cancelled")
    .sort((a, b) => new Date(a.startDateTime).getTime() - new Date(b.startDateTime).getTime())
    .slice(0, limit);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base">Upcoming Events</CardTitle>
        <Link to={`/${role}/calendar`} className="text-xs text-primary hover:underline">Open calendar</Link>
      </CardHeader>
      <CardContent className="space-y-2">
        {upcoming.length === 0 && (
          <div className="flex flex-col items-center gap-2 py-6 text-center text-sm text-muted-foreground">
            <CalendarClock className="h-6 w-6" />
            No upcoming events.
          </div>
        )}
        {upcoming.map((e) => {
          const meta = EVENT_TYPE_META[e.eventType];
          return (
            <Link
              key={e.id}
              to={`/${role}/calendar`}
              className="flex items-center gap-3 rounded-md border p-2.5 transition-colors hover:bg-accent/40"
            >
              <span className={cn("h-2 w-2 shrink-0 rounded-full", meta.dot)} />
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-medium">{e.title}</div>
                <div className="text-xs text-muted-foreground">
                  {fmtDate(e.startDateTime)} · {fmtTime(e.startDateTime)}
                </div>
              </div>
              <span className={cn("hidden shrink-0 rounded-full border px-2 py-0.5 text-[10px] sm:inline-block", meta.color)}>
                {meta.label}
              </span>
            </Link>
          );
        })}
      </CardContent>
    </Card>
  );
}
