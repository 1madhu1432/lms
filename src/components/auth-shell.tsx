import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { BrandLogo } from "@/components/brand-logo";

export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <div className="grid min-h-screen bg-background md:grid-cols-2">
      <div className="hidden flex-col justify-between bg-sidebar p-10 text-sidebar-foreground md:flex">
        <Link to="/" className="flex items-center gap-2">
          <BrandLogo className="h-9 w-9" />
          <span className="text-lg font-semibold">Gurukul Nest</span>
        </Link>
        <div>
          <div className="text-3xl font-semibold leading-tight">
            Everything you need to learn, teach, and grow.
          </div>
          <p className="mt-3 max-w-md text-sm text-sidebar-foreground/70">
            Live classes, coding assignments, quizzes, certificates, and rich analytics — designed for modern cohorts.
          </p>
          <div className="mt-8 grid grid-cols-3 gap-3 text-center text-sm">
            <div className="rounded-lg bg-sidebar-accent/40 p-3">
              <div className="text-xl font-semibold">4.8★</div>
              <div className="text-xs text-sidebar-foreground/60">Avg rating</div>
            </div>
            <div className="rounded-lg bg-sidebar-accent/40 p-3">
              <div className="text-xl font-semibold">6+</div>
              <div className="text-xs text-sidebar-foreground/60">Cohorts</div>
            </div>
            <div className="rounded-lg bg-sidebar-accent/40 p-3">
              <div className="text-xl font-semibold">4.5k</div>
              <div className="text-xs text-sidebar-foreground/60">Learners</div>
            </div>
          </div>
        </div>
        <div className="text-xs text-sidebar-foreground/60">© 2026 Lumen LMS · Frontend prototype</div>
      </div>
      <div className="flex items-center justify-center p-6 md:p-10">
        <div className="w-full max-w-sm">
          <Link to="/" className="mb-8 flex items-center gap-2 md:hidden">
            <BrandLogo className="h-8 w-8" />
            <span className="font-semibold">Gurukul Nest</span>
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </div>
  );
}
