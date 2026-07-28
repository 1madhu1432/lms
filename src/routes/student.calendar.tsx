import { createFileRoute } from "@tanstack/react-router";
import { CalendarPage } from "@/features/calendar/pages/CalendarPage";

export const Route = createFileRoute("/student/calendar")({
  head: () => ({
    meta: [
      { title: "Calendar — Student" },
      { name: "description", content: "Your live classes, assignments, quizzes, and personal reminders." },
      { property: "og:title", content: "Student Calendar" },
      { property: "og:description", content: "All your enrolled course events in one place." },
    ],
  }),
  component: () => <CalendarPage role="student" />,
});
