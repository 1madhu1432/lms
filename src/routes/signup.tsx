import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { CheckCircle2, Copy } from "lucide-react";
import { AuthShell } from "@/components/auth-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { usersStore } from "@/features/_core/store";
import { hashPassword } from "@/features/auth/store";
import { GoogleSignInButton } from "@/components/google-signin-button";
import type { User } from "@/features/_core/types";

export const Route = createFileRoute("/signup")({
  head: () => ({
    meta: [
      { title: "Create account — Lumen LMS" },
      { name: "description", content: "Create your Lumen LMS account and start learning today." },
      { property: "og:title", content: "Create account — Lumen LMS" },
      { property: "og:description", content: "Start learning on Lumen LMS." },
    ],
  }),
  component: Signup,
});

const schema = z.object({
  first: z.string().trim().min(1, "First name required").max(40),
  last: z.string().trim().min(1, "Last name required").max(40),
  email: z.string().trim().email("Invalid email").max(255),
  password: z.string().min(8, "At least 8 characters").max(72),
});

function generateStudentId(): string {
  // Format: STU-YY-XXXXX (year + 5-char random)
  const year = new Date().getFullYear().toString().slice(-2);
  const existing = new Set(usersStore.getAll().map((u) => u.id));
  let id = "";
  do {
    const rand = Math.random().toString(36).slice(2, 7).toUpperCase();
    id = `STU-${year}-${rand}`;
  } while (existing.has(id));
  return id;
}

function Signup() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ first: "", last: "", email: "", password: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [created, setCreated] = useState<{ id: string; name: string; email: string } | null>(null);

  const onChange = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = schema.safeParse(form);
    if (!res.success) {
      const errs: Record<string, string> = {};
      res.error.issues.forEach((i) => { errs[i.path[0] as string] = i.message; });
      setErrors(errs);
      return;
    }
    const emailLc = form.email.trim().toLowerCase();
    if (usersStore.getAll().some((u) => u.email.toLowerCase() === emailLc)) {
      setErrors({ email: "An account with this email already exists." });
      return;
    }
    setErrors({});
    const id = generateStudentId();
    const name = `${form.first.trim()} ${form.last.trim()}`;
    const user: User = {
      id,
      tenantId: "lumen",
      name,
      email: emailLc,
      role: "student",
      passwordHash: hashPassword(form.password),
      status: "active",
      createdAt: new Date().toISOString(),
    };
    usersStore.add(user);
    setCreated({ id, name, email: emailLc });
    toast.success("Account created");
  };

  const copyId = async () => {
    if (!created) return;
    try {
      await navigator.clipboard.writeText(created.id);
      toast.success("Student ID copied");
    } catch {
      toast.error("Copy failed");
    }
  };

  if (created) {
    return (
      <AuthShell title="Registration complete" subtitle="Save your unique Student ID — you'll need it for support and payments.">
        <div className="space-y-5">
          <div className="flex items-center gap-3 rounded-lg border border-success/30 bg-success/5 p-4">
            <CheckCircle2 className="h-6 w-6 text-success shrink-0" />
            <div className="text-sm">
              <div className="font-medium">Welcome, {created.name}!</div>
              <div className="text-muted-foreground">Your account is ready.</div>
            </div>
          </div>

          <div className="rounded-lg border p-4">
            <div className="text-xs uppercase tracking-wide text-muted-foreground">Your Student ID</div>
            <div className="mt-1 flex items-center justify-between gap-2">
              <div className="font-mono text-xl font-semibold tracking-tight">{created.id}</div>
              <Button size="sm" variant="outline" onClick={copyId}>
                <Copy className="mr-1 h-3.5 w-3.5" /> Copy
              </Button>
            </div>
            <div className="mt-3 space-y-1 text-xs text-muted-foreground">
              <div><span className="text-foreground">Email:</span> {created.email}</div>
              <div><span className="text-foreground">Role:</span> Student</div>
            </div>
          </div>

          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" asChild>
              <Link to="/login">Go to login</Link>
            </Button>
            <Button className="flex-1" onClick={() => navigate({ to: "/student" })}>
              Continue to portal
            </Button>
          </div>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Create your account" subtitle="Start learning in less than a minute.">
      <form className="space-y-4" onSubmit={submit}>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label htmlFor="first">First name</Label>
            <Input id="first" value={form.first} onChange={onChange("first")} placeholder="Aditi" maxLength={40} />
            {errors.first && <p className="text-xs text-destructive">{errors.first}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="last">Last name</Label>
            <Input id="last" value={form.last} onChange={onChange("last")} placeholder="Rao" maxLength={40} />
            {errors.last && <p className="text-xs text-destructive">{errors.last}</p>}
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" value={form.email} onChange={onChange("email")} placeholder="you@example.com" maxLength={255} />
          {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input id="password" type="password" value={form.password} onChange={onChange("password")} placeholder="At least 8 characters" maxLength={72} />
          {errors.password && <p className="text-xs text-destructive">{errors.password}</p>}
        </div>
        <Button type="submit" className="w-full">Create account</Button>
      </form>
      <div className="relative py-3">
        <div className="absolute inset-0 flex items-center"><span className="w-full border-t" /></div>
        <div className="relative flex justify-center text-xs"><span className="bg-background px-2 text-muted-foreground">or</span></div>
      </div>
      <GoogleSignInButton label="Sign up with Google" />

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link to="/login" className="font-medium text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}
