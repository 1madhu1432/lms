import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Mail, Save, Send, Plus, Trash2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { PageHeader } from "@/components/lms-ui";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/notifications")({
  head: () => ({ meta: [
    { title: "Notifications — Admin" },
    { name: "description", content: "Configure email notifications and templates." },
    { property: "og:title", content: "Notifications" },
    { property: "og:description", content: "Email notification settings." },
  ]}),
  component: N,
});

type Template = { id: string; name: string; subject: string; body: string; enabled: boolean };

function N() {
  const [templates, setTemplates] = useState<Template[]>([
    { id: "welcome", name: "Welcome Email", subject: "Welcome to Lumen LMS, {{name}}!", body: "Hi {{name}},\n\nWelcome aboard! Start learning at your dashboard.", enabled: true },
    { id: "enroll", name: "Course Enrollment", subject: "You're enrolled in {{course}}", body: "Your course starts on {{date}}. See you in class!", enabled: true },
    { id: "assign", name: "Assignment Reminder", subject: "Assignment due tomorrow", body: "{{assignment}} is due on {{date}}. Don't miss the deadline.", enabled: true },
    { id: "cert", name: "Certificate Issued", subject: "Your certificate is ready", body: "Congratulations! Download your certificate from your dashboard.", enabled: true },
    { id: "reset", name: "Password Reset", subject: "Reset your password", body: "Click the link to reset your password.", enabled: true },
  ]);
  const [smtp, setSmtp] = useState({ host: "smtp.mailgun.org", port: 587, from: "noreply@lumen-lms.com", replyTo: "support@lumen-lms.com" });
  const [active, setActive] = useState("welcome");
  const t = templates.find((x) => x.id === active)!;
  const update = (patch: Partial<Template>) => setTemplates(templates.map((x) => x.id === active ? { ...x, ...patch } : x));

  return (
    <div>
      <PageHeader title="Email Notifications" description="Configure SMTP and manage transactional email templates." />
      <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-4">
        <div className="space-y-3">
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm">SMTP Settings</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              <div><Label className="text-xs">Host</Label><Input value={smtp.host} onChange={(e) => setSmtp({ ...smtp, host: e.target.value })} /></div>
              <div><Label className="text-xs">Port</Label><Input type="number" value={smtp.port} onChange={(e) => setSmtp({ ...smtp, port: Number(e.target.value) })} /></div>
              <div><Label className="text-xs">From</Label><Input value={smtp.from} onChange={(e) => setSmtp({ ...smtp, from: e.target.value })} /></div>
              <div><Label className="text-xs">Reply-To</Label><Input value={smtp.replyTo} onChange={(e) => setSmtp({ ...smtp, replyTo: e.target.value })} /></div>
              <Button size="sm" className="w-full" onClick={() => toast.success("SMTP saved")}><Save className="mr-1 h-4 w-4" /> Save</Button>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm">Templates</CardTitle>
              <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => {
                const id = `tpl-${Date.now()}`;
                const created: Template = { id, name: "New Template", subject: "", body: "", enabled: true };
                setTemplates([...templates, created]);
                setActive(id);
                toast.success("Template added");
              }} aria-label="Add template"><Plus className="h-4 w-4" /></Button>
            </CardHeader>
            <CardContent className="p-0">
              {templates.map((tp) => (
                <div key={tp.id} className={`group flex items-center gap-2 border-t px-3 py-2 text-sm first:border-t-0 ${active === tp.id ? "bg-muted" : "hover:bg-muted/50"}`}>
                  <button onClick={() => setActive(tp.id)} className="flex flex-1 items-center gap-2 text-left">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <span className="flex-1 truncate">{tp.name}</span>
                    <span className={`h-2 w-2 rounded-full ${tp.enabled ? "bg-emerald-500" : "bg-muted-foreground"}`} />
                  </button>
                  <Button size="icon" variant="ghost" className="h-6 w-6 opacity-0 group-hover:opacity-100" onClick={() => {
                    if (templates.length <= 1) { toast.error("At least one template is required"); return; }
                    const next = templates.filter((x) => x.id !== tp.id);
                    setTemplates(next);
                    if (active === tp.id) setActive(next[0].id);
                    toast.success("Template removed");
                  }} aria-label="Delete template"><Trash2 className="h-3.5 w-3.5" /></Button>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">{t.name}</CardTitle>
              <div className="flex items-center gap-2"><Label htmlFor="en" className="text-xs">Enabled</Label><Switch id="en" checked={t.enabled} onCheckedChange={(v) => update({ enabled: v })} /></div>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div><Label className="text-xs">Template name</Label><Input value={t.name} onChange={(e) => update({ name: e.target.value })} /></div>
            <div><Label className="text-xs">Subject</Label><Input value={t.subject} onChange={(e) => update({ subject: e.target.value })} /></div>
            <div><Label className="text-xs">Body</Label><Textarea rows={10} value={t.body} onChange={(e) => update({ body: e.target.value })} /></div>
            <div className="text-xs text-muted-foreground">Variables: <code>{"{{name}}"}</code>, <code>{"{{course}}"}</code>, <code>{"{{date}}"}</code></div>
            <div className="flex gap-2">
              <Button onClick={() => toast.success("Template saved")}><Save className="mr-1 h-4 w-4" /> Save Template</Button>
              <Button variant="outline" onClick={() => toast.success("Test email sent")}><Send className="mr-1 h-4 w-4" /> Send Test</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
