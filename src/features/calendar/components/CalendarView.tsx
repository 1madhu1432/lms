import { useMemo } from "react";
import type { CalendarEvent, CalendarView } from "../calendar.types";
import {
  EVENT_TYPE_META, addDays, eventsOnDay, fmtTime, monthGrid, sameDay,
  startOfDay, startOfWeek,
} from "../calendar.utils";
import { cn } from "@/lib/utils";

type Props = {
  view: CalendarView;
  cursor: Date;
  events: CalendarEvent[];
  onEventClick: (e: CalendarEvent) => void;
  onDayClick?: (d: Date) => void;
};

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function CalendarView({ view, cursor, events, onEventClick, onDayClick }: Props) {
  if (view === "month") return <MonthView cursor={cursor} events={events} onEventClick={onEventClick} onDayClick={onDayClick} />;
  if (view === "week") return <WeekView cursor={cursor} events={events} onEventClick={onEventClick} onDayClick={onDayClick} />;
  if (view === "day") return <DayView cursor={cursor} events={events} onEventClick={onEventClick} />;
  return <AgendaView cursor={cursor} events={events} onEventClick={onEventClick} />;
}

function MonthView({ cursor, events, onEventClick, onDayClick }: Omit<Props, "view">) {
  const days = useMemo(() => monthGrid(cursor), [cursor]);
  const today = new Date();
  return (
    <div className="rounded-lg border bg-card">
      <div className="grid grid-cols-7 border-b text-xs font-medium text-muted-foreground">
        {WEEKDAYS.map((d) => (<div key={d} className="px-2 py-2">{d}</div>))}
      </div>
      <div className="grid grid-cols-7 auto-rows-fr">
        {days.map((d, i) => {
          const inMonth = d.getMonth() === cursor.getMonth();
          const dayEvents = eventsOnDay(events, d);
          const isToday = sameDay(d, today);
          return (
            <button
              key={i}
              onClick={() => onDayClick?.(d)}
              className={cn(
                "min-h-[100px] border-b border-r p-1.5 text-left text-xs transition-colors hover:bg-accent/40",
                !inMonth && "bg-muted/30 text-muted-foreground",
                (i + 1) % 7 === 0 && "border-r-0",
              )}
            >
              <div className={cn(
                "mb-1 inline-flex h-6 min-w-6 items-center justify-center rounded-full px-1.5 font-medium",
                isToday && "bg-primary text-primary-foreground",
              )}>{d.getDate()}</div>
              <div className="space-y-1">
                {dayEvents.slice(0, 3).map((ev) => (
                  <div
                    key={ev.id}
                    onClick={(e) => { e.stopPropagation(); onEventClick(ev); }}
                    className={cn("truncate rounded border px-1.5 py-0.5 text-[10px]",
                      EVENT_TYPE_META[ev.eventType].color,
                      ev.status === "cancelled" && "opacity-50 line-through")}
                    title={ev.title}
                  >
                    <span className="tabular-nums">{fmtTime(ev.startDateTime)}</span> · {ev.title}
                  </div>
                ))}
                {dayEvents.length > 3 && (
                  <div className="pl-1 text-[10px] text-muted-foreground">+{dayEvents.length - 3} more</div>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function WeekView({ cursor, events, onEventClick, onDayClick }: Omit<Props, "view">) {
  const start = startOfWeek(cursor);
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i));
  const today = new Date();
  return (
    <div className="grid grid-cols-7 gap-2">
      {days.map((d) => {
        const ev = eventsOnDay(events, d);
        const isToday = sameDay(d, today);
        return (
          <div key={d.toISOString()} className="rounded-lg border bg-card">
            <button onClick={() => onDayClick?.(d)} className="flex w-full items-center justify-between border-b px-3 py-2 text-xs">
              <span className="font-medium">{WEEKDAYS[d.getDay()]}</span>
              <span className={cn("inline-flex h-6 min-w-6 items-center justify-center rounded-full px-1.5",
                isToday && "bg-primary text-primary-foreground")}>{d.getDate()}</span>
            </button>
            <div className="max-h-[420px] space-y-1 overflow-y-auto p-2">
              {ev.length === 0 && <div className="py-6 text-center text-[11px] text-muted-foreground">No events</div>}
              {ev.map((e) => (
                <button
                  key={e.id}
                  onClick={() => onEventClick(e)}
                  className={cn("block w-full rounded border px-2 py-1.5 text-left text-[11px]",
                    EVENT_TYPE_META[e.eventType].color,
                    e.status === "cancelled" && "opacity-50 line-through")}
                >
                  <div className="tabular-nums font-medium">{fmtTime(e.startDateTime)}</div>
                  <div className="truncate">{e.title}</div>
                </button>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function DayView({ cursor, events, onEventClick }: Omit<Props, "view" | "onDayClick">) {
  const ev = eventsOnDay(events, cursor);
  const hours = Array.from({ length: 24 }, (_, i) => i);
  return (
    <div className="rounded-lg border bg-card">
      <div className="border-b px-4 py-2 text-sm font-medium">
        {cursor.toLocaleDateString([], { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
      </div>
      <div className="grid grid-cols-[60px_1fr]">
        <div className="border-r">
          {hours.map((h) => (
            <div key={h} className="h-14 border-b px-2 py-1 text-[11px] text-muted-foreground">
              {new Date(0, 0, 0, h).toLocaleTimeString([], { hour: "numeric" })}
            </div>
          ))}
        </div>
        <div className="relative">
          {hours.map((h) => (<div key={h} className="h-14 border-b" />))}
          {ev.map((e) => {
            const s = new Date(e.startDateTime);
            const en = new Date(e.endDateTime);
            const top = (s.getHours() + s.getMinutes() / 60) * 56;
            const height = Math.max(28, ((en.getTime() - s.getTime()) / 3600000) * 56);
            return (
              <button
                key={e.id}
                onClick={() => onEventClick(e)}
                className={cn("absolute left-2 right-2 rounded border px-2 py-1 text-left text-xs shadow-sm",
                  EVENT_TYPE_META[e.eventType].color,
                  e.status === "cancelled" && "opacity-50 line-through")}
                style={{ top, height }}
              >
                <div className="font-medium">{e.title}</div>
                <div className="tabular-nums text-[10px] opacity-80">{fmtTime(e.startDateTime)} – {fmtTime(e.endDateTime)}</div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function AgendaView({ cursor, events, onEventClick }: Omit<Props, "view" | "onDayClick">) {
  const start = startOfDay(cursor);
  const grouped = new Map<string, CalendarEvent[]>();
  events
    .filter((e) => new Date(e.startDateTime) >= start)
    .sort((a, b) => new Date(a.startDateTime).getTime() - new Date(b.startDateTime).getTime())
    .slice(0, 60)
    .forEach((e) => {
      const key = new Date(e.startDateTime).toDateString();
      const arr = grouped.get(key) ?? [];
      arr.push(e);
      grouped.set(key, arr);
    });
  if (grouped.size === 0) {
    return <div className="rounded-lg border bg-card p-10 text-center text-sm text-muted-foreground">No upcoming events.</div>;
  }
  return (
    <div className="space-y-4">
      {Array.from(grouped.entries()).map(([day, list]) => (
        <div key={day} className="rounded-lg border bg-card">
          <div className="border-b px-4 py-2 text-sm font-medium">
            {new Date(day).toLocaleDateString([], { weekday: "long", month: "short", day: "numeric" })}
          </div>
          <ul className="divide-y">
            {list.map((e) => (
              <li key={e.id}>
                <button onClick={() => onEventClick(e)} className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-accent/40">
                  <span className={cn("h-2.5 w-2.5 shrink-0 rounded-full", EVENT_TYPE_META[e.eventType].dot)} />
                  <span className="w-24 shrink-0 text-xs tabular-nums text-muted-foreground">
                    {fmtTime(e.startDateTime)} – {fmtTime(e.endDateTime)}
                  </span>
                  <span className={cn("flex-1 truncate text-sm font-medium", e.status === "cancelled" && "line-through opacity-60")}>{e.title}</span>
                  <span className="rounded-full border px-2 py-0.5 text-[10px] capitalize text-muted-foreground">
                    {EVENT_TYPE_META[e.eventType].label}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
