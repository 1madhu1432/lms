import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Award, Eye, CheckCircle2, Printer, Settings2, RotateCcw, Code2, Plus, FileCode } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader, StatCard } from "@/components/lms-ui";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { courses } from "@/data/mock";
import { CertificateTemplate, CertificatePrintStyles, type CertificateStyle } from "@/components/certificate-template";

type TplConfig = {
  style: CertificateStyle;
  accent: string;
  organization: string;
  signatoryLeft: string;
  signatoryRight: string;
  duration: string;
  customHtml?: string;
};
const DEFAULT_TPL: TplConfig = { style: "classic", accent: "indigo", organization: "NPTECKZ LMS", signatoryLeft: "Director, Academics", signatoryRight: "Head of Training", duration: "8 Weeks" };
const STYLE_OPTIONS: { value: CertificateStyle; label: string }[] = [
  { value: "classic", label: "Classic" },
  { value: "modern", label: "Modern" },
  { value: "elegant", label: "Elegant" },
];
const ACCENT_OPTIONS = [
  { value: "indigo", label: "Indigo", hex: "#4f46e5" },
  { value: "emerald", label: "Emerald", hex: "#059669" },
  { value: "amber", label: "Amber", hex: "#d97706" },
  { value: "rose", label: "Rose", hex: "#e11d48" },
  { value: "slate", label: "Slate", hex: "#334155" },
];
const TPL_KEY = "lms.certificate.templates";
const loadTpls = (): Record<string, TplConfig> => { try { return JSON.parse(localStorage.getItem(TPL_KEY) ?? "{}"); } catch { return {}; } };
const saveTpls = (m: Record<string, TplConfig>) => localStorage.setItem(TPL_KEY, JSON.stringify(m));

const STARTER_HTML = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Certificate</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    body { margin: 0; font-family: Georgia, 'Times New Roman', serif; }
    .cert { width: 1056px; height: 748px; }
  </style>
</head>
<body class="bg-white">
  <div class="cert relative mx-auto p-16 bg-gradient-to-br from-indigo-50 via-white to-indigo-50 border-8 border-double border-indigo-600">
    <div class="text-center">
      <div class="text-xs tracking-[0.4em] text-indigo-600 uppercase">{{ORGANIZATION}}</div>
      <h1 class="mt-6 text-6xl font-bold text-slate-900">Certificate of Completion</h1>
      <div class="mt-4 text-slate-500">This certificate is proudly presented to</div>
      <div class="mt-8 text-5xl font-bold text-indigo-700 italic">{{STUDENT_NAME}}</div>
      <div class="mt-8 text-lg text-slate-700 max-w-3xl mx-auto">
        for successfully completing the course
        <div class="mt-2 text-2xl font-semibold text-slate-900">{{COURSE_TITLE}}</div>
        of {{DURATION}} duration.
      </div>
      <div class="mt-16 flex justify-between px-8 text-sm">
        <div class="text-center">
          <div class="w-56 border-t border-slate-400"></div>
          <div class="mt-1 font-semibold">{{SIGNATORY_LEFT}}</div>
        </div>
        <div class="text-center">
          <div class="text-slate-500">Serial</div>
          <div class="font-mono font-semibold">{{SERIAL}}</div>
          <div class="mt-2 text-slate-500">Issued</div>
          <div class="font-semibold">{{ISSUE_DATE}}</div>
        </div>
        <div class="text-center">
          <div class="w-56 border-t border-slate-400"></div>
          <div class="mt-1 font-semibold">{{SIGNATORY_RIGHT}}</div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;

function fillHtml(html: string, vars: Record<string, string>) {
  return html.replace(/\{\{(\w+)\}\}/g, (_, k) => vars[k] ?? `{{${k}}}`);
}

export const Route = createFileRoute("/admin/certificates")({
  head: () => ({ meta: [
    { title: "Certificates — Admin" },
    { name: "description", content: "Issue and manage completion certificates." },
    { property: "og:title", content: "Certificates" },
    { property: "og:description", content: "Admin certificate management." },
  ]}),
  component: Cert,
});

type Row = { id: string; student: string; course: string; issued: string; serial: string; status: "Issued" | "Pending" | "Revoked" };

