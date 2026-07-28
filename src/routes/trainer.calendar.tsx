import { createFileRoute } from "@tanstack/react-router";
import { CalendarPage } from "@/features/calendar/pages/CalendarPage";

export const Route = createFileRoute("/trainer/calendar")({
  head: () => ({
    meta: [
      { title: "Calendar — Trainer" },
      { name: "description", content: "Your teaching schedule: live classes, quizzes, and deadlines." },
      { property: "og:title", content: "Trainer Calendar" },
      { property: "og:description", content: "Your assigned courses, batches, and schedule." },
    ],
  }),
  component: () => <CalendarPage role="trainer" />,
});
