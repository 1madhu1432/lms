// Generic reactive localStorage store + one instance per entity.
// Auto-wipes and reseeds on SEED_VERSION mismatch (approved by the user).
import { useSyncExternalStore } from "react";
import type * as T from "./types";
import { buildSeed, SEED_VERSION, VERSION_KEY } from "./seed";

const seed = buildSeed();

function bootstrap() {
  if (typeof window === "undefined") return;
  try {
    const v = localStorage.getItem(VERSION_KEY);
    if (v === SEED_VERSION) return;
    // Wipe every lms_* key (including any legacy modules) so old shapes never leak in.
    Object.keys(localStorage)
      .filter((k) => k.startsWith("lms_") && k !== VERSION_KEY)
      .forEach((k) => localStorage.removeItem(k));

    localStorage.setItem("lms_users", JSON.stringify(seed.users));
    localStorage.setItem("lms_courses", JSON.stringify(seed.courses));
    localStorage.setItem("lms_batches", JSON.stringify(seed.batches));
    localStorage.setItem("lms_enrollments", JSON.stringify(seed.enrollments));
    localStorage.setItem("lms_payments", JSON.stringify(seed.payments));
    localStorage.setItem("lms_installments", JSON.stringify(seed.installments));
    localStorage.setItem("lms_live_classes", JSON.stringify(seed.liveClasses));
    localStorage.setItem("lms_assignments", JSON.stringify(seed.assignments));
    localStorage.setItem("lms_submissions", JSON.stringify([]));
    localStorage.setItem("lms_quizzes", JSON.stringify(seed.quizzes));
    localStorage.setItem("lms_attempts", JSON.stringify([]));
    localStorage.setItem("lms_attendance", JSON.stringify(seed.attendance));
    localStorage.setItem("lms_notifications", JSON.stringify(seed.notifications));
    localStorage.setItem(VERSION_KEY, SEED_VERSION);
  } catch (e) {
    console.error("seed bootstrap failed", e);
  }
}
bootstrap();

export function createStore<E extends { id: string }>(
  key: string,
  initial: () => E[],
) {
  const storageKey = `lms_${key}`;
  let cache: E[] | null = null;
  const listeners = new Set<() => void>();

  function load(): E[] {
    if (cache) return cache;
    if (typeof window === "undefined") {
      cache = initial();
      return cache;
    }
    try {
      const raw = localStorage.getItem(storageKey);
      if (!raw) {
        cache = initial();
        localStorage.setItem(storageKey, JSON.stringify(cache));
        return cache;
      }
      cache = JSON.parse(raw) as E[];
      return cache;
    } catch {
      cache = initial();
      return cache;
    }
  }

  function persist() {
    if (typeof window !== "undefined") {
      localStorage.setItem(storageKey, JSON.stringify(cache ?? []));
    }
    listeners.forEach((l) => l());
  }

  if (typeof window !== "undefined") {
    window.addEventListener("storage", (e) => {
      if (e.key === storageKey) {
        try {
          cache = e.newValue ? (JSON.parse(e.newValue) as E[]) : [];
        } catch {
          cache = [];
        }
        listeners.forEach((l) => l());
      }
    });
  }

  const subscribe = (l: () => void) => {
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  };

  return {
    getAll: () => load(),
    subscribe,
    setAll(next: E[]) {
      cache = next;
      persist();
    },
    add(item: E) {
      cache = [...load(), item];
      persist();
      return item;
    },
    update(id: string, patch: Partial<E>) {
      cache = load().map((x) => (x.id === id ? { ...x, ...patch } : x));
      persist();
    },
    remove(id: string) {
      cache = load().filter((x) => x.id !== id);
      persist();
    },
    useAll(): E[] {
      return useSyncExternalStore(
        subscribe,
        () => load(),
        () => load(),
      );
    },
  };
}

export const usersStore = createStore<T.User>("users", () => seed.users);
export const coursesStore = createStore<T.Course>("courses", () => seed.courses);
export const batchesStore = createStore<T.Batch>("batches", () => seed.batches);
export const enrollmentsStore = createStore<T.Enrollment>("enrollments", () => seed.enrollments);
export const paymentsStore = createStore<T.Payment>("payments", () => seed.payments);
export const installmentsStore = createStore<T.PaymentInstallment>("installments", () => seed.installments);
export const liveClassesStore = createStore<T.LiveClass>("live_classes", () => seed.liveClasses);
export const assignmentsStore = createStore<T.Assignment>("assignments", () => seed.assignments);
export const submissionsStore = createStore<T.AssignmentSubmission>("submissions", () => []);
export const quizzesStore = createStore<T.Quiz>("quizzes", () => seed.quizzes);
export const attemptsStore = createStore<T.QuizAttempt>("attempts", () => []);
export const attendanceStore = createStore<T.Attendance>("attendance", () => seed.attendance);
export const notificationsStore = createStore<T.NotificationItem>("notifications", () => seed.notifications);

export function resetAllData() {
  if (typeof window === "undefined") return;
  const fresh = buildSeed();
  usersStore.setAll(fresh.users);
  coursesStore.setAll(fresh.courses);
  batchesStore.setAll(fresh.batches);
  enrollmentsStore.setAll(fresh.enrollments);
  paymentsStore.setAll(fresh.payments);
  installmentsStore.setAll(fresh.installments);
  liveClassesStore.setAll(fresh.liveClasses);
  assignmentsStore.setAll(fresh.assignments);
  submissionsStore.setAll([]);
  quizzesStore.setAll(fresh.quizzes);
  attemptsStore.setAll([]);
  attendanceStore.setAll(fresh.attendance);
  notificationsStore.setAll(fresh.notifications);
  localStorage.setItem(VERSION_KEY, SEED_VERSION);
}