function Cert() {
  const [rows, setRows] = useState<Row[]>([
    { id: "c1", student: "Aarav Singh", course: "fs-react", issued: "2026-07-15", serial: "LMS-2026-00142", status: "Issued" },
    { id: "c2", student: "Diya Patel", course: "py-ds", issued: "2026-07-12", serial: "LMS-2026-00141", status: "Issued" },
    { id: "c3", student: "Kabir Reddy", course: "ui-ux", issued: "-", serial: "-", status: "Pending" },
    { id: "c4", student: "Anaya Gupta", course: "fs-react", issued: "2026-06-30", serial: "LMS-2026-00120", status: "Revoked" },
  ]);
  const [q, setQ] = useState("");
  const [preview, setPreview] = useState<Row | null>(null);
  const [tplPreview, setTplPreview] = useState<string | null>(null);
  const [tplEdit, setTplEdit] = useState<string | null>(null);
  const [tplMap, setTplMap] = useState<Record<string, TplConfig>>({});
  useEffect(() => { setTplMap(loadTpls()); }, []);
  const getTpl = (courseId: string): TplConfig => ({ ...DEFAULT_TPL, ...(tplMap[courseId] ?? {}) });
  const updateTpl = (courseId: string, patch: Partial<TplConfig>) => {
    const next = { ...tplMap, [courseId]: { ...getTpl(courseId), ...patch } };
    setTplMap(next); saveTpls(next);
  };
  const resetTpl = (courseId: string) => {
    const next = { ...tplMap }; delete next[courseId];
    setTplMap(next); saveTpls(next); toast.success("Template reset to default");
  };
  const shown = rows.filter((r) => r.student.toLowerCase().includes(q.toLowerCase()));
  const issue = (id: string) => { setRows(rows.map((r) => r.id === id ? { ...r, status: "Issued", issued: new Date().toISOString().slice(0,10), serial: `LMS-2026-${String(Math.floor(Math.random()*99999)).padStart(5,"0")}` } : r)); toast.success("Certificate issued"); };

  const printCertificate = () => window.print();

  const renderCustom = (tpl: TplConfig, courseTitle: string, trainer: string | undefined, vars?: Partial<{ student: string; issued: string; serial: string; }>) => {
    if (!tpl.customHtml) return null;
    return fillHtml(tpl.customHtml, {
      STUDENT_NAME: vars?.student ?? "{{STUDENT_NAME}}",
      COURSE_TITLE: courseTitle,
      TRAINER: trainer ?? "",
      ISSUE_DATE: vars?.issued ?? "{{ISSUE_DATE}}",
      SERIAL: vars?.serial ?? "{{SERIAL}}",
      DURATION: tpl.duration,
      ORGANIZATION: tpl.organization,
      SIGNATORY_LEFT: tpl.signatoryLeft,
      SIGNATORY_RIGHT: tpl.signatoryRight,
    });
  };

  return (
    <div>
      <PageHeader title="Certificate Management" description="Issue, verify, and revoke completion certificates." />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
        <StatCard icon={Award} label="Total Issued" value={rows.filter((r) => r.status === "Issued").length} />
        <StatCard icon={CheckCircle2} label="Pending" value={rows.filter((r) => r.status === "Pending").length} />
        <StatCard icon={Award} label="Revoked" value={rows.filter((r) => r.status === "Revoked").length} />
      </div>

      {/* Course-wise auto-generated templates */}
      <Card className="mb-4">
        <CardContent className="p-4">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <div className="font-semibold">Course-wise Certificate Templates</div>
              <div className="text-xs text-muted-foreground">Customize each course's certificate. Edit visual options or write your own HTML.</div>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((c) => {
              const tpl = getTpl(c.id);
              const isCustom = !!tplMap[c.id];
              const customHtml = renderCustom(tpl, c.title, c.trainer);
              return (
              <div key={c.id} className="rounded-lg border bg-card p-3">
                <div className="mb-2 flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold leading-tight">{c.title}</div>
                    <div className="text-xs text-muted-foreground">{c.trainer}</div>
                  </div>
                  <Badge variant={isCustom ? "default" : "secondary"} className="shrink-0 text-[10px]">
                    {tpl.customHtml ? "HTML" : isCustom ? "Custom" : "Auto"}
                  </Badge>
                </div>
                <div className="mb-2 flex flex-wrap gap-1 text-[10px] text-muted-foreground">
                  <span className="rounded bg-muted px-1.5 py-0.5 capitalize">{tpl.customHtml ? "html" : tpl.style}</span>
                  {!tpl.customHtml && <span className="rounded bg-muted px-1.5 py-0.5 capitalize">{tpl.accent}</span>}
                  <span className="rounded bg-muted px-1.5 py-0.5">{tpl.duration}</span>
                </div>
                <div className="mb-3 aspect-[1056/748] overflow-hidden rounded border bg-muted/40">
                  {customHtml ? (
                    <iframe title={`preview-${c.id}`} srcDoc={customHtml} className="pointer-events-none origin-top-left border-0" style={{ transform: "scale(0.28)", width: "1056px", height: "748px" }} />
                  ) : (
                    <div className="origin-top-left" style={{ transform: "scale(0.28)", width: "1056px", height: "748px" }}>
                      <CertificateTemplate
                        data={{
                          student: "Student Name",
                          course: c.title,
                          trainer: c.trainer,
                          issued: new Date().toISOString().slice(0, 10),
                          serial: `LMS-${c.id.toUpperCase()}-00000`,
                          duration: tpl.duration,
                          organization: tpl.organization,
                          style: tpl.style,
                          accent: tpl.accent,
                          signatoryLeft: tpl.signatoryLeft,
                          signatoryRight: tpl.signatoryRight,
                        }}
                      />
                    </div>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Button size="sm" variant="outline" onClick={() => setTplEdit(c.id)}>
                    <Settings2 className="mr-1 h-4 w-4" /> Edit
                  </Button>
                  <Button size="sm" onClick={() => setTplPreview(c.id)}>
                    <Eye className="mr-1 h-4 w-4" /> View
                  </Button>
                </div>
              </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Card className="mb-4"><CardContent className="p-4"><Input placeholder="Search students..." value={q} onChange={(e) => setQ(e.target.value)} className="max-w-sm" /></CardContent></Card>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student</TableHead>
                <TableHead>Course</TableHead>
                <TableHead>Serial</TableHead>
                <TableHead>Issued</TableHead>
                <TableHead>Status</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {shown.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="font-medium">{r.student}</TableCell>
                  <TableCell>{courses.find((c) => c.id === r.course)?.title}</TableCell>
                  <TableCell className="font-mono text-xs">{r.serial}</TableCell>
                  <TableCell>{r.issued}</TableCell>
                  <TableCell><Badge variant={r.status === "Issued" ? "default" : r.status === "Pending" ? "secondary" : "outline"}>{r.status}</Badge></TableCell>
                  <TableCell className="text-right">
                    {r.status === "Pending" ? (
                      <Button size="sm" onClick={() => issue(r.id)}>Issue</Button>
                    ) : (
                      <Button size="icon" variant="ghost" onClick={() => setPreview(r)}><Eye className="h-4 w-4" /></Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <CertificatePrintStyles />

      {/* Issued row preview */}
      <Dialog open={!!preview} onOpenChange={(open) => !open && setPreview(null)}>
        <DialogContent className="max-w-[1100px] p-0 overflow-hidden">
          <DialogHeader className="px-6 pt-6 pb-0 no-print">
            <DialogTitle>Certificate Preview</DialogTitle>
            <DialogDescription>Issued certificate details for verification.</DialogDescription>
          </DialogHeader>
          {preview && (() => {
            const c = courses.find((x) => x.id === preview.course);
            const tpl = getTpl(preview.course);
            const html = renderCustom(tpl, c?.title ?? preview.course, c?.trainer, { student: preview.student, issued: preview.issued, serial: preview.serial });
            return (
              <>
                <div className="p-6 overflow-auto">
                  {html ? (
                    <iframe title="issued-preview" srcDoc={html} className="mx-auto block border" style={{ width: "1056px", height: "748px", maxWidth: "100%" }} />
                  ) : (
                    <CertificateTemplate
                      data={{
                        student: preview.student,
                        course: c?.title ?? preview.course,
                        issued: preview.issued,
                        serial: preview.serial,
                        duration: tpl.duration,
                        organization: tpl.organization,
                        style: tpl.style,
                        accent: tpl.accent,
                        signatoryLeft: tpl.signatoryLeft,
                        signatoryRight: tpl.signatoryRight,
                      }}
                      className="mx-auto scale-90 origin-top"
                    />
                  )}
                </div>
                <div className="flex justify-end gap-2 border-t bg-muted/30 px-6 py-3 no-print">
                  <Button size="sm" onClick={printCertificate}>
                    <Printer className="mr-1 h-4 w-4" /> Print
                  </Button>
                </div>
              </>
            );
          })()}
        </DialogContent>
      </Dialog>

      {/* Course-wise template preview */}
      <Dialog open={!!tplPreview} onOpenChange={(open) => !open && setTplPreview(null)}>
        <DialogContent className="max-w-[1100px] p-0 overflow-hidden">
          <DialogHeader className="px-6 pt-6 pb-0 no-print">
            <DialogTitle>Course Certificate Template</DialogTitle>
            <DialogDescription>
              Template for {courses.find((c) => c.id === tplPreview)?.title}. Placeholders are replaced when issuing.
            </DialogDescription>
          </DialogHeader>
          {tplPreview && (() => {
            const c = courses.find((x) => x.id === tplPreview);
            const tpl = getTpl(tplPreview);
            const html = renderCustom(tpl, c?.title ?? "", c?.trainer);
            return (
            <>
              <div className="p-6 overflow-auto">
                {html ? (
                  <iframe title="tpl-preview" srcDoc={html} className="mx-auto block border" style={{ width: "1056px", height: "748px", maxWidth: "100%" }} />
                ) : (
                  <CertificateTemplate
                    data={{
                      student: "{{STUDENT_NAME}}",
                      course: c?.title ?? "",
                      trainer: c?.trainer,
                      issued: "{{ISSUE_DATE}}",
                      serial: "{{SERIAL}}",
                      duration: tpl.duration,
                      organization: tpl.organization,
                      style: tpl.style,
                      accent: tpl.accent,
                      signatoryLeft: tpl.signatoryLeft,
                      signatoryRight: tpl.signatoryRight,
                    }}
                    className="mx-auto scale-90 origin-top"
                  />
                )}
              </div>
              <div className="flex justify-end gap-2 border-t bg-muted/30 px-6 py-3 no-print">
                <Button size="sm" onClick={() => { setTplPreview(null); setTplEdit(tplPreview); }}>
                  <Settings2 className="mr-1 h-4 w-4" /> Customize
                </Button>
              </div>
            </>
            );
          })()}
        </DialogContent>
      </Dialog>

      {/* Course-wise template editor */}
      <Dialog open={!!tplEdit} onOpenChange={(open) => !open && setTplEdit(null)}>
        <DialogContent className="max-w-[1100px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Customize Certificate Template</DialogTitle>
            <DialogDescription>
              {courses.find((c) => c.id === tplEdit)?.title} — edit visual options or write your own HTML template.
            </DialogDescription>
          </DialogHeader>
          {tplEdit && <TemplateEditor
            courseId={tplEdit}
            tpl={getTpl(tplEdit)}
            course={courses.find((x) => x.id === tplEdit)!}
            update={(patch) => updateTpl(tplEdit, patch)}
            renderCustom={renderCustom}
          />}
          <DialogFooter className="gap-2">
            {tplEdit && (
              <Button variant="ghost" size="sm" onClick={() => resetTpl(tplEdit)}>
                <RotateCcw className="mr-1 h-4 w-4" /> Reset to default
              </Button>
            )}
            <Button size="sm" onClick={() => { toast.success("Template saved"); setTplEdit(null); }}>Done</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function TemplateEditor({
  courseId,
  tpl,
  course,
  update,
  renderCustom,
}: {
  courseId: string;
  tpl: TplConfig;
  course: { id: string; title: string; trainer: string };
  update: (patch: Partial<TplConfig>) => void;
  renderCustom: (tpl: TplConfig, courseTitle: string, trainer: string | undefined) => string | null;
}) {
  const [tab, setTab] = useState<string>(tpl.customHtml ? "html" : "visual");
  const htmlPreview = useMemo(() => renderCustom(tpl, course.title, course.trainer), [tpl, course, renderCustom]);

  return (
    <Tabs value={tab} onValueChange={setTab}>
      <TabsList>
        <TabsTrigger value="visual"><Settings2 className="mr-1 h-4 w-4" /> Visual</TabsTrigger>
        <TabsTrigger value="html"><Code2 className="mr-1 h-4 w-4" /> HTML</TabsTrigger>
      </TabsList>

      <TabsContent value="visual" className="mt-3">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-3">
            {tpl.customHtml && (
              <div className="rounded-md border border-amber-200 bg-amber-50 p-2 text-xs text-amber-800">
                Custom HTML is active and will override visual options. Clear the HTML tab to use these controls.
              </div>
            )}
            <div>
              <Label className="text-xs">Style</Label>
              <Select value={tpl.style} onValueChange={(v) => update({ style: v as CertificateStyle })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {STYLE_OPTIONS.map((s) => (<SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs">Accent color</Label>
              <div className="mt-1 flex flex-wrap gap-2">
                {ACCENT_OPTIONS.map((a) => (
                  <button
                    key={a.value}
                    type="button"
                    onClick={() => update({ accent: a.value })}
                    className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs ${tpl.accent === a.value ? "border-foreground ring-2 ring-foreground/20" : "border-border"}`}
                  >
                    <span className="h-3 w-3 rounded-full" style={{ background: a.hex }} />
                    {a.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <Label className="text-xs">Organization</Label>
              <Input value={tpl.organization} onChange={(e) => update({ organization: e.target.value })} />
            </div>
            <div>
              <Label className="text-xs">Duration</Label>
              <Input value={tpl.duration} onChange={(e) => update({ duration: e.target.value })} placeholder="e.g. 8 Weeks" />
            </div>
            <div>
              <Label className="text-xs">Left signatory</Label>
              <Input value={tpl.signatoryLeft} onChange={(e) => update({ signatoryLeft: e.target.value })} />
            </div>
            <div>
              <Label className="text-xs">Right signatory</Label>
              <Input value={tpl.signatoryRight} onChange={(e) => update({ signatoryRight: e.target.value })} />
            </div>
          </div>
          <div className="rounded-lg border bg-muted/40 p-2">
            <div className="mb-2 text-xs font-medium text-muted-foreground">Live preview</div>
            <div className="aspect-[1056/748] overflow-hidden rounded border bg-white">
              {htmlPreview ? (
                <iframe key={courseId} title="editor-preview" srcDoc={htmlPreview} className="pointer-events-none origin-top-left border-0" style={{ transform: "scale(0.38)", width: "1056px", height: "748px" }} />
              ) : (
                <div className="origin-top-left" style={{ transform: "scale(0.38)", width: "1056px", height: "748px" }}>
                  <CertificateTemplate
                    data={{
                      student: "Student Name",
                      course: course.title,
                      trainer: course.trainer,
                      issued: new Date().toISOString().slice(0, 10),
                      serial: `LMS-${course.id.toUpperCase()}-00000`,
                      duration: tpl.duration,
                      organization: tpl.organization,
                      style: tpl.style,
                      accent: tpl.accent,
                      signatoryLeft: tpl.signatoryLeft,
                      signatoryRight: tpl.signatoryRight,
                    }}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </TabsContent>

      <TabsContent value="html" className="mt-3">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          {!tpl.customHtml ? (
            <Button size="sm" onClick={() => update({ customHtml: STARTER_HTML })}>
              <Plus className="mr-1 h-4 w-4" /> Create HTML template
            </Button>
          ) : (
            <>
              <Button size="sm" variant="outline" onClick={() => update({ customHtml: STARTER_HTML })}>
                <FileCode className="mr-1 h-4 w-4" /> Reset to starter
              </Button>
              <Button size="sm" variant="ghost" onClick={() => update({ customHtml: undefined })}>
                Remove custom HTML
              </Button>
            </>
          )}
          <div className="ml-auto text-[11px] text-muted-foreground">
            Placeholders: {"{{STUDENT_NAME}} {{COURSE_TITLE}} {{ISSUE_DATE}} {{SERIAL}} {{DURATION}} {{ORGANIZATION}} {{SIGNATORY_LEFT}} {{SIGNATORY_RIGHT}} {{TRAINER}}"}
          </div>
        </div>
        {tpl.customHtml ? (
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            <Textarea
              value={tpl.customHtml}
              onChange={(e) => update({ customHtml: e.target.value })}
              spellCheck={false}
              className="font-mono text-xs min-h-[420px]"
            />
            <div className="rounded-lg border bg-muted/40 p-2">
              <div className="mb-2 text-xs font-medium text-muted-foreground">Live preview</div>
              <div className="aspect-[1056/748] overflow-hidden rounded border bg-white">
                <iframe title="html-preview" srcDoc={htmlPreview ?? ""} className="pointer-events-none origin-top-left border-0" style={{ transform: "scale(0.38)", width: "1056px", height: "748px" }} />
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
            No custom HTML yet. Click <b>Create HTML template</b> to start from a ready-made design.
          </div>
        )}
      </TabsContent>
    </Tabs>
  );
}
