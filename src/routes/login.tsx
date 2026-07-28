import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { AuthShell } from "@/components/auth-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { AUTH_HOME, login } from "@/features/auth/store";
import { GoogleSignInButton } from "@/components/google-signin-button";

const demo = [
  { role: "admin" as const, email: "admin@lms.dev", password: "admin123", label: "Admin" },
  { role: "trainer" as const, email: "trainer@lms.dev", password: "trainer123", label: "Trainer" },
  { role: "student" as const, email: "student@lms.dev", password: "student123", label: "Student" },
];

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in — Lumen LMS" },
      { name: "description", content: "Sign in to your Lumen LMS account." },
      { property: "og:title", content: "Sign in — Lumen LMS" },
      { property: "og:description", content: "Sign in to Lumen LMS." },
    ],
  }),
  component: Login,
});

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = login(email, password);
    if (!res.ok) {
      setError(res.error);
      toast.error(res.error);
      return;
    }
    toast.success(`Welcome, ${res.user.name}`);
    navigate({ to: AUTH_HOME[res.user.role] });
  };

  const useDemo = (d: (typeof demo)[number]) => {
    setEmail(d.email);
    setPassword(d.password);
    const res = login(d.email, d.password);
    if (!res.ok) {
      setError(res.error);
      toast.error(res.error);
      return;
    }
    toast.success(`Signed in as ${res.user.name}`);
    navigate({ to: AUTH_HOME[res.user.role] });
  };

  return (
    <AuthShell title="Welcome back" subtitle="Sign in to continue your learning journey.">
      <form className="space-y-4" onSubmit={submit}>
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email" type="email" placeholder="you@example.com"
            value={email} onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            <Link to="/forgot-password" className="text-xs text-primary hover:underline">
              Forgot password?
            </Link>
          </div>
          <Input
            id="password" type="password" placeholder="••••••••"
            value={password} onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        {error && <p className="text-xs text-destructive">{error}</p>}
        <Button className="w-full" type="submit">Sign in</Button>

        <div className="relative py-1">
          <div className="absolute inset-0 flex items-center"><span className="w-full border-t" /></div>
          <div className="relative flex justify-center text-xs"><span className="bg-background px-2 text-muted-foreground">or</span></div>
        </div>
        <GoogleSignInButton />


        <div className="pt-2">
          <p className="mb-2 text-center text-xs text-muted-foreground">Or try a demo account</p>
          <div className="grid grid-cols-3 gap-2">
            {demo.map((d) => (
              <Button key={d.role} type="button" variant="outline" onClick={() => useDemo(d)}>
                {d.label}
              </Button>
            ))}
          </div>
          <p className="mt-3 text-center text-[11px] leading-relaxed text-muted-foreground">
            admin@lms.dev / admin123 · trainer@lms.dev / trainer123 · student@lms.dev / student123
          </p>
        </div>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        New student?{" "}
        <Link to="/signup" className="font-medium text-primary hover:underline">
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}
