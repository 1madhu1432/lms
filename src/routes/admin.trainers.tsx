import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  Plus, Star, Search, Download, Eye, Mail, BookOpen, Users, DollarSign, TrendingUp, Award, Copy, KeyRound, Pencil, Trash2,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageHeader, StatCard } from "@/components/lms-ui";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { trainers, courses } from "@/data/mock";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { toast } from "sonner";
import { AdminActionDialog } from "@/components/admin-action-dialog";
import { saveCredential, generateLoginId, generatePassword, type TrainerCredential } from "@/lib/trainer-credentials";


type T = (typeof trainers)[number];

export const Route = createFileRoute("/admin/trainers")({
  head: () => ({
    meta: [
      { title: "Trainers — Admin" },
      { name: "description", content: "Manage trainers, assign courses, and review performance." },
      { property: "og:title", content: "Trainers — Admin" },
      { property: "og:description", content: "Trainer management & analytics." },
    ],
  }),
  component: TrainersPage,
});

function seed(str: string, n = 8, min = 40, max = 100) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return Array.from({ length: n }, () => {
    h = (h * 1664525 + 1013904223) >>> 0;
    return min + (h % (max - min));
  });
}

function TrainersPage() {
  const [q, setQ] = useState("");
  const [ratingFilter, setRatingFilter] = useState("all");
  const [selected, setSelected] = useState<T | null>(null);
  const [rows, setRows] = useState(trainers.map((trainer) => ({ ...trainer })));
  const [addOpen, setAddOpen] = useState(false);
  const [editing, setEditing] = useState<T | null>(null);
  const [form, setForm] = useState({ name: "", email: "", courses: "0", students: "0", rating: "4.5" });
  const [issuedCred, setIssuedCred] = useState<TrainerCredential | null>(null);

  const filtered = useMemo(() => {
    return rows.filter((t) => {
      if (q && !`${t.name} ${t.email}`.toLowerCase().includes(q.toLowerCase())) return false;
      if (ratingFilter === "4.8+" && t.rating < 4.8) return false;
      if (ratingFilter === "4.5-4.8" && (t.rating < 4.5 || t.rating >= 4.8)) return false;
      return true;
    });
  }, [q, ratingFilter, rows]);

  const totalStudents = rows.reduce((a, b) => a + b.students, 0);
  const totalCourses = rows.reduce((a, b) => a + b.courses, 0);
  const avgRating = (rows.reduce((a, b) => a + b.rating, 0) / rows.length).toFixed(2);
  const exportCSV = () => {
    const csv = [["Name", "Email", "Courses", "Students", "Rating"], ...filtered.map((trainer) => [trainer.name, trainer.email, trainer.courses, trainer.students, trainer.rating])].map((row) => row.join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "trainers.csv";
    anchor.click();
    URL.revokeObjectURL(url);
    toast.success("Trainers exported");
  };
  const addTrainer = () => {
    if (!form.name.trim() || !form.email.trim()) return toast.error("Trainer name and email are required");
    const trainerId = `t-${Date.now()}`;
    const cred: TrainerCredential = {
      trainerId,
      loginId: generateLoginId(form.name),
      password: generatePassword(),
      name: form.name,
      email: form.email,
      createdAt: new Date().toISOString(),
    };
    saveCredential(cred);
    setRows([{ id: trainerId, name: form.name, email: form.email, courses: Number(form.courses) || 0, students: Number(form.students) || 0, rating: Number(form.rating) || 0 }, ...rows]);
    setForm({ name: "", email: "", courses: "0", students: "0", rating: "4.5" });
    setAddOpen(false);
    setIssuedCred(cred);
    toast.success("Trainer created — share the login credentials");
  };
  const openEdit = (t: T) => {
    setEditing(t);
    setForm({ name: t.name, email: t.email, courses: String(t.courses), students: String(t.students), rating: String(t.rating) });
  };
  const saveEdit = () => {
    if (!editing) return;
    if (!form.name.trim() || !form.email.trim()) return toast.error("Trainer name and email are required");
    setRows(rows.map((r) => r.id === editing.id ? { ...r, name: form.name, email: form.email, courses: Number(form.courses) || 0, students: Number(form.students) || 0, rating: Number(form.rating) || 0 } : r));
    setEditing(null);
    toast.success("Trainer updated");
  };
  const deleteTrainer = (t: T) => {
    if (!confirm(`Remove ${t.name}?`)) return;
    setRows(rows.filter((r) => r.id !== t.id));
    toast.success("Trainer removed");
  };

  return (
    <div>
      <PageHeader
        title="Trainers"
        description="Onboard, assign, and review trainer performance."
        actions={<Button size="sm" onClick={() => setAddOpen(true)}><Plus className="mr-1 h-4 w-4" /> Add Trainer</Button>}
      />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Trainers" value={rows.length} icon={Users} tone="primary" hint="Active this month" />
        <StatCard label="Courses Delivered" value={totalCourses} icon={BookOpen} tone="chart-3" hint="Across all trainers" />
        <StatCard label="Learners Impacted" value={totalStudents.toLocaleString()} icon={TrendingUp} tone="chart-5" hint="Enrollment total" />
        <StatCard label="Avg. Rating" value={avgRating} icon={Award} tone="success" hint="Out of 5.0" />
      </div>

      <Card className="mt-6">
        <CardHeader>
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <CardTitle>Directory</CardTitle>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input placeholder="Search trainers…" value={q} onChange={(e) => setQ(e.target.value)} className="w-56 pl-8" />
              </div>
              <Select value={ratingFilter} onValueChange={setRatingFilter}>
                <SelectTrigger className="w-36"><SelectValue placeholder="Rating" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All ratings</SelectItem>
                  <SelectItem value="4.8+">4.8 & above</SelectItem>
                  <SelectItem value="4.5-4.8">4.5 – 4.8</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" size="sm" onClick={exportCSV}><Download className="mr-1 h-4 w-4" /> Export</Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Trainer</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Courses</TableHead>
                <TableHead>Students</TableHead>
                <TableHead>Rating</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((t) => (
                <TableRow key={t.id} className="cursor-pointer hover:bg-muted/40" onClick={() => setSelected(t)}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Avatar className="h-8 w-8"><AvatarFallback className="bg-primary/15 text-xs text-primary">{t.name.split(" ").map((n) => n[0]).join("")}</AvatarFallback></Avatar>
                      <span className="font-medium">{t.name}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{t.email}</TableCell>
                  <TableCell>{t.courses}</TableCell>
                  <TableCell>{t.students.toLocaleString()}</TableCell>
                  <TableCell><span className="inline-flex items-center gap-1"><Star className="h-3 w-3 fill-warning text-warning" /> {t.rating}</span></TableCell>
                  <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                    <Button size="icon" variant="ghost" aria-label="View" onClick={() => setSelected(t)}>
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button size="icon" variant="ghost" aria-label="Edit" onClick={() => openEdit(t)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button size="icon" variant="ghost" aria-label="Delete" onClick={() => deleteTrainer(t)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow><TableCell colSpan={6} className="py-12 text-center text-sm text-muted-foreground">No trainers match your filters.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <TrainerDrawer trainer={selected} onClose={() => setSelected(null)} />
      <AdminActionDialog
        open={addOpen}
        onOpenChange={setAddOpen}
        title="Add trainer"
        description="Create a new instructor profile for the admin directory."
        submitLabel="Add Trainer"
        fields={[
          { name: "name", label: "Name" },
          { name: "email", label: "Email" },
          { name: "courses", label: "Courses", type: "number" },
          { name: "students", label: "Students", type: "number" },
          { name: "rating", label: "Rating", type: "number" },
        ]}
        values={form}
        onValueChange={(name, value) => setForm({ ...form, [name]: value })}
        onSubmit={addTrainer}
      />

      <AdminActionDialog
        open={!!editing}
        onOpenChange={(o) => !o && setEditing(null)}
        title="Edit trainer"
        description={editing ? `Update details for ${editing.name}.` : ""}
        submitLabel="Save changes"
        fields={[
          { name: "name", label: "Name" },
          { name: "email", label: "Email" },
          { name: "courses", label: "Courses", type: "number" },
          { name: "students", label: "Students", type: "number" },
          { name: "rating", label: "Rating", type: "number" },
        ]}
        values={form}
        onValueChange={(name, value) => setForm({ ...form, [name]: value })}
        onSubmit={saveEdit}
      />

      <Dialog open={!!issuedCred} onOpenChange={(o) => !o && setIssuedCred(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><KeyRound className="h-4 w-4" /> Trainer credentials</DialogTitle>
            <DialogDescription>
              Share these credentials with <span className="font-medium">{issuedCred?.name}</span>. They can sign in at the login page. This is shown once — copy it now.
            </DialogDescription>
          </DialogHeader>
          {issuedCred && (
            <div className="space-y-3">
              <CredRow label="Login ID" value={issuedCred.loginId} />
              <CredRow label="Password" value={issuedCred.password} />
              <CredRow label="Email" value={issuedCred.email} />
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              if (!issuedCred) return;
              navigator.clipboard.writeText(`Login ID: ${issuedCred.loginId}\nPassword: ${issuedCred.password}\nEmail: ${issuedCred.email}`);
              toast.success("Credentials copied");
            }}><Copy className="mr-1 h-4 w-4" /> Copy all</Button>
            <Button onClick={() => setIssuedCred(null)}>Done</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function CredRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between rounded-md border bg-muted/30 px-3 py-2 text-sm">
      <div>
        <div className="text-xs text-muted-foreground">{label}</div>
        <div className="font-mono">{value}</div>
      </div>
      <Button size="sm" variant="ghost" onClick={() => { navigator.clipboard.writeText(value); toast.success(`${label} copied`); }}>
        <Copy className="h-3.5 w-3.5" />
      </Button>
    </div>
  );
}

function TrainerDrawer({ trainer, onClose }: { trainer: T | null; onClose: () => void }) {
  const data = useMemo(() => {
    if (!trainer) return null;
    const s = seed(trainer.id, 8, 20, 100);
    const assigned = courses.filter((c) => c.trainer === trainer.name);
    return {
      assigned,
      monthly: Array.from({ length: 6 }, (_, i) => ({ m: ["Feb","Mar","Apr","May","Jun","Jul"][i], enrollments: 20 + (s[i] % 60), revenue: 2000 + (s[(i+1)%8] * 80) })),
      ratingBreakdown: [5,4,3,2,1].map((star, i) => ({ star: `${star}★`, count: 5 + (s[i] * 3) % 60 })),
      engagement: Array.from({ length: 8 }, (_, i) => ({ w: `W${i+1}`, hours: 5 + (s[i] % 15) })),
      revenue: (trainer.students * 350).toLocaleString(),
    };
  }, [trainer]);

  return (
    <Sheet open={!!trainer} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-2xl">
        {trainer && data && (
          <>
            <SheetHeader>
              <div className="flex items-center gap-3">
                <Avatar className="h-12 w-12"><AvatarFallback className="bg-primary/15 text-primary">{trainer.name.split(" ").map((n) => n[0]).join("")}</AvatarFallback></Avatar>
                <div className="min-w-0">
                  <SheetTitle>{trainer.name}</SheetTitle>
                  <SheetDescription>{trainer.email}</SheetDescription>
                </div>
              </div>
            </SheetHeader>

            <div className="mt-6 grid grid-cols-4 gap-3">
              <MiniKPI label="Courses" value={trainer.courses} icon={BookOpen} />
              <MiniKPI label="Students" value={trainer.students.toLocaleString()} icon={Users} />
              <MiniKPI label="Rating" value={trainer.rating} icon={Star} />
              <MiniKPI label="Revenue" value={`$${data.revenue}`} icon={DollarSign} />
            </div>

            <div className="mt-6 space-y-6">
              <Section title="Assigned Courses">
                {data.assigned.length === 0 ? (
                  <div className="rounded-lg border py-6 text-center text-sm text-muted-foreground">No courses assigned yet.</div>
                ) : (
                  <div className="space-y-2">
                    {data.assigned.map((c) => (
                      <div key={c.id} className="flex items-center gap-3 rounded-lg border p-3">
                        <img src={c.image} alt="" className="h-10 w-14 rounded object-cover" />
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-sm font-medium">{c.title}</div>
                          <div className="text-xs text-muted-foreground">{c.category} • {c.duration}</div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-semibold">{c.students.toLocaleString()}</div>
                          <div className="text-xs text-muted-foreground flex items-center justify-end gap-1"><Star className="h-3 w-3 fill-warning text-warning" /> {c.rating}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Section>

              <Section title="Monthly Enrollments & Revenue">
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={data.monthly}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                    <XAxis dataKey="m" stroke="var(--color-muted-foreground)" fontSize={12} />
                    <YAxis stroke="var(--color-muted-foreground)" fontSize={12} />
                    <Tooltip contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 8 }} />
                    <Bar dataKey="enrollments" fill="var(--color-primary)" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </Section>

              <Section title="Rating Distribution">
                <ResponsiveContainer width="100%" height={160}>
                  <BarChart data={data.ratingBreakdown} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                    <XAxis type="number" stroke="var(--color-muted-foreground)" fontSize={12} />
                    <YAxis type="category" dataKey="star" stroke="var(--color-muted-foreground)" fontSize={12} width={40} />
                    <Tooltip contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 8 }} />
                    <Bar dataKey="count" fill="var(--color-chart-3)" radius={[0, 6, 6, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </Section>

              <Section title="Teaching Hours (8w)">
                <ResponsiveContainer width="100%" height={160}>
                  <AreaChart data={data.engagement}>
                    <defs>
                      <linearGradient id="teg" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="var(--color-primary)" stopOpacity={0.4} />
                        <stop offset="100%" stopColor="var(--color-primary)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                    <XAxis dataKey="w" stroke="var(--color-muted-foreground)" fontSize={12} />
                    <YAxis stroke="var(--color-muted-foreground)" fontSize={12} />
                    <Tooltip contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 8 }} />
                    <Area type="monotone" dataKey="hours" stroke="var(--color-primary)" strokeWidth={2} fill="url(#teg)" />
                  </AreaChart>
                </ResponsiveContainer>
              </Section>

              <Section title="Performance Highlights">
                <div className="space-y-2">
                  <Row label="Course completion rate" value={72 + (trainer.rating * 3)} />
                  <Row label="Student satisfaction" value={trainer.rating * 20} />
                  <Row label="On-time delivery" value={88} />
                </div>
              </Section>

              <div className="flex gap-2 pt-2">
                <Button className="flex-1" onClick={() => toast.success(`Message sent to ${trainer.name}`)}><Mail className="mr-1 h-4 w-4" /> Message</Button>
                <Button variant="outline" className="flex-1" onClick={() => toast.success(`Course assignment opened for ${trainer.name}`)}>Assign Courses</Button>
                <Button variant="outline" className="flex-1" onClick={() => toast.success(`${trainer.name} rewarded`)}><Award className="mr-1 h-4 w-4" /> Reward</Button>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

function Row({ label, value }: { label: string; value: number }) {
  const v = Math.min(100, Math.round(value));
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-medium">{v}%</span>
      </div>
      <Progress value={v} className="h-1.5" />
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-2 text-sm font-semibold">{title}</div>
      {children}
    </div>
  );
}

function MiniKPI({ label, value, icon: Icon }: { label: string; value: React.ReactNode; icon?: any }) {
  return (
    <div className="rounded-lg border p-3">
      <div className="flex items-center gap-1 text-xs text-muted-foreground">
        {Icon && <Icon className="h-3 w-3" />}
        {label}
      </div>
      <div className="mt-1 text-lg font-semibold">{value}</div>
    </div>
  );
}
