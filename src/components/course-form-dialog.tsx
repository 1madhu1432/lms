import { useEffect, useRef, useState } from "react";
import { Upload, X, Plus, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type * as T from "@/features/_core/types";

export type CourseFormValues = {
  title: string;
  slug?: string;
  categoryId: string;
  description: string;
  status: T.CourseStatus;
  level: "beginner" | "intermediate" | "advanced";
  language: string;
  durationDays: number;
  originalPrice: number;
  discountPercent: number;
  bannerUrl?: string;
  thumbnail?: string;
  highlights: string[];
  requirements: string[];
  whatYouLearn: string[];
};

export function emptyCourseForm(): CourseFormValues {
  return {
    title: "", categoryId: "web", description: "", status: "published",
    level: "beginner", language: "English", durationDays: 30,
    originalPrice: 0, discountPercent: 0,
    bannerUrl: undefined, thumbnail: undefined,
    highlights: [], requirements: [], whatYouLearn: [],
  };
}

export function courseToForm(c: T.Course): CourseFormValues {
  const orig = c.originalPrice ?? c.price;
  const disc = c.discountPercent ?? (orig > 0 ? Math.round(((orig - c.price) / orig) * 100) : 0);
  return {
    title: c.title, slug: c.slug, categoryId: c.categoryId, description: c.description,
    status: c.status, level: c.level ?? "beginner", language: c.language ?? "English",
    durationDays: c.durationDays, originalPrice: orig, discountPercent: disc,
    bannerUrl: c.bannerUrl, thumbnail: c.thumbnail,
    highlights: c.highlights ?? [], requirements: c.requirements ?? [],
    whatYouLearn: c.whatYouLearn ?? [],
  };
}

export function finalPrice(originalPrice: number, discountPercent: number) {
  return Math.max(0, Math.round(originalPrice * (1 - discountPercent / 100)));
}

const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

function ListEditor({ label, values, onChange, placeholder }: { label: string; values: string[]; onChange: (v: string[]) => void; placeholder: string }) {
  const [draft, setDraft] = useState("");
  const add = () => {
    const t = draft.trim();
    if (!t) return;
    onChange([...values, t]);
    setDraft("");
  };
  return (
    <div className="grid gap-2">
      <Label>{label}</Label>
      <div className="flex gap-2">
        <Input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={placeholder}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(); } }} />
        <Button type="button" variant="outline" onClick={add}><Plus className="h-4 w-4" /></Button>
      </div>
      {values.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {values.map((v, i) => (
            <Badge key={i} variant="secondary" className="gap-1">
              {v}
              <button type="button" onClick={() => onChange(values.filter((_, j) => j !== i))} aria-label="Remove">
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}

function ImageField({ label, value, onChange }: { label: string; value?: string; onChange: (v?: string) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  const onFile = (f?: File) => {
    if (!f) return;
    const r = new FileReader();
    r.onload = () => onChange(String(r.result));
    r.readAsDataURL(f);
  };
  return (
    <div className="grid gap-2">
      <Label>{label}</Label>
      <div className="flex items-center gap-3">
        <div className="flex h-20 w-32 items-center justify-center overflow-hidden rounded-md border bg-muted">
          {value ? <img src={value} alt="" className="h-full w-full object-cover" /> : <ImageIcon className="h-6 w-6 text-muted-foreground" />}
        </div>
        <div className="flex flex-col gap-2">
          <input ref={ref} type="file" accept="image/*" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
          <Button type="button" variant="outline" size="sm" onClick={() => ref.current?.click()}>
            <Upload className="mr-1 h-4 w-4" /> Upload
          </Button>
          {value && <Button type="button" variant="ghost" size="sm" onClick={() => onChange(undefined)}>Remove</Button>}
        </div>
        <div className="flex-1">
          <Input placeholder="…or paste image URL" value={value && !value.startsWith("data:") ? value : ""}
            onChange={(e) => onChange(e.target.value || undefined)} />
        </div>
      </div>
    </div>
  );
}

export function CourseFormDialog({
  open, onOpenChange, mode, values, onChange, onSubmit,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  mode: "create" | "edit";
  values: CourseFormValues;
  onChange: (v: CourseFormValues) => void;
  onSubmit: () => void;
}) {
  const set = <K extends keyof CourseFormValues>(k: K, v: CourseFormValues[K]) => onChange({ ...values, [k]: v });
  const [tab, setTab] = useState<"details" | "pricing" | "media" | "content">("details");
  useEffect(() => { if (open) setTab("details"); }, [open]);
  const final = finalPrice(values.originalPrice, values.discountPercent);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{mode === "create" ? "Create course" : "Edit course"}</DialogTitle>
          <DialogDescription>Banner, full details, pricing with discount, and learner outcomes.</DialogDescription>
        </DialogHeader>

        <div className="mb-2 flex gap-1 rounded-md border bg-muted/40 p-1 text-sm">
          {(["details", "pricing", "media", "content"] as const).map((t) => (
            <button key={t} onClick={() => setTab(t)} type="button"
              className={`flex-1 rounded px-3 py-1.5 capitalize ${tab === t ? "bg-background shadow-sm" : "text-muted-foreground"}`}>
              {t}
            </button>
          ))}
        </div>

        {tab === "details" && (
          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label>Course title</Label>
              <Input value={values.title} onChange={(e) => set("title", e.target.value)} placeholder="e.g. Full-Stack Web Development" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label>Category</Label>
                <Input value={values.categoryId} onChange={(e) => set("categoryId", e.target.value)} />
              </div>
              <div className="grid gap-2">
                <Label>Language</Label>
                <Input value={values.language} onChange={(e) => set("language", e.target.value)} />
              </div>
              <div className="grid gap-2">
                <Label>Level</Label>
                <Select value={values.level} onValueChange={(v) => set("level", v as CourseFormValues["level"])}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="beginner">Beginner</SelectItem>
                    <SelectItem value="intermediate">Intermediate</SelectItem>
                    <SelectItem value="advanced">Advanced</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label>Duration (days)</Label>
                <Input type="number" value={values.durationDays} onChange={(e) => set("durationDays", Number(e.target.value) || 0)} />
              </div>
              <div className="grid gap-2 sm:col-span-2">
                <Label>Status</Label>
                <Select value={values.status} onValueChange={(v) => set("status", v as T.CourseStatus)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="published">Published</SelectItem>
                    <SelectItem value="archived">Archived</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid gap-2">
              <Label>Full description</Label>
              <Textarea rows={5} value={values.description} onChange={(e) => set("description", e.target.value)}
                placeholder="Explain what this course covers, who it's for, and the outcomes." />
            </div>
          </div>
        )}

        {tab === "pricing" && (
          <div className="grid gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label>Original price (INR)</Label>
                <Input type="number" value={values.originalPrice} onChange={(e) => set("originalPrice", Number(e.target.value) || 0)} />
              </div>
              <div className="grid gap-2">
                <Label>Discount (%)</Label>
                <Input type="number" min={0} max={100} value={values.discountPercent}
                  onChange={(e) => set("discountPercent", Math.max(0, Math.min(100, Number(e.target.value) || 0)))} />
              </div>
            </div>
            <Card className="p-4">
              <div className="text-xs uppercase tracking-wide text-muted-foreground">Final price learners pay</div>
              <div className="mt-1 flex items-baseline gap-3">
                <div className="text-2xl font-semibold">{inr(final)}</div>
                {values.discountPercent > 0 && values.originalPrice > final && (
                  <>
                    <div className="text-sm text-muted-foreground line-through">{inr(values.originalPrice)}</div>
                    <Badge className="bg-emerald-600 hover:bg-emerald-600">{values.discountPercent}% OFF</Badge>
                  </>
                )}
              </div>
            </Card>
          </div>
        )}

        {tab === "media" && (
          <div className="grid gap-4">
            <ImageField label="Banner image (course cover)" value={values.bannerUrl} onChange={(v) => set("bannerUrl", v)} />
            <ImageField label="Thumbnail (card image)" value={values.thumbnail} onChange={(v) => set("thumbnail", v)} />
          </div>
        )}

        {tab === "content" && (
          <div className="grid gap-4">
            <ListEditor label="What you'll learn" values={values.whatYouLearn} onChange={(v) => set("whatYouLearn", v)} placeholder="e.g. Build REST APIs with Node.js" />
            <ListEditor label="Course highlights" values={values.highlights} onChange={(v) => set("highlights", v)} placeholder="e.g. 50+ hours of content" />
            <ListEditor label="Requirements" values={values.requirements} onChange={(v) => set("requirements", v)} placeholder="e.g. Basic JavaScript knowledge" />
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={onSubmit}>{mode === "create" ? "Create course" : "Save changes"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
