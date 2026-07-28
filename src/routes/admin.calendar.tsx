import { createFileRoute } from "@tanstack/react-router";
import { CalendarPage } from "@/features/calendar/pages/CalendarPage";

export const Route = createFileRoute("/admin/calendar")({
  head: () => ({
    meta: [
      { title: "Calendar — Admin" },
      { name: "description", content: "Unified LMS calendar for classes, exams, deadlines, and announcements." },
      { property: "og:title", content: "Admin Calendar" },
      { property: "og:description", content: "Manage every LMS event across courses and batches." },
    ],
  }),
  component: () => <CalendarPage role="admin" />,
});
