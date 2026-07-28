import { useEffect, useMemo, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Download, X, Maximize2, Minimize2, ChevronLeft, ChevronRight,
  FileText, Presentation, FileCode, Image as ImageIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type PreviewMaterial = {
  id: string;
  name: string;
  type: string; // PDF | PPT | Source | DOC | Image
  size: string;
  day?: number;
};

const typeIcon: Record<string, typeof FileText> = {
  PDF: FileText,
  PPT: Presentation,
  Source: FileCode,
  DOC: FileText,
  Image: ImageIcon,
};

const typeAccent: Record<string, string> = {
  PDF: "bg-red-500/10 text-red-600 dark:text-red-400",
  PPT: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
  Source: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  DOC: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  Image: "bg-purple-500/10 text-purple-600 dark:text-purple-400",
};

function generatePages(name: string, count: number) {
  return Array.from({ length: count }, (_, i) => ({
    n: i + 1,
    title: i === 0 ? name.replace(/\.[a-z]+$/i, "") : `Section ${i + 1}`,
    body:
      i === 0
        ? "This is a demo rendering of the document. In production the real file would be shown via an embedded PDF/slide viewer."
        : "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Curabitur ac urna sit amet augue faucibus lacinia. Praesent id fermentum lacus.",
    bullets: [
      "Key concept overview",
      "Illustrated example",
      "Common pitfalls to avoid",
      "Exercise / recap",
    ].slice(0, 2 + (i % 3)),
  }));
}

export function MaterialPreviewDialog({
  material,
  onClose,
  onDownload,
}: {
  material: PreviewMaterial | null;
  onClose: () => void;
  onDownload: (m: PreviewMaterial) => void;
}) {
  const [fullscreen, setFullscreen] = useState(false);
  const [page, setPage] = useState(1);

  const totalPages = useMemo(() => {
    if (!material) return 1;
    if (material.type === "PDF") return 6;
    if (material.type === "PPT") return 8;
    return 1;
  }, [material]);

  useEffect(() => {
    setPage(1);
    setFullscreen(false);
  }, [material?.id]);

  if (!material) return null;
  const Icon = typeIcon[material.type] ?? FileText;
  const accent = typeAccent[material.type] ?? "bg-primary/10 text-primary";
  const pages = generatePages(material.name, totalPages);
  const current = pages[page - 1];

  return (
    <Dialog open={!!material} onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        className={cn(
          "gap-0 overflow-hidden p-0",
          fullscreen
            ? "h-screen max-h-screen w-screen max-w-none rounded-none sm:rounded-none"
            : "max-h-[90vh] max-w-5xl",
        )}
      >
        {/* Custom header (also replaces default close button) */}
        <DialogHeader className="flex-row items-start justify-between space-y-0 border-b bg-muted/40 p-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-lg", accent)}>
              <Icon className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <DialogTitle className="truncate text-base">{material.name}</DialogTitle>
              <DialogDescription className="mt-0.5 flex flex-wrap items-center gap-2 text-xs">
                <Badge variant="secondary">{material.type}</Badge>
                <span>{material.size}</span>
                {material.day != null && <span>· Day {material.day}</span>}
              </DialogDescription>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <Button
              size="icon"
              variant="ghost"
              aria-label={fullscreen ? "Exit fullscreen" : "Enter fullscreen"}
              onClick={() => setFullscreen((f) => !f)}
            >
              {fullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </Button>
            <Button
              size="icon"
              variant="ghost"
              aria-label="Download"
              onClick={() => onDownload(material)}
            >
              <Download className="h-4 w-4" />
            </Button>
            <Button size="icon" variant="ghost" aria-label="Close" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>

        {/* Body */}
        <div className={cn("overflow-auto bg-muted/30 p-6", fullscreen ? "flex-1" : "max-h-[65vh]")}>
          {material.type === "PDF" && (
            <div className="mx-auto max-w-3xl">
              <div className="rounded-md bg-white p-10 text-slate-900 shadow-lg ring-1 ring-slate-200 [aspect-ratio:8.5/11]">
                <div className="mb-6 border-b pb-3 text-xs uppercase tracking-wider text-slate-500">
                  {material.name} · Page {page} of {totalPages}
                </div>
                <h2 className="mb-4 text-2xl font-semibold">{current.title}</h2>
                <p className="mb-4 text-sm leading-relaxed text-slate-700">{current.body}</p>
                <ul className="ml-5 list-disc space-y-1.5 text-sm text-slate-700">
                  {current.bullets.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {material.type === "PPT" && (
            <div className="mx-auto max-w-4xl">
              <div className="grid aspect-video place-items-center rounded-lg bg-gradient-to-br from-orange-500 via-rose-500 to-purple-600 p-10 text-white shadow-xl">
                <div className="text-center">
                  <div className="mb-2 text-xs uppercase tracking-[0.2em] opacity-80">
                    Slide {page} / {totalPages}
                  </div>
                  <h2 className="mb-4 text-3xl font-bold">{current.title}</h2>
                  <ul className="mx-auto max-w-md space-y-2 text-left text-sm">
                    {current.bullets.map((b, i) => (
                      <li key={i} className="flex gap-2">
                        <span>•</span>
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              {/* Thumbnails */}
              <div className="mt-4 flex gap-2 overflow-x-auto pb-2">
                {pages.map((p) => (
                  <button
                    key={p.n}
                    onClick={() => setPage(p.n)}
                    className={cn(
                      "grid aspect-video w-24 shrink-0 place-items-center rounded border-2 bg-gradient-to-br from-orange-400 to-purple-500 text-[10px] font-semibold text-white transition",
                      page === p.n ? "border-primary scale-105" : "border-transparent opacity-70 hover:opacity-100",
                    )}
                  >
                    Slide {p.n}
                  </button>
                ))}
              </div>
            </div>
          )}

          {material.type === "Source" && (
            <pre className="mx-auto max-w-4xl overflow-auto rounded-lg bg-slate-950 p-6 text-xs leading-relaxed text-slate-100 shadow-lg">
{`// ${material.name}
// Starter repository — demo listing

├── package.json
├── README.md
├── src/
│   ├── index.tsx
│   ├── App.tsx
│   └── components/
│       ├── Button.tsx
│       └── Card.tsx
└── public/
    └── index.html

// package.json
{
  "name": "starter",
  "version": "1.0.0",
  "scripts": {
    "dev": "vite",
    "build": "vite build"
  }
}`}
            </pre>
          )}

          {material.type === "DOC" && (
            <div className="mx-auto max-w-3xl rounded-md bg-white p-10 text-slate-900 shadow-lg ring-1 ring-slate-200">
              <h1 className="mb-4 text-2xl font-semibold">{material.name.replace(/\.[a-z]+$/i, "")}</h1>
              <p className="mb-3 text-sm leading-relaxed">{current.body}</p>
              <p className="text-sm leading-relaxed">
                This document contains supplementary reading, references and exercises for the course.
              </p>
            </div>
          )}

          {material.type === "Image" && (
            <div className="mx-auto grid max-w-3xl place-items-center rounded-lg bg-slate-100 p-6">
              <div className="grid aspect-video w-full place-items-center rounded bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-white">
                <ImageIcon className="h-16 w-16 opacity-80" />
              </div>
            </div>
          )}
        </div>

        {/* Footer with pager */}
        <div className="flex items-center justify-between gap-3 border-t bg-background p-3">
          {totalPages > 1 ? (
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                disabled={page === 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft className="mr-1 h-4 w-4" /> Prev
              </Button>
              <span className="text-xs text-muted-foreground">
                {material.type === "PPT" ? "Slide" : "Page"} {page} / {totalPages}
              </span>
              <Button
                size="sm"
                variant="outline"
                disabled={page === totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Next <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            </div>
          ) : (
            <div />
          )}
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={onClose}>Close</Button>
            <Button size="sm" onClick={() => onDownload(material)}>
              <Download className="mr-2 h-4 w-4" /> Download
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
