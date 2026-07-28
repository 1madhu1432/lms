import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { User, Bell, Lock, Camera, Copy, CheckCircle2, IdCard } from "lucide-react";
import { useCurrentUser } from "@/features/auth/store";
import { usersStore } from "@/features/_core/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/student/profile")({
  head: () => ({
    meta: [
      { title: "My Profile — Lumen LMS" },
      { name: "description", content: "Manage your account, notifications, and password." },
      { property: "og:title", content: "Profile — Lumen LMS" },
      { property: "og:description", content: "Manage your account settings." },
    ],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  const currentUser = useCurrentUser();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [bio, setBio] = useState("");
  const [notifEmail, setNotifEmail] = useState(true);
  const [notifPush, setNotifPush] = useState(true);
  const [notifSMS, setNotifSMS] = useState(false);
  const [copied, setCopied] = useState(false);

  const initials = useMemo(() => {
    return name
      .split(" ")
      .map((n) => n[0])
      .filter(Boolean)
      .slice(0, 2)
      .join("")
      .toUpperCase() || "ST";
  }, [name]);

  useEffect(() => {
    if (currentUser) {
      setName(currentUser.name);
      setEmail(currentUser.email);
      setPhone(currentUser.phone || "+91 98765 43210");
      setBio("");
    }
  }, [currentUser]);

  if (!currentUser) {
    return (
      <div className="flex h-96 items-center justify-center text-muted-foreground">
        Loading profile…
      </div>
    );
  }

  const handleSave = () => {
    if (!name.trim() || !email.trim()) {
      toast.error("Name and email are required");
      return;
    }
    usersStore.update(currentUser.id, { name, email });
    toast.success("Profile updated");
  };

  const copyStudentId = async () => {
    try {
      await navigator.clipboard.writeText(currentUser.id);
      setCopied(true);
      toast.success("Student ID copied");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Copy failed");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">My Profile</h1>
        <p className="text-sm text-muted-foreground">
          Manage your account, notifications and security.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-4 w-4" />
              Personal Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="flex items-center gap-4">
              <Avatar className="h-20 w-20">
                <AvatarFallback className="bg-primary/20 text-lg text-primary">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <Button variant="outline" size="sm">
                <Camera className="mr-1.5 h-3.5 w-3.5" />
                Change photo
              </Button>
            </div>

            <Separator />

            <div className="rounded-lg border bg-muted/30 p-4">
              <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                <IdCard className="h-4 w-4 text-primary" />
                Student ID
              </div>
              <div className="mt-2 flex items-center justify-between gap-3">
                <div className="font-mono text-lg font-semibold tracking-tight">
                  {currentUser.id}
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={copyStudentId}
                  className={cn("shrink-0", copied && "border-success text-success")}
                >
                  {copied ? (
                    <>
                      <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="mr-1.5 h-3.5 w-3.5" /> Copy
                    </>
                  )}
                </Button>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                Use this ID for support tickets, payments, and certificates.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="name">Full name</Label>
                <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div>
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div>
                <Label htmlFor="phone">Phone</Label>
                <Input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
              </div>
              <div>
                <Label htmlFor="loc">Location</Label>
                <Input id="loc" defaultValue="Bengaluru, India" />
              </div>
            </div>
            <div>
              <Label htmlFor="bio">Bio</Label>
              <Textarea id="bio" rows={3} value={bio} onChange={(e) => setBio(e.target.value)} />
            </div>
            <div className="flex justify-end">
              <Button onClick={handleSave}>Save changes</Button>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-4 w-4" />
                Notifications
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-medium">Email</div>
                  <div className="text-xs text-muted-foreground">Course, assignment & billing</div>
                </div>
                <Switch checked={notifEmail} onCheckedChange={setNotifEmail} />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-medium">Push</div>
                  <div className="text-xs text-muted-foreground">Live class reminders</div>
                </div>
                <Switch checked={notifPush} onCheckedChange={setNotifPush} />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-medium">SMS</div>
                  <div className="text-xs text-muted-foreground">Critical alerts only</div>
                </div>
                <Switch checked={notifSMS} onCheckedChange={setNotifSMS} />
              </div>
              <Button variant="outline" size="sm" className="w-full" onClick={() => toast.success("Preferences saved")}>
                Save preferences
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lock className="h-4 w-4" />
                Password
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <Label htmlFor="cur" className="text-xs">Current</Label>
                <Input id="cur" type="password" />
              </div>
              <div>
                <Label htmlFor="new" className="text-xs">New</Label>
                <Input id="new" type="password" />
              </div>
              <div>
                <Label htmlFor="conf" className="text-xs">Confirm</Label>
                <Input id="conf" type="password" />
              </div>
              <Button size="sm" className="w-full" onClick={() => toast.success("Password updated")}>
                Update password
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
