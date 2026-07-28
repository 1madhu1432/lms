import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Star, Check, X, Trash2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/lms-ui";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { courses } from "@/data/mock";

export const Route = createFileRoute("/admin/reviews")({
  head: () => ({ meta: [
    { title: "Reviews — Admin" },
    { name: "description", content: "Moderate course reviews and ratings." },
    { property: "og:title", content: "Reviews" },
    { property: "og:description", content: "Admin review moderation." },
  ]}),
  component: R,
});

type Rev = { id: string; student: string; course: string; rating: number; body: string; date: string; status: "Pending" | "Approved" | "Rejected" };

function R() {
  const [rows, setRows] = useState<Rev[]>([
    { id: "r1", student: "Aarav Singh", course: "fs-react", rating: 5, body: "Best course I've taken. Priya is an amazing instructor!", date: "2026-07-18", status: "Pending" },
    { id: "r2", student: "Diya Patel", course: "py-ds", rating: 4, body: "Great content, would love more real-world projects.", date: "2026-07-17", status: "Approved" },
    { id: "r3", student: "Kabir Reddy", course: "ui-ux", rating: 2, body: "Too basic for my level.", date: "2026-07-15", status: "Pending" },
    { id: "r4", student: "Anaya Gupta", course: "fs-react", rating: 5, body: "Loved the live sessions.", date: "2026-07-10", status: "Approved" },
  ]);
  const [filter, setFilter] = useState("all");
  const shown = filter === "all" ? rows : rows.filter((r) => r.status.toLowerCase() === filter);
  const setStatus = (id: string, status: Rev["status"]) => { setRows(rows.map((r) => r.id === id ? { ...r, status } : r)); toast.success(`Marked ${status}`); };

  return (
    <div>
      <PageHeader title="Course Reviews" description="Moderate student reviews before they appear publicly." />
      <Card className="mb-4">
        <CardContent className="p-4">
          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>
      <div className="space-y-3">
        {shown.map((r) => (
          <Card key={r.id}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="font-medium">{r.student}</div>
                    <div className="text-xs text-muted-foreground">on {courses.find((c) => c.id === r.course)?.title}</div>
                    <Badge variant={r.status === "Approved" ? "default" : r.status === "Rejected" ? "outline" : "secondary"}>{r.status}</Badge>
                  </div>
                  <div className="flex items-center gap-1 mb-2">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className={`h-4 w-4 ${i < r.rating ? "fill-amber-500 text-amber-500" : "text-muted-foreground"}`} />
                    ))}
                    <span className="ml-2 text-xs text-muted-foreground">{r.date}</span>
                  </div>
                  <p className="text-sm">{r.body}</p>
                </div>
                <div className="flex gap-1">
                  <Button size="icon" variant="ghost" onClick={() => setStatus(r.id, "Approved")} aria-label="Approve"><Check className="h-4 w-4 text-emerald-600" /></Button>
                  <Button size="icon" variant="ghost" onClick={() => setStatus(r.id, "Rejected")} aria-label="Reject"><X className="h-4 w-4 text-destructive" /></Button>
                  <Button size="icon" variant="ghost" onClick={() => setRows(rows.filter((x) => x.id !== r.id))}><Trash2 className="h-4 w-4" /></Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
