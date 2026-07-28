import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { ChevronLeft, ChevronRight, Plus, RotateCcw, Search } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/lms-ui";
import { calendarStore, useCalendarEvents } from "../calendar.store";
import type { CalendarEvent, CalendarRole, CalendarView, EventType } from "../calendar.types";
import { EVENT_TYPES, EVENT_TYPE_META, addDays, addMonths, canView, startOfMonth } from "../calendar.utils";
import { getCurrentUser } from "../hooks/use-current-user";
import { CalendarView as CalView } from "../components/CalendarView";
import { EventDialog } from "../components/EventDialog";
import { EventDetailsDrawer } from "../components/EventDetailsDrawer";
import { courses, batches } from "@/data/mock";

type Props = { role: CalendarRole };

const VIEWS: CalendarView[] = ["month", "week", "day", "agenda"];

export function CalendarPage({ role }: Props) {
  const events = useCalendarEvents();
  const user = useMemo(() => getCurrentUser(role), [role]);

  const [view, setView] = useState<CalendarView>("month");
  const [cursor, setCursor] = useState<Date>(new Date());
  const [typeFilter, setTypeFilter] = useState<EventType | "all">("all");
  const [courseFilter, setCourseFilter] = useState<string>("all");
  const [batchFilter, setBatchFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<CalendarEvent["status"] | "all">("all");
  const [query, setQuery] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<CalendarEvent | null>(null);
  const [defaultDate, setDefaultDate] = useState<Date | undefined>();
  const [selected, setSelected] = useState<CalendarEvent | null>(null);

  const canCreate = role !== "student" || true; // students can create personal reminders

  const filtered = useMemo(() => {
    return events.filter((e) => {
      if (!canView(e, user)) return false;
      if (typeFilter !== "all" && e.eventType !== typeFilter) return false;
      if (courseFilter !== "all" && e.courseId !== courseFilter) return false;
      if (batchFilter !== "all" && e.batchId !== batchFilter) return false;
      if (statusFilter !== "all" && e.status !== statusFilter) return false;
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        if (!e.title.toLowerCase().includes(q) && !(e.description ?? "").toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [events, user, typeFilter, courseFilter, batchFilter, statusFilter, query]);

  const availableCourses = role === "admin" ? courses : courses.filter((c) => user.courseIds.includes(c.id));
  const availableBatches = role === "admin" ? batches : batches.filter((b) => user.batchIds.includes(b.id));

  const step = (dir: 1 | -1) => {
    if (view === "month") setCursor((c) => addMonths(c, dir));
    else if (view === "week") setCursor((c) => addDays(c, 7 * dir));
    else setCursor((c) => addDays(c, dir));
  };

  const label = useMemo(() => {
    if (view === "month") return cursor.toLocaleDateString([], { month: "long", year: "numeric" });
    if (view === "week") {
      const s = addDays(cursor, -cursor.getDay());
      const e = addDays(s, 6);
      return `${s.toLocaleDateString([], { month: "short", day: "numeric" })} – ${e.toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" })}`;
    }
    if (view === "day") return cursor.toLocaleDateString([], { weekday: "long", month: "long", day: "numeric", year: "numeric" });
    return "Agenda";
  }, [cursor, view]);

  function handleSave(v: Omit<CalendarEvent, "id" | "createdAt" | "updatedAt" | "tenantId">, id?: string) {
    if (id) calendarStore.update(id, v);
    else calendarStore.create(v);
  }

  function handleDelete(e: CalendarEvent) {
    calendarStore.remove(e.id);
    setSelected(null);
    toast.success("Event deleted");
  }

  function handleCancel(e: CalendarEvent) {
    calendarStore.update(e.id, { status: "cancelled" });
    setSelected(null);
    toast.success("Event cancelled");
  }

  function handleReschedule(e: CalendarEvent) {
    setSelected(null);
    setEditing({ ...e, status: "rescheduled" });
    setDialogOpen(true);
  }

  function openCreate(d?: Date) {
    setEditing(null);
    setDefaultDate(d);
    setDialogOpen(true);
  }

  return (
    <div>
      <PageHeader
        title={roleTitle(role)}
        description="Unified schedule of live classes, deadlines, exams, and reminders."
        actions={
          <div className="flex items-center gap-2">
            {role === "admin" && (
              <Button variant="outline" size="sm" onClick={() => { calendarStore.reset(); toast.success("Seed events restored"); }}>
                <RotateCcw className="mr-1 h-4 w-4" /> Reset demo
              </Button>
            )}
            {canCreate && (
              <Button size="sm" onClick={() => openCreate()}>
                <Plus className="mr-1 h-4 w-4" /> {role === "student" ? "Add reminder" : "New event"}
              </Button>
            )}
          </div>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="flex items-center rounded-md border">
          <Button variant="ghost" size="sm" onClick={() => step(-1)} aria-label="Previous"><ChevronLeft className="h-4 w-4" /></Button>
          <Button variant="ghost" size="sm" onClick={() => setCursor(new Date())}>Today</Button>
          <Button variant="ghost" size="sm" onClick={() => step(1)} aria-label="Next"><ChevronRight className="h-4 w-4" /></Button>
        </div>
        <div className="text-sm font-semibold">{label}</div>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <div className="flex rounded-md border p-0.5">
            {VIEWS.map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={`rounded px-2.5 py-1 text-xs capitalize ${view === v ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent"}`}
              >{v}</button>
            ))}
          </div>
        </div>
      </div>

      <div className="mb-4 grid gap-2 md:grid-cols-[1fr_auto_auto_auto_auto]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search events…" className="pl-9" />
        </div>
        <Select value={typeFilter} onValueChange={(v) => setTypeFilter(v as EventType | "all")}>
          <SelectTrigger className="w-[170px]"><SelectValue placeholder="Event type" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All types</SelectItem>
            {EVENT_TYPES.map((t) => (<SelectItem key={t} value={t}>{EVENT_TYPE_META[t].label}</SelectItem>))}
          </SelectContent>
        </Select>
        <Select value={courseFilter} onValueChange={setCourseFilter}>
          <SelectTrigger className="w-[170px]"><SelectValue placeholder="Course" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All courses</SelectItem>
            {availableCourses.map((c) => (<SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>))}
          </SelectContent>
        </Select>
        {role !== "student" && (
          <Select value={batchFilter} onValueChange={setBatchFilter}>
            <SelectTrigger className="w-[140px]"><SelectValue placeholder="Batch" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All batches</SelectItem>
              {availableBatches.map((b) => (<SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>))}
            </SelectContent>
          </Select>
        )}
        <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as CalendarEvent["status"] | "all")}>
          <SelectTrigger className="w-[140px]"><SelectValue placeholder="Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="scheduled">Scheduled</SelectItem>
            <SelectItem value="rescheduled">Rescheduled</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="mb-3 flex flex-wrap items-center gap-1.5">
        {EVENT_TYPES.map((t) => (
          <Badge key={t} variant="outline" className={`gap-1 ${EVENT_TYPE_META[t].color}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${EVENT_TYPE_META[t].dot}`} />
            {EVENT_TYPE_META[t].label}
          </Badge>
        ))}
      </div>

      <CalView
        view={view}
        cursor={cursor}
        events={filtered}
        onEventClick={(e) => setSelected(e)}
        onDayClick={(d) => { setCursor(d); if (view === "month") setView("day"); }}
      />

      <EventDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        role={role}
        currentUserId={user.id}
        initial={editing}
        defaultDate={defaultDate ?? (view !== "agenda" ? cursor : undefined)}
        onSave={handleSave}
      />

      <EventDetailsDrawer
        event={selected}
        user={user}
        onClose={() => setSelected(null)}
        onEdit={(e) => { setSelected(null); setEditing(e); setDialogOpen(true); }}
        onDelete={handleDelete}
        onCancel={handleCancel}
        onReschedule={handleReschedule}
      />
    </div>
  );
}

function roleTitle(role: CalendarRole) {
  if (role === "admin") return "Admin Calendar";
  if (role === "trainer") return "Trainer Calendar";
  return "My Calendar";
}

// Ensure startOfMonth used by month grid stays tree-shaken correctly.
void startOfMonth;
