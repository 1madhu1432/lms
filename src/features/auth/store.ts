// Frontend-only demo auth session, backed by localStorage.
import { useSyncExternalStore } from "react";
import { usersStore } from "@/features/_core/store";
import type { Role, User } from "@/features/_core/types";

const SESSION_KEY = "lms_auth_session";
type Session = { userId: string } | null;

let cache: Session | undefined;
const listeners = new Set<() => void>();

function load(): Session {
  if (cache !== undefined) return cache;
  if (typeof window === "undefined") {
    cache = null;
    return null;
  }
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    cache = raw ? (JSON.parse(raw) as Session) : null;
    return cache;
  } catch {
    cache = null;
    return null;
  }
}

function persist() {
  if (typeof window !== "undefined") {
    if (cache) localStorage.setItem(SESSION_KEY, JSON.stringify(cache));
    else localStorage.removeItem(SESSION_KEY);
  }
  listeners.forEach((l) => l());
}

if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (e.key === SESSION_KEY) {
      try {
        cache = e.newValue ? (JSON.parse(e.newValue) as Session) : null;
      } catch {
        cache = null;
      }
      listeners.forEach((l) => l());
    }
  });
}

function hash(pw: string) {
  return `dh_${pw.split("").reverse().join("")}`;
}
export function verifyPassword(pw: string, h: string) {
  return hash(pw) === h;
}
export function hashPassword(pw: string) {
  return hash(pw);
}

export type LoginResult =
  | { ok: true; user: User }
  | { ok: false; error: string };

export function login(email: string, password: string): LoginResult {
  const users = usersStore.getAll();
  const user = users.find(
    (u) => u.email.toLowerCase() === email.trim().toLowerCase(),
  );
  if (!user) return { ok: false, error: "No account found with that email." };
  if (user.status !== "active") return { ok: false, error: "This account is inactive." };
  if (!verifyPassword(password, user.passwordHash)) {
    return { ok: false, error: "Incorrect password." };
  }
  cache = { userId: user.id };
  persist();
  return { ok: true, user };
}

export function loginAsGoogle(profile?: { email?: string; name?: string }): LoginResult {
  const email = (profile?.email ?? "google.user@gmail.com").trim().toLowerCase();
  const name = profile?.name ?? "Google User";
  const users = usersStore.getAll();
  let user = users.find((u) => u.email.toLowerCase() === email);
  if (!user) {
    const year = new Date().getFullYear().toString().slice(-2);
    const rand = Math.random().toString(36).slice(2, 7).toUpperCase();
    const id = `STU-${year}-${rand}`;
    user = {
      id,
      tenantId: "lumen",
      name,
      email,
      role: "student",
      passwordHash: hash(Math.random().toString(36)),
      status: "active",
      createdAt: new Date().toISOString(),
    };
    usersStore.add(user);
  }
  if (user.status !== "active") return { ok: false, error: "This account is inactive." };
  cache = { userId: user.id };
  persist();
  return { ok: true, user };
}

export function resetPassword(email: string, newPassword: string): { ok: true } | { ok: false; error: string } {
  const emailLc = email.trim().toLowerCase();
  const user = usersStore.getAll().find((u) => u.email.toLowerCase() === emailLc);
  if (!user) return { ok: false, error: "No account found with that email." };
  if (newPassword.length < 8) return { ok: false, error: "Password must be at least 8 characters." };
  usersStore.update(user.id, { passwordHash: hash(newPassword) });
  return { ok: true };
}

export function logout() {
  cache = null;
  persist();
}

export function useCurrentUser(): User | null {
  const session = useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => {
        listeners.delete(cb);
      };
    },
    () => load(),
    () => null,
  );
  const users = usersStore.useAll();
  if (!session) return null;
  return users.find((u) => u.id === session.userId) ?? null;
}

export const AUTH_HOME: Record<Role, string> = {
  admin: "/admin",
  trainer: "/trainer",
  student: "/student",
};
