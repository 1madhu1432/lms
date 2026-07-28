import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { CheckCircle2 } from "lucide-react";
import { AuthShell } from "@/components/auth-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { resetPassword } from "@/features/auth/store";
import { usersStore } from "@/features/_core/store";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({
    meta: [
      { title: "Reset password — Lumen LMS" },
      { name: "description", content: "Reset your Lumen LMS password." },
      { property: "og:title", content: "Reset password — Lumen LMS" },
      { property: "og:description", content: "Reset your password." },
    ],
  }),
  component: Forgot,
});

function Forgot() {
  const [step, setStep] = useState<"email" | "reset" | "done">("email");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);

  const requestReset = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const found = usersStore.getAll().some((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!found) { setError("No account found with that email."); return; }
    toast.success("Reset link sent (demo — enter new password below)");
    setStep("reset");
  };

  const submitReset = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password !== confirm) { setError("Passwords don't match."); return; }
    const res = resetPassword(email, password);
    if (!res.ok) { setError(res.error); return; }
    toast.success("Password updated");
    setStep("done");
  };

  if (step === "done") {
    return (
      <AuthShell title="Password reset" subtitle="You can now sign in with your new password.">
        <div className="flex items-center gap-3 rounded-lg border border-success/30 bg-success/5 p-4 mb-4">
          <CheckCircle2 className="h-6 w-6 text-success" />
          <div className="text-sm">Password updated for <span className="font-medium">{email}</span></div>
        </div>
        <Button asChild className="w-full"><Link to="/login">Back to sign in</Link></Button>
      </AuthShell>
    );
  }

  if (step === "reset") {
    return (
      <AuthShell title="Set a new password" subtitle={`For ${email}`}>
        <form className="space-y-4" onSubmit={submitReset}>
          <div className="space-y-2">
            <Label htmlFor="pw">New password</Label>
            <Input id="pw" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="pw2">Confirm password</Label>
            <Input id="pw2" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
          </div>
          {error && <p className="text-xs text-destructive">{error}</p>}
          <Button className="w-full" type="submit">Update password</Button>
        </form>
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Reset your password" subtitle="Enter your email and we'll send you a reset link.">
      <form className="space-y-4" onSubmit={requestReset}>
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        {error && <p className="text-xs text-destructive">{error}</p>}
        <Button className="w-full" type="submit">Send reset link</Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Remembered it?{" "}
        <Link to="/login" className="font-medium text-primary hover:underline">
          Back to sign in
        </Link>
      </p>
    </AuthShell>
  );
}
