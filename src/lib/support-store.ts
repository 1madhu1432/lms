export type TicketPriority = "low" | "medium" | "high";
export type TicketStatus = "open" | "in_progress" | "resolved";
export type TicketCategory = "technical" | "billing" | "course" | "account" | "other";

export type TicketReply = {
  id: string;
  author: string;
  role: "student" | "trainer" | "admin";
  text: string;
  time: string;
};

export type SupportTicket = {
  id: string;
  student: string;
  subject: string;
  category: TicketCategory;
  priority: TicketPriority;
  status: TicketStatus;
  created: string;
  updated: string;
  description: string;
  courseId?: string;
  courseTitle?: string;
  assignedTo?: string; // trainer name — set when category === "course"
  replies: TicketReply[];
};

const KEY = "lumen.support.tickets";

function seed(): SupportTicket[] {
  return [
    {
      id: "TCK-2411",
      student: "Aditi Rao",
      subject: "Unable to play recorded video for Day 8",
      category: "course",
      priority: "high",
      status: "in_progress",
      created: "Jul 20, 2026",
      updated: "2 hr ago",
      description: "Black screen on Day 8 video. Reloaded, no luck.",
      courseId: "fs-react",
      courseTitle: "Full-Stack React & Node",
      assignedTo: "Priya Sharma",
      replies: [
        { id: "r1", author: "Aditi Rao", role: "student", text: "Black screen on Day 8 video.", time: "Jul 20, 2026" },
        { id: "r2", author: "Priya Sharma", role: "trainer", text: "On it — try Chrome incognito meanwhile.", time: "Jul 21, 2026" },
      ],
    },
    {
      id: "TCK-2398",
      student: "Aditi Rao",
      subject: "Certificate name spelling correction",
      category: "account",
      priority: "medium",
      status: "resolved",
      created: "Jul 12, 2026",
      updated: "Jul 15, 2026",
      description: "Please fix spelling on my certificate.",
      replies: [
        { id: "r1", author: "Aditi Rao", role: "student", text: "Please fix my name on the certificate.", time: "Jul 12, 2026" },
        { id: "r2", author: "Ravi (Support)", role: "admin", text: "Updated and reissued.", time: "Jul 15, 2026" },
      ],
    },
    {
      id: "TCK-2377",
      student: "Aditi Rao",
      subject: "Invoice not received for last enrollment",
      category: "billing",
      priority: "low",
      status: "open",
      created: "Jul 05, 2026",
      updated: "1 day ago",
      description: "Paid via UPI but no invoice email arrived.",
      replies: [{ id: "r1", author: "Aditi Rao", role: "student", text: "Please share the invoice for order #ORD-8811.", time: "Jul 05, 2026" }],
    },
  ];
}

export function loadTickets(): SupportTicket[] {
  if (typeof window === "undefined") return seed();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      const s = seed();
      localStorage.setItem(KEY, JSON.stringify(s));
      return s;
    }
    return JSON.parse(raw);
  } catch {
    return seed();
  }
}

export function saveTickets(list: SupportTicket[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(list));
}
