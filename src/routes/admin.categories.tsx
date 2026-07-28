import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/lms-ui";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { courses } from "@/data/mock";

export const Route = createFileRoute("/admin/categories")({
  head: () => ({ meta: [
    { title: "Categories — Admin" },
    { name: "description", content: "Manage course categories." },
    { property: "og:title", content: "Categories" },
    { property: "og:description", content: "Admin category management." },
  ]}),
  component: C,
});

type Cat = { id: string; name: string; slug: string; description: string };

function C() {
  const seed: Cat[] = Array.from(new Set(courses.map((c) => c.category))).map((n, i) => ({
    id: `cat-${i}`, name: n, slug: n.toLowerCase().replace(/\s+/g, "-"),
    description: `${n} courses and learning paths.`,
  }));
  const [cats, setCats] = useState<Cat[]>(seed);
  const [name, setName] = useState("");
  const [editing, setEditing] = useState<string | null>(null);

  const add = () => {
    if (!name.trim()) return;
    setCats([...cats, { id: `cat-${Date.now()}`, name, slug: name.toLowerCase().replace(/\s+/g, "-"), description: "" }]);
    setName("");
  };
  const del = (id: string) => setCats(cats.filter((c) => c.id !== id));
  const rename = (id: string, v: string) => setCats(cats.map((c) => c.id === id ? { ...c, name: v, slug: v.toLowerCase().replace(/\s+/g, "-") } : c));

  return (
    <div>
      <PageHeader title="Course Categories" description="Organize the catalog by category." />
      <Card className="mb-4">
        <CardContent className="p-4 flex gap-2">
          <Input placeholder="New category name" value={name} onChange={(e) => setName(e.target.value)} />
          <Button onClick={add}><Plus className="mr-1 h-4 w-4" /> Add</Button>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Slug</TableHead>
                <TableHead>Courses</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {cats.map((c) => {
                const count = courses.filter((x) => x.category === c.name).length;
                const isEdit = editing === c.id;
                return (
                  <TableRow key={c.id}>
                    <TableCell>
                      {isEdit ? (
                        <Input value={c.name} onChange={(e) => rename(c.id, e.target.value)} onBlur={() => setEditing(null)} autoFocus />
                      ) : c.name}
                    </TableCell>
                    <TableCell className="text-muted-foreground">/{c.slug}</TableCell>
                    <TableCell><Badge variant="secondary">{count}</Badge></TableCell>
                    <TableCell className="text-right">
                      <Button size="icon" variant="ghost" onClick={() => setEditing(c.id)}><Pencil className="h-4 w-4" /></Button>
                      <Button size="icon" variant="ghost" onClick={() => del(c.id)}><Trash2 className="h-4 w-4" /></Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
