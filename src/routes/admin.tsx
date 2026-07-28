import { createFileRoute, Outlet } from "@tanstack/react-router";
import { PortalShell, type NavItem } from "@/components/portal-shell";
import {
  LayoutDashboard, BookOpen, Layers, UserCog, Users, CreditCard, BarChart3,
  FolderTree, ListTree, HelpCircle, FileText, Award, Ticket, Star,
  Video, ClipboardCheck, Settings, Mail, Calendar, LifeBuoy,
} from "lucide-react";
import { RoleGuard } from "@/features/auth/guard";
import { useCurrentUser } from "@/features/auth/store";

const items: NavItem[] = [
  { title: "Dashboard", url: "/admin", icon: LayoutDashboard },
  { title: "Calendar", url: "/admin/calendar", icon: Calendar },
  { title: "Courses", url: "/admin/courses", icon: BookOpen },
  { title: "Categories", url: "/admin/categories", icon: FolderTree },
  { title: "Modules & Lessons", url: "/admin/modules", icon: ListTree },
  { title: "Batches", url: "/admin/batches", icon: Layers },
  { title: "Trainers", url: "/admin/trainers", icon: UserCog },
  { title: "Students", url: "/admin/students", icon: Users },
  { title: "Quizzes", url: "/admin/quizzes", icon: HelpCircle },
  { title: "Assignments", url: "/admin/assignments", icon: FileText },
  { title: "Assessments", url: "/admin/assessments", icon: ClipboardCheck },
  { title: "Live Classes", url: "/admin/live", icon: Video },
  { title: "Certificates", url: "/admin/certificates", icon: Award },
  { title: "Coupons", url: "/admin/coupons", icon: Ticket },
  { title: "Reviews", url: "/admin/reviews", icon: Star },
  { title: "Payments", url: "/admin/payments", icon: CreditCard },
  { title: "Reports", url: "/admin/reports", icon: BarChart3 },
  { title: "Notifications", url: "/admin/notifications", icon: Mail },
  { title: "Support", url: "/admin/support", icon: LifeBuoy },
  { title: "Settings", url: "/admin/settings", icon: Settings },
  { title: "Profile", url: "/admin/profile", icon: UserCog },
];

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin Portal — Lumen LMS" },
      { name: "description", content: "Admin controls for courses, batches, trainers, students, payments, and reports." },
      { property: "og:title", content: "Admin Portal — Lumen LMS" },
      { property: "og:description", content: "Admin workspace." },
    ],
  }),
  component: () => (
    <RoleGuard role="admin">
      <AdminLayoutInner />
    </RoleGuard>
  ),
});

function AdminLayoutInner() {
  const user = useCurrentUser()!;
  return (
    <PortalShell role="admin" items={items} user={{ name: user.name, email: user.email }}>
      <Outlet />
    </PortalShell>
  );
}
