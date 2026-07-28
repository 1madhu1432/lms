import { createFileRoute } from "@tanstack/react-router";
import { FileText, Download } from "lucide-react";
import { PageHeader } from "@/components/lms-ui";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { materials } from "@/data/mock";
import { Reveal } from "@/components/reveal";

export const Route = createFileRoute("/student/materials")({
  head: () => ({
    meta: [
      { title: "Materials — Student Portal" },
      { name: "description", content: "Course notes, slides, and downloadable resources." },
      { property: "og:title", content: "Materials" },
      { property: "og:description", content: "Download slides, handouts, and starter code." },
    ],
  }),
  component: MaterialsPage,
});

function MaterialsPage() {
  return (
    <div>
      <PageHeader title="Materials" description="Slides, PDFs, and starter files from your courses." />
      <Card>
        <CardContent className="p-0">
          <ul className="divide-y">
            {materials.map((m, i) => (
              <li key={m.id} className="group flex items-center justify-between gap-3 p-4 transition-colors duration-300 hover:bg-accent/40">
                <Reveal delay={i * 40} y={6} className="flex min-w-0 flex-1 items-center gap-3">
                  <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary/10 text-primary transition-transform duration-300 group-hover:scale-110">
                    <FileText className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium group-hover:text-primary">{m.name}</div>
                    <div className="text-xs text-muted-foreground">{m.type} · {m.size}</div>
                  </div>
                </Reveal>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-[10px]">Day {m.day}</Badge>
                  <Button size="sm" variant="outline"><Download className="mr-1 h-3.5 w-3.5" /> Download</Button>
                </div>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
