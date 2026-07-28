import type { CalendarEvent, CurrentUser, EventType } from "./calendar.types";

export const EVENT_TYPE_META: Record<EventType, { label: string; color: string; dot: string }> = {
  live_class: { label: "Live Class", color: "bg-indigo-500/15 text-indigo-600 border-indigo-500/30", dot: "bg-indigo-500" },
  assignment: { label: "Assignment", color: "bg-amber-500/15 text-amber-600 border-amber-500/30", dot: "bg-amber-500" },
  quiz: { label: "Quiz", color: "bg-sky-500/15 text-sky-600 border-sky-500/30", dot: "bg-sky-500" },
  exam: { label: "Exam", color: "bg-rose-500/15 text-rose-600 border-rose-500/30", dot: "bg-rose-500" },
  coding_assessment: { label: "Coding Assessment", color: "bg-violet-500/15 text-violet-600 border-violet-500/30", dot: "bg-violet-500" },
  course: { label: "Course Milestone", color: "bg-emerald-500/15 text-emerald-600 border-emerald-500/30", dot: "bg-emerald-500" },
  batch: { label: "Batch Milestone", color: "bg-teal-500/15 text-teal-600 border-teal-500/30", dot: "bg-teal-500" },
  holiday: { label: "Holiday", color: "bg-red-500/15 text-red-600 border-red-500/30", dot: "bg-red-500" },
  webinar: { label: "Webinar", color: "bg-fuchsia-500/15 text-fuchsia-600 border-fuchsia-500/30", dot: "bg-fuchsia-500" },
  workshop: { label: "Workshop", color: "bg-cyan-500/15 text-cyan-600 border-cyan-500/30", dot: "bg-cyan-500" },
  personal_reminder: { label: "Personal Reminder", color: "bg-slate-500/15 text-slate-600 border-slate-500/30", dot: "bg-slate-500" },
  announcement: { label: "Announcement", color: "bg-primary/15 text-primary border-primary/30", dot: "bg-primary" },
};

export const EVENT_TYPES = Object.keys(EVENT_TYPE_META) as EventType[];

export function startOfDay(d: Date) { const x = new Date(d); x.setHours(0,0,0,0); return x; }
export function endOfDay(d: Date) { const x = new Date(d); x.setHours(23,59,59,999); return x; }
export function addDays(d: Date, n: number) { const x = new Date(d); x.setDate(x.getDate()+n); return x; }
export function addMonths(d: Date, n: number) { const x = new Date(d); x.setMonth(x.getMonth()+n); return x; }
export function startOfWeek(d: Date) { const x = startOfDay(d); const day = x.getDay(); return addDays(x, -day); }
export function startOfMonth(d: Date) { const x = new Date(d.getFullYear(), d.getMonth(), 1); return x; }
export function endOfMonth(d: Date) { return new Date(d.getFullYear(), d.getMonth()+1, 0, 23, 59, 59, 999); }
export function sameDay(a: Date, b: Date) { return a.getFullYear()===b.getFullYear() && a.getMonth()===b.getMonth() && a.getDate()===b.getDate(); }
export function monthGrid(d: Date) {
  const first = startOfMonth(d);
  const start = startOfWeek(first);
  const days: Date[] = [];
  for (let i=0;i<42;i++) days.push(addDays(start,i));
  return days;
}
export function fmtTime(iso: string) {
  return new Date(iso).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}
export function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" });
}
export function toLocalInput(iso: string) {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
export function fromLocalInput(s: string): string {
  return new Date(s).toISOString();
}

/** Role-based visibility filter. Mirrors the shape a backend authz layer would enforce. */
export function canView(ev: CalendarEvent, user: CurrentUser): boolean {
  if (ev.tenantId !== user.tenantId) return false;
  if (user.role === "admin") return true;

  if (user.role === "trainer") {
    if (ev.createdBy === user.id) return true;
    if (ev.trainerId === user.id) return true;
    if (ev.visibility === "all" || ev.visibility === "trainers") return true;
    if (ev.eventType === "holiday") return true;
    if (ev.courseId && user.courseIds.includes(ev.courseId)) return true;
    if (ev.batchId && user.batchIds.includes(ev.batchId)) return true;
    if (ev.studentIds && ev.studentIds.length && ev.visibility === "selected_users") return false;
    return false;
  }

  // student
  if (ev.createdBy === user.id && ev.eventType === "personal_reminder") return true;
  if (ev.eventType === "personal_reminder") return ev.createdBy === user.id;
  if (ev.visibility === "all" || ev.visibility === "students") return true;
  if (ev.eventType === "holiday" || ev.eventType === "announcement") return true;
  if (ev.visibility === "selected_users" && ev.studentIds?.includes(user.id)) return true;
  if (ev.visibility === "course" && ev.courseId && user.courseIds.includes(ev.courseId)) return true;
  if (ev.visibility === "batch" && ev.batchId && user.batchIds.includes(ev.batchId)) return true;
  if (ev.courseId && user.courseIds.includes(ev.courseId)) return true;
  if (ev.batchId && user.batchIds.includes(ev.batchId)) return true;
  return false;
}

export function canEdit(ev: CalendarEvent, user: CurrentUser): boolean {
  if (user.role === "admin") return true;
  if (user.role === "trainer") return ev.createdBy === user.id && ev.createdByRole === "trainer";
  return ev.createdBy === user.id && ev.eventType === "personal_reminder";
}

export function eventsOnDay(events: CalendarEvent[], day: Date) {
  const s = startOfDay(day).getTime();
  const e = endOfDay(day).getTime();
  return events
    .filter((ev) => {
      const st = new Date(ev.startDateTime).getTime();
      return st >= s && st <= e;
    })
    .sort((a, b) => new Date(a.startDateTime).getTime() - new Date(b.startDateTime).getTime());
}
