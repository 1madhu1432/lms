import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { User, Bell, Lock, Camera, Copy, CheckCircle2, IdCard, ShieldCheck, Upload, FileText, Trash2, Eye } from "lucide-react";
import { RoleGuard } from "@/features/auth/guard";
import { useCurrentUser } from "@/features/auth/store";
import { usersStore } from "@/features/_core/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/profile")({
  head: () => ({
    meta: [
      { title: "Admin Profile — Lumen LMS" },
      { name: "description", content: "Manage your admin account, notifications, and security." },
      { property: "og:title", content: "Admin Profile — Lumen LMS" },
      { property: "og:description", content: "Manage your admin account." },
    ],
  }),
  component: () => (
    <RoleGuard role="admin">
      <AdminProfilePage />
    </RoleGuard>
  ),
});

function AdminProfilePage() {
  return <ProfileEditor role="admin" idLabel="Admin ID" fallbackInitials="AD" />;
}

export function ProfileEditor({
  role,
  idLabel,
  fallbackInitials,
}: {
  role: "admin" | "trainer";
  idLabel: string;
  fallbackInitials: string;
}) {
  const currentUser = useCurrentUser();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [bio, setBio] = useState("");
  const [location, setLocation] = useState("");
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>();
  const [idProof, setIdProof] = useState<NonNullable<ReturnType<typeof useCurrentUser>>["idProof"]>();
  const [idDocType, setIdDocType] = useState<string>("Aadhaar");
  const [notifEmail, setNotifEmail] = useState(true);
  const [notifPush, setNotifPush] = useState(true);
  const [notifSMS, setNotifSMS] = useState(false);
  const [copied, setCopied] = useState(false);
  const avatarInput = useRef<HTMLInputElement>(null);
  const idInput = useRef<HTMLInputElement>(null);

  const initials = useMemo(
    () =>
      name
        .split(" ")
        .map((n) => n[0])
        .filter(Boolean)
        .slice(0, 2)
        .join("")
        .toUpperCase() || fallbackInitials,
    [name, fallbackInitials],
  );

  useEffect(() => {
    if (currentUser) {
      setName(currentUser.name);
      setEmail(currentUser.email);
      setPhone(currentUser.phone || "");
      setBio(currentUser.bio || "");
      setLocation(currentUser.location || "");
      setAvatarUrl(currentUser.avatarUrl);
      setIdProof(currentUser.idProof);
      setIdDocType(currentUser.idProof?.docType || "Aadhaar");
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
    usersStore.update(currentUser.id, { name, email, phone, bio, location, avatarUrl });
    toast.success("Profile updated");
  };

  const readFile = (file: File, maxMB: number): Promise<string> =>
    new Promise((resolve, reject) => {
      if (file.size > maxMB * 1024 * 1024) {
        reject(new Error(`File must be under ${maxMB} MB`));
        return;
      }
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(new Error("Failed to read file"));
      reader.readAsDataURL(file);
    });

  const handleAvatarPick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readFile(file, 2);
      setAvatarUrl(dataUrl);
      usersStore.update(currentUser.id, { avatarUrl: dataUrl });
      toast.success("Photo updated");
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      e.target.value = "";
    }
  };

  const handleIdPick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isImg = file.type.startsWith("image/");
    const isPdf = file.type === "application/pdf";
    if (!isImg && !isPdf) {
      toast.error("Only image or PDF files allowed");
      e.target.value = "";
      return;
    }
    try {
      const dataUrl = await readFile(file, 5);
      const next = {
        name: file.name,
        type: file.type,
        dataUrl,
        uploadedAt: new Date().toISOString(),
        docType: idDocType,
      };
      setIdProof(next);
      usersStore.update(currentUser.id, { idProof: next });
      toast.success("ID copy uploaded");
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      e.target.value = "";
    }
  };

  const removeIdProof = () => {
    setIdProof(undefined);
    usersStore.update(currentUser.id, { idProof: undefined });
    toast.success("ID copy removed");
  };

  const viewIdProof = () => {
    if (!idProof) return;
    const w = window.open();
    if (!w) return;
    if (idProof.type === "application/pdf") {
      w.document.write(`<iframe src="${idProof.dataUrl}" style="border:0;width:100%;height:100vh"></iframe>`);
    } else {
      w.document.write(`<img src="${idProof.dataUrl}" style="max-width:100%" />`);
    }
  };

  const copyId = async () => {
    try {
      await navigator.clipboard.writeText(currentUser.id);
      setCopied(true);
      toast.success(`${idLabel} copied`);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Copy failed");
    }
  };

  const roleLabel = role.charAt(0).toUpperCase() + role.slice(1);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">My Profile</h1>
        <p className="text-sm text-muted-foreground">
          Manage your {roleLabel.toLowerCase()} account, notifications and security.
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
                {avatarUrl && <AvatarImage src={avatarUrl} alt={name} />}
                <AvatarFallback className="bg-primary/20 text-lg text-primary">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col gap-2">
                <input
                  ref={avatarInput}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleAvatarPick}
                />
                <Button variant="outline" size="sm" onClick={() => avatarInput.current?.click()}>
                  <Camera className="mr-1.5 h-3.5 w-3.5" />
                  Change photo
                </Button>
                <div className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                  <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                  {roleLabel} account
                </div>
              </div>
            </div>

            <Separator />

            <div className="rounded-lg border bg-muted/30 p-4">
              <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                <IdCard className="h-4 w-4 text-primary" />
                {idLabel}
              </div>
              <div className="mt-2 flex items-center justify-between gap-3">
                <div className="font-mono text-lg font-semibold tracking-tight">
                  {currentUser.id}
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={copyId}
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
                <Input id="loc" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="City, Country" />
              </div>
            </div>
            <div>
              <Label htmlFor="bio">Bio</Label>
              <Textarea id="bio" rows={3} value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Tell learners about your experience and expertise…" />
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
                <IdCard className="h-4 w-4" />
                ID Copy
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <Label htmlFor="doctype" className="text-xs">Document type</Label>
                <Select value={idDocType} onValueChange={setIdDocType}>
                  <SelectTrigger id="doctype">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Aadhaar">Aadhaar</SelectItem>
                    <SelectItem value="PAN">PAN</SelectItem>
                    <SelectItem value="Passport">Passport</SelectItem>
                    <SelectItem value="Driving License">Driving License</SelectItem>
                    <SelectItem value="Voter ID">Voter ID</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <input
                ref={idInput}
                type="file"
                accept="image/*,application/pdf"
                className="hidden"
                onChange={handleIdPick}
              />
              {idProof ? (
                <div className="space-y-2">
                  <div className="flex items-center gap-3 rounded-lg border bg-muted/30 p-3">
                    <FileText className="h-8 w-8 shrink-0 text-primary" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium">{idProof.name}</div>
                      <div className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
                        <Badge variant="secondary" className="text-[10px]">{idProof.docType || "ID"}</Badge>
                        <span>{new Date(idProof.uploadedAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <Button size="sm" variant="outline" onClick={viewIdProof}>
                      <Eye className="mr-1 h-3.5 w-3.5" /> View
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => idInput.current?.click()}>
                      <Upload className="mr-1 h-3.5 w-3.5" /> Replace
                    </Button>
                    <Button size="sm" variant="outline" onClick={removeIdProof} className="text-destructive">
                      <Trash2 className="mr-1 h-3.5 w-3.5" /> Remove
                    </Button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => idInput.current?.click()}
                  className="flex w-full flex-col items-center gap-2 rounded-lg border-2 border-dashed p-6 text-center text-sm text-muted-foreground transition hover:border-primary hover:bg-muted/30"
                >
                  <Upload className="h-6 w-6 text-primary" />
                  <div className="font-medium text-foreground">Upload ID copy</div>
                  <div className="text-xs">Image or PDF, up to 5 MB</div>
                </button>
              )}
            </CardContent>
          </Card>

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
                  <div className="text-xs text-muted-foreground">Platform & billing</div>
                </div>
                <Switch checked={notifEmail} onCheckedChange={setNotifEmail} />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-medium">Push</div>
                  <div className="text-xs text-muted-foreground">Ticket & class alerts</div>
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
