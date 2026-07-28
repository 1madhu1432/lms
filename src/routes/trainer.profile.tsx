import { createFileRoute } from "@tanstack/react-router";
import { RoleGuard } from "@/features/auth/guard";
import { ProfileEditor } from "./admin.profile";

export const Route = createFileRoute("/trainer/profile")({
  head: () => ({
    meta: [
      { title: "Trainer Profile — Lumen LMS" },
      { name: "description", content: "Manage your trainer account, notifications, and security." },
      { property: "og:title", content: "Trainer Profile — Lumen LMS" },
      { property: "og:description", content: "Manage your trainer account." },
    ],
  }),
  component: () => (
    <RoleGuard role="trainer">
      <ProfileEditor role="trainer" idLabel="Trainer ID" fallbackInitials="TR" />
    </RoleGuard>
  ),
});
