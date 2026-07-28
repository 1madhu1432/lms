import { useEffect, useMemo, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { courses, batches, trainers, students } from "@/data/mock";
import type { CalendarEvent, CalendarRole, EventType, MeetingPlatform, Visibility } from "../calendar.types";
import { EVENT_TYPES, EVENT_TYPE_META, toLocalInput, fromLocalInput } from "../calendar.utils";
import { eventSchema } from "../calendar.validation";
import { toast } from "sonner";

type Props = {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  role: CalendarRole;
  currentUserId: string;
  initial?: CalendarEvent | null;
  defaultDate?: Date;
  onSave: (values: Omit<CalendarEvent, "id" | "createdAt" | "updatedAt" | "tenantId">, id?: string) => void;
};

const DEFAULT_REMINDERS = [1440, 60, 10];

function typesForRole(role: CalendarRole): EventType[] {
  if (role === "admin") return EVENT_TYPES;
  if (role === "trainer") return ["live_class", "assignment", "quiz", "coding_assessment", "workshop", "personal_reminder"];
  return ["personal_reminder"];
}

function visibilitiesForRole(role: CalendarRole): Visibility[] {
  if (role === "admin") return ["all","trainers","students","course","batch","selected_users","private"];
  if (role === "trainer") return ["course","batch","selected_users","private"];
  return ["private"];
}

export function EventDialog({ open, onOpenChange, role, currentUserId, initial, defaultDate, onSave }: Props) {
  const isEdit = !!initial;
  const [values, setValues] = useState(() => defaults(role, currentUserId, initial, defaultDate));
  const [recurring, setRecurring] = useState(!!initial?.recurrence);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (open) {
      setValues(defaults(role, currentUserId, initial, defaultDate));
      setRecurring(!!initial?.recurrence);
      setErrors({});
    }
  }, [open, role, currentUserId, initial, defaultDate]);

  const allowedTypes = useMemo(() => typesForRole(role), [role]);
  const allowedVis = useMemo(() => visibilitiesForRole(role), [role]);

  function set<K extends keyof typeof values>(k: K, v: (typeof values)[K]) {
    setValues((s) => ({ ...s, [k]: v }));
  }

  function submit() {
    const payload = {
      ...values,
      startDateTime: fromLocalInput(values.startDateTime),
      endDateTime: fromLocalInput(values.endDateTime),
      recurrence: recurring ? values.recurrence : undefined,
      meetingLink: values.meetingLink || undefined,
      description: values.description || undefined,
    };
    const parsed = eventSchema.safeParse(payload);
    if (!parsed.success) {
      const fe: Record<string, string> = {};
      parsed.error.issues.forEach((i) => { fe[i.path.join(".")] = i.message; });
      setErrors(fe);
      toast.error("Please fix the validation errors");
      return;
    }
    setErrors({});
    onSave({
      ...parsed.data,
      createdBy: initial?.createdBy ?? currentUserId,
      createdByRole: initial?.createdByRole ?? role,
    } as Omit<CalendarEvent, "id" | "createdAt" | "updatedAt" | "tenantId">, initial?.id);
    onOpenChange(false);
    toast.success(isEdit ? "Event updated" : "Event created");
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader><DialogTitle>{isEdit ? "Edit event" : "Create event"}</DialogTitle></DialogHeader>
        <div className="grid gap-4">
          <Field label="Title" error={errors.title}>
            <Input value={values.title} onChange={(e) => set("title", e.target.value)} placeholder="Event title" />
          </Field>
          <Field label="Description">
            <Textarea value={values.description ?? ""} onChange={(e) => set("description", e.target.value)} rows={3} />
          </Field>

          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Event type" error={errors.eventType}>
              <Select value={values.eventType} onValueChange={(v) => set("eventType", v as EventType)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {allowedTypes.map((t) => (
                    <SelectItem key={t} value={t}>{EVENT_TYPE_META[t].label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Status">
              <Select value={values.status} onValueChange={(v) => set("status", v as CalendarEvent["status"]) }>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="scheduled">Scheduled</SelectItem>
                  <SelectItem value="rescheduled">Rescheduled</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </Field>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <Field label="Course" error={errors.courseId}>
              <Select value={values.courseId ?? "__none"} onValueChange={(v) => set("courseId", v === "__none" ? undefined : v)}>
                <SelectTrigger><SelectValue placeholder="Select course" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none">— None —</SelectItem>
                  {courses.map((c) => (<SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Batch" error={errors.batchId}>
              <Select value={values.batchId ?? "__none"} onValueChange={(v) => set("batchId", v === "__none" ? undefined : v)}>
                <SelectTrigger><SelectValue placeholder="Select batch" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none">— None —</SelectItem>
                  {batches.map((b) => (<SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Trainer" error={errors.trainerId}>
              <Select value={values.trainerId ?? "__none"} onValueChange={(v) => set("trainerId", v === "__none" ? undefined : v)}>
                <SelectTrigger><SelectValue placeholder="Select trainer" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none">— None —</SelectItem>
                  {trainers.map((t) => (<SelectItem key={t.id} value={t.name}>{t.name}</SelectItem>))}
                </SelectContent>
              </Select>
            </Field>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Start date & time" error={errors.startDateTime}>
              <Input type="datetime-local" value={values.startDateTime} onChange={(e) => set("startDateTime", e.target.value)} />
            </Field>
            <Field label="End date & time" error={errors.endDateTime}>
              <Input type="datetime-local" value={values.endDateTime} onChange={(e) => set("endDateTime", e.target.value)} />
            </Field>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Meeting platform">
              <Select value={values.meetingPlatform ?? "__none"} onValueChange={(v) => set("meetingPlatform", v === "__none" ? undefined : (v as MeetingPlatform))}>
                <SelectTrigger><SelectValue placeholder="Optional" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none">— None —</SelectItem>
                  <SelectItem value="zoom">Zoom</SelectItem>
                  <SelectItem value="google_meet">Google Meet</SelectItem>
                  <SelectItem value="teams">Microsoft Teams</SelectItem>
                  <SelectItem value="offline">Offline / In-person</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <Field label="Meeting link" error={errors.meetingLink}>
              <Input value={values.meetingLink ?? ""} onChange={(e) => set("meetingLink", e.target.value)} placeholder="https://…" />
            </Field>
          </div>

          <Field label="Location">
            <Input value={values.location ?? ""} onChange={(e) => set("location", e.target.value)} placeholder="Room / campus / city" />
          </Field>

          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Visibility">
              <Select value={values.visibility} onValueChange={(v) => set("visibility", v as Visibility)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {allowedVis.map((v) => (<SelectItem key={v} value={v} className="capitalize">{v.replace("_", " ")}</SelectItem>))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Reminder (minutes before)">
              <Input
                value={(values.reminderMinutes ?? []).join(",")}
                onChange={(e) => set("reminderMinutes",
                  e.target.value.split(",").map((n) => Number(n.trim())).filter((n) => !Number.isNaN(n) && n >= 0))}
                placeholder="1440, 60, 10"
              />
            </Field>
          </div>

          {values.visibility === "selected_users" && (
            <Field label="Selected students (comma-separated ids)">
              <Input
                value={(values.studentIds ?? []).join(",")}
                onChange={(e) => set("studentIds", e.target.value.split(",").map((s) => s.trim()).filter(Boolean))}
                placeholder={students.slice(0, 3).map((s) => s.id).join(",")}
              />
            </Field>
          )}

          <div className="flex items-center justify-between rounded-md border p-3">
            <div>
              <div className="text-sm font-medium">Recurring event</div>
              <div className="text-xs text-muted-foreground">Repeats on a schedule</div>
            </div>
            <Switch checked={recurring} onCheckedChange={setRecurring} />
          </div>

          {recurring && (
            <div className="grid gap-4 md:grid-cols-3">
              <Field label="Frequency">
                <Select
                  value={values.recurrence?.frequency ?? "weekly"}
                  onValueChange={(v) => set("recurrence", { ...(values.recurrence ?? { interval: 1 }), frequency: v as "daily" | "weekly" | "monthly" })}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="daily">Daily</SelectItem>
                    <SelectItem value="weekly">Weekly</SelectItem>
                    <SelectItem value="monthly">Monthly</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Interval">
                <Input type="number" min={1} value={values.recurrence?.interval ?? 1}
                  onChange={(e) => set("recurrence", { frequency: values.recurrence?.frequency ?? "weekly", interval: Number(e.target.value), endDate: values.recurrence?.endDate })} />
              </Field>
              <Field label="Ends on" error={errors["recurrence.endDate"]}>
                <Input type="date" value={values.recurrence?.endDate ?? ""}
                  onChange={(e) => set("recurrence", { frequency: values.recurrence?.frequency ?? "weekly", interval: values.recurrence?.interval ?? 1, endDate: e.target.value })} />
              </Field>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={submit}>{isEdit ? "Save changes" : "Create event"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-medium">{label}</Label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}

function defaults(role: CalendarRole, currentUserId: string, initial?: CalendarEvent | null, defaultDate?: Date) {
  if (initial) {
    return {
      title: initial.title,
      description: initial.description ?? "",
      eventType: initial.eventType,
      courseId: initial.courseId,
      batchId: initial.batchId,
      trainerId: initial.trainerId,
      studentIds: initial.studentIds ?? [],
      startDateTime: toLocalInput(initial.startDateTime),
      endDateTime: toLocalInput(initial.endDateTime),
      meetingPlatform: initial.meetingPlatform,
      meetingLink: initial.meetingLink ?? "",
      location: initial.location ?? "",
      visibility: initial.visibility,
      recurrence: initial.recurrence,
      reminderMinutes: initial.reminderMinutes ?? DEFAULT_REMINDERS,
      status: initial.status,
    };
  }
  const start = defaultDate ? new Date(defaultDate) : new Date();
  if (!defaultDate) start.setMinutes(0, 0, 0);
  start.setHours(start.getHours() + 1);
  const end = new Date(start);
  end.setHours(end.getHours() + 1);
  return {
    title: "",
    description: "",
    eventType: (role === "student" ? "personal_reminder" : "live_class") as EventType,
    courseId: undefined as string | undefined,
    batchId: undefined as string | undefined,
    trainerId: role === "trainer" ? currentUserId : undefined,
    studentIds: [] as string[],
    startDateTime: toLocalInput(start.toISOString()),
    endDateTime: toLocalInput(end.toISOString()),
    meetingPlatform: undefined as MeetingPlatform | undefined,
    meetingLink: "",
    location: "",
    visibility: (role === "admin" ? "all" : role === "trainer" ? "batch" : "private") as Visibility,
    recurrence: undefined as CalendarEvent["recurrence"],
    reminderMinutes: DEFAULT_REMINDERS,
    status: "scheduled" as CalendarEvent["status"],
  };
}
