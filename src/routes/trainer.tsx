import { createFileRoute, Outlet } from "@tanstack/react-router";
import { PortalShell, type NavItem } from "@/components/portal-shell";
import {
  LayoutDashboard, BookOpen, Video, FilmIcon, FileText, ClipboardList, HelpCircle, Users, Code2, Terminal, BarChart3, LifeBuoy, Calendar, Bell, UserCog,
} from "lucide-react";
import { RoleGuard } from "@/features/auth/guard";
import { useCurrentUser } from "@/features/auth/store";

const items: NavItem[] = [
  { title: "Dashboard", url: "/trainer", icon: LayoutDashboard },
  { title: "Calendar", url: "/trainer/calendar", icon: Calendar },
  { title: "My Courses", url: "/trainer/courses", icon: BookOpen },
  { title: "Live Classes", url: "/trainer/live", icon: Video },
  { title: "Videos", url: "/trainer/videos", icon: FilmIcon },
  { title: "Materials", url: "/trainer/materials", icon: FileText },
  { title: "Assignments", url: "/trainer/assignments", icon: ClipboardList },
  { title: "Quizzes", url: "/trainer/quizzes", icon: HelpCircle },
  { title: "Coding Practice", url: "/trainer/coding", icon: Code2 },
  { title: "Playground", url: "/trainer/playground", icon: Terminal },
  { title: "Students", url: "/trainer/students", icon: Users },
  { title: "Reports", url: "/trainer/reports", icon: BarChart3 },
  { title: "Notifications", url: "/trainer/notifications", icon: Bell },
  { title: "Support", url: "/trainer/support", icon: LifeBuoy },
  { title: "Profile", url: "/trainer/profile", icon: UserCog },
];

export const Route = createFileRoute("/trainer")({
  head: () => ({
    meta: [
      { title: "Trainer Portal — Lumen LMS" },
      { name: "description", content: "Manage courses, live classes, videos, assignments, and student progress." },
      { property: "og:title", content: "Trainer Portal — Lumen LMS" },
      { property: "og:description", content: "Trainer workspace." },
    ],
  }),
  component: () => (
    <RoleGuard role="trainer">
      <TrainerLayoutInner />
    </RoleGuard>
  ),
});

function TrainerLayoutInner() {
  const user = useCurrentUser()!;
  return (
    <PortalShell role="trainer" items={items} user={{ name: user.name, email: user.email }}>
      <Outlet />
    </PortalShell>
  );
}
