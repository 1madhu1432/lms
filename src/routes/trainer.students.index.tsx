import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/lms-ui";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Search, Eye, Mail } from "lucide-react";
import { students } from "@/data/mock";
import { MessageDialog } from "@/components/message-dialog";

export const Route = createFileRoute("/trainer/students/")({
  head: () => ({
    meta: [
      { title: "Students — Trainer" },
      { name: "description", content: "See student progress, attendance, and results across your courses." },
      { property: "og:title", content: "Students" },
      { property: "og:description", content: "Student roster." },
    ],
  }),
  component: SP,
});

function SP() {
  const [q, setQ] = useState("");
  const [msgTo, setMsgTo] = useState<{ name: string; email: string } | null>(null);
  const rows = useMemo(
    () => students.filter((s) => `${s.name} ${s.email} ${s.course}`.toLowerCase().includes(q.toLowerCase())),
    [q]
  );

  return (
    <div>
      <PageHeader title="Students" description="Course-wise progress, attendance, and grades." />
      <div className="mb-4 flex items-center gap-2">
        <div className="relative max-w-sm flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search students, email, course…" className="pl-9" />
        </div>
      </div>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student</TableHead>
                <TableHead>Course</TableHead>
                <TableHead className="w-64">Progress</TableHead>
                <TableHead>Attendance</TableHead>
                <TableHead>Grade</TableHead>
                <TableHead className="w-40 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((s) => (
                <TableRow key={s.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Avatar className="h-8 w-8"><AvatarFallback className="bg-primary/15 text-xs text-primary">{s.name.split(" ").map((n) => n[0]).join("")}</AvatarFallback></Avatar>
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium">{s.name}</div>
                        <div className="truncate text-xs text-muted-foreground">{s.email}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{s.course}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Progress value={s.progress} className="w-full" />
                      <span className="w-10 text-right text-xs">{s.progress}%</span>
                    </div>
                  </TableCell>
                  <TableCell>{s.attendance}%</TableCell>
                  <TableCell><Badge variant={s.grade.startsWith("A") ? "default" : "secondary"}>{s.grade}</Badge></TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button size="sm" variant="ghost" onClick={() => setMsgTo({ name: s.name, email: s.email })}>
                        <Mail className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="outline" asChild>
                        <Link to="/trainer/students/$studentId" params={{ studentId: s.id }}>
                          <Eye className="mr-1 h-4 w-4" /> View
                        </Link>
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      {msgTo && (
        <MessageDialog
          open={!!msgTo}
          onOpenChange={(o) => !o && setMsgTo(null)}
          to={msgTo}
          fromName="Trainer"
          fromRole="trainer"
        />
      )}
    </div>
  );
}
