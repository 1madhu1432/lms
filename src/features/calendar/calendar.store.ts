import { useSyncExternalStore } from "react";
import type { CalendarEvent } from "./calendar.types";

const KEY = "lumen.calendar.events.v1";
const TENANT = "lumen";

let cache: CalendarEvent[] | null = null;
const listeners = new Set<() => void>();

function seed(): CalendarEvent[] {
  const now = new Date();
  const iso = (d: Date) => d.toISOString();
  const at = (day: number, hour = 10, minute = 0, durH = 1) => {
    const s = new Date(now);
    s.setDate(s.getDate() + day);
    s.setHours(hour, minute, 0, 0);
    const e = new Date(s);
    e.setHours(e.getHours() + durH);
    return { startDateTime: iso(s), endDateTime: iso(e) };
  };
  const mk = (o: Partial<CalendarEvent>): CalendarEvent => ({
    id: crypto.randomUUID(),
    tenantId: TENANT,
    title: "",
    eventType: "live_class",
    createdBy: "admin",
    createdByRole: "admin",
    startDateTime: iso(now),
    endDateTime: iso(now),
    visibility: "all",
    reminderMinutes: [1440, 60, 10],
    status: "scheduled",
    createdAt: iso(now),
    updatedAt: iso(now),
    ...o,
  });

  return [
    mk({ title: "React Server Components Deep Dive", eventType: "live_class", courseId: "fs-react", batchId: "b1",
      trainerId: "Priya Sharma", meetingPlatform: "zoom", meetingLink: "https://zoom.us/j/123",
      visibility: "batch", ...at(0, 18) }),
    mk({ title: "Two Sum — Assignment due", eventType: "assignment", courseId: "fs-react", batchId: "b1",
      visibility: "batch", ...at(2, 23, 59, 1) }),
    mk({ title: "React Fundamentals Quiz", eventType: "quiz", courseId: "fs-react", batchId: "b1",
      visibility: "batch", ...at(3, 11, 0, 1) }),
    mk({ title: "Mid-Term Exam", eventType: "exam", courseId: "fs-react", batchId: "b1",
      visibility: "course", ...at(7, 10, 0, 2) }),
    mk({ title: "Coding Assessment — Data Structures", eventType: "coding_assessment", courseId: "py-ds", batchId: "b2",
      trainerId: "Arjun Mehta", visibility: "batch", ...at(5, 14, 0, 2) }),
    mk({ title: "K8s Networking", eventType: "live_class", courseId: "devops", batchId: "b4",
      trainerId: "Sameer Iyer", meetingPlatform: "google_meet", meetingLink: "https://meet.google.com/abc",
      visibility: "batch", ...at(1, 20) }),
    mk({ title: "Portfolio Review", eventType: "live_class", courseId: "ui-ux", batchId: "b3",
      trainerId: "Neha Kapoor", meetingPlatform: "google_meet", meetingLink: "https://meet.google.com/xyz",
      visibility: "batch", ...at(4, 17) }),
    mk({ title: "Independence Day — Holiday", eventType: "holiday", visibility: "all", ...at(6, 0, 0, 24) }),
    mk({ title: "AI in Frontend — Webinar", eventType: "webinar", visibility: "all",
      meetingPlatform: "zoom", meetingLink: "https://zoom.us/j/999", ...at(8, 19) }),
    mk({ title: "Design Systems Workshop", eventType: "workshop", courseId: "ui-ux",
      visibility: "course", ...at(10, 15, 0, 3) }),
    mk({ title: "New Batch: FSR-2026-B starts", eventType: "batch", batchId: "b1", visibility: "all", ...at(14, 9, 0, 1) }),
    mk({ title: "Platform maintenance notice", eventType: "announcement", visibility: "all", ...at(-1, 12) }),
  ];
}

function load(): CalendarEvent[] {
  if (cache) return cache;
  if (typeof window === "undefined") { cache = seed(); return cache; }
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      const s = seed();
      localStorage.setItem(KEY, JSON.stringify(s));
      cache = s;
      return s;
    }
    cache = JSON.parse(raw) as CalendarEvent[];
    return cache;
  } catch {
    cache = seed();
    return cache;
  }
}

function persist() {
  if (typeof window !== "undefined") localStorage.setItem(KEY, JSON.stringify(cache ?? []));
  listeners.forEach((l) => l());
}

if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (e.key === KEY) {
      try { cache = e.newValue ? JSON.parse(e.newValue) : []; } catch { cache = []; }
      listeners.forEach((l) => l());
    }
  });
}

export const calendarStore = {
  getAll(): CalendarEvent[] { return load(); },
  subscribe(l: () => void) { listeners.add(l); return () => listeners.delete(l); },
  create(input: Omit<CalendarEvent, "id" | "createdAt" | "updatedAt" | "tenantId">) {
    const now = new Date().toISOString();
    const ev: CalendarEvent = { ...input, id: crypto.randomUUID(), tenantId: TENANT, createdAt: now, updatedAt: now };
    cache = [...load(), ev];
    persist();
    return ev;
  },
  update(id: string, patch: Partial<CalendarEvent>) {
    cache = load().map((e) => (e.id === id ? { ...e, ...patch, updatedAt: new Date().toISOString() } : e));
    persist();
  },
  remove(id: string) {
    cache = load().filter((e) => e.id !== id);
    persist();
  },
  reset() {
    cache = seed();
    persist();
  },
};

export function useCalendarEvents(): CalendarEvent[] {
  return useSyncExternalStore(
    (cb) => calendarStore.subscribe(cb),
    () => calendarStore.getAll(),
    () => calendarStore.getAll(),
  );
}
