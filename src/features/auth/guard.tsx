import { Navigate } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { AUTH_HOME, useCurrentUser } from "./store";
import type { Role } from "@/features/_core/types";

/**
 * Frontend-only route guard. Redirects unauthenticated users to /login and
 * mismatched-role users to their own portal home. Waits for hydration to
 * avoid an SSR flash before the localStorage session is available.
 */
export function RoleGuard({ role, children }: { role: Role; children: ReactNode }) {
  const user = useCurrentUser();
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);

  if (!hydrated) return null;
  if (!user) return <Navigate to="/login" />;
  if (user.role !== role) return <Navigate to={AUTH_HOME[user.role]} />;
  return <>{children}</>;
}
