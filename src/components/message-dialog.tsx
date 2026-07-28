import { useState } from "react";
import { Send, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

const KEY = "lumen.messages";

export type MessageRecord = {
  id: string;
  from: string;
  fromRole: "admin" | "trainer" | "student";
  toName: string;
  toEmail: string;
  subject: string;
  body: string;
  time: string;
};

export function loadMessages(): MessageRecord[] {
  if (typeof window === "undefined") return [];
  try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; }
}

function saveMessages(list: MessageRecord[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(list));
}

export function MessageDialog({
  open, onOpenChange, to, fromName, fromRole,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  to: { name: string; email: string };
  fromName: string;
  fromRole: "admin" | "trainer";
}) {
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");

  const send = () => {
    if (!subject.trim() || !body.trim()) {
      toast.error("Add a subject and message");
      return;
    }
    const rec: MessageRecord = {
      id: `m${Date.now()}`,
      from: fromName,
      fromRole,
      toName: to.name,
      toEmail: to.email,
      subject,
      body,
      time: new Date().toLocaleString(),
    };
    saveMessages([rec, ...loadMessages()]);
    toast.success(`Message sent to ${to.name}`);
    setSubject("");
    setBody("");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><Mail className="h-4 w-4" /> Message {to.name}</DialogTitle>
          <DialogDescription>Send a direct message. They'll see it in their notifications.</DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <div>
            <Label className="text-xs">To</Label>
            <Input value={`${to.name} · ${to.email}`} readOnly className="mt-1" />
          </div>
          <div>
            <Label className="text-xs">Subject</Label>
            <Input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Quick check-in on progress" className="mt-1" />
          </div>
          <div>
            <Label className="text-xs">Message</Label>
            <Textarea rows={5} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Write your message…" className="mt-1" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={send}><Send className="mr-1 h-4 w-4" /> Send message</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
