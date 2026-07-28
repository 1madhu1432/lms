export type TrainerCredential = {
  trainerId: string;
  loginId: string;
  password: string;
  name: string;
  email: string;
  createdAt: string;
};

const KEY = "lumen.trainer.credentials";

export function loadCredentials(): TrainerCredential[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch {
    return [];
  }
}

export function saveCredential(cred: TrainerCredential) {
  const all = loadCredentials();
  localStorage.setItem(KEY, JSON.stringify([cred, ...all]));
}

export function findCredential(loginId: string, password: string) {
  return loadCredentials().find(
    (c) =>
      (c.loginId.toLowerCase() === loginId.toLowerCase() ||
        c.email.toLowerCase() === loginId.toLowerCase()) &&
      c.password === password,
  );
}

export function generateLoginId(name: string) {
  const slug = name.trim().toLowerCase().replace(/[^a-z]/g, "").slice(0, 6) || "trainer";
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `${slug}${suffix}`;
}

export function generatePassword() {
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
  let out = "";
  for (let i = 0; i < 10; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}
