import { createFileRoute, Outlet } from "@tanstack/react-router";
import { PortalShell, type NavItem } from "@/components/portal-shell";
import {
  LayoutDashboard,
  BookOpen,
  Compass,
  Terminal,
  Award,
  UserCog,
  BarChart3,
  Bell,
  LifeBuoy,
  Calendar,
  CreditCard,
} from "lucide-react";
import { RoleGuard } from "@/features/auth/guard";
import { useCurrentUser } from "@/features/auth/store";

const items: NavItem[] = [
  { title: "Dashboard", url: "/student", icon: LayoutDashboard },
  { title: "Calendar", url: "/student/calendar", icon: Calendar },
  { title: "Analytics", url: "/student/analytics", icon: BarChart3 },
  { title: "Enrolled Courses", url: "/student/courses", icon: BookOpen },
  { title: "Browse Courses", url: "/student/browse", icon: Compass },
  { title: "Payments", url: "/student/payments", icon: CreditCard },
  { title: "Playground", url: "/student/playground", icon: Terminal },
  { title: "Certificates", url: "/student/certificates", icon: Award },
  { title: "Notifications", url: "/student/notifications", icon: Bell },
  { title: "Support", url: "/student/support", icon: LifeBuoy },
  { title: "Profile", url: "/student/profile", icon: UserCog },
];

export const Route = createFileRoute("/student")({
  head: () => ({
    meta: [
      { title: "Student Portal — Lumen LMS" },
      { name: "description", content: "Your dashboard, courses, live classes, assignments and progress." },
      { property: "og:title", content: "Student Portal — Lumen LMS" },
      { property: "og:description", content: "Your learning dashboard." },
    ],
  }),
  component: () => (
    <RoleGuard role="student">
      <StudentLayoutInner />
    </RoleGuard>
  ),
});

function StudentLayoutInner() {
  const user = useCurrentUser()!;
  return (
    <PortalShell role="student" items={items} user={{ name: user.name, email: user.email }}>
      <Outlet />
    </PortalShell>
  );
}
