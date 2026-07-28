import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";
import { Bell, CheckCheck, LogOut, Search } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { logout, useCurrentUser } from "@/features/auth/store";
import { notificationsStore } from "@/features/_core/store";
import type { ReactNode } from "react";

export type NavItem = { title: string; url: string; icon: LucideIcon };

export type PortalRole = "student" | "trainer" | "admin";

export function PortalShell({
  role,
  items,
  user,
  children,
}: {
  role: PortalRole;
  items: NavItem[];
  user: { name: string; email: string };
  children: ReactNode;
}) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const currentUser = useCurrentUser();
  const notifications = notificationsStore.useAll();
  const roleLabel = role.charAt(0).toUpperCase() + role.slice(1);
  const userNotifications = notifications
    .filter((n) => n.userId === currentUser?.id)
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  const unreadCount = userNotifications.filter((n) => !n.read).length;

  const markAllNotificationsRead = () => {
    if (!currentUser) return;
    notificationsStore.setAll(
      notifications.map((n) => (n.userId === currentUser.id ? { ...n, read: true } : n)),
    );
  };

  const markNotificationRead = (id: string) => {
    notificationsStore.update(id, { read: true });
  };

  const handleSignOut = () => {
    logout();
    navigate({ to: "/login" });
  };

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background">
        <Sidebar collapsible="icon">
          <SidebarHeader>
            <div className="flex items-center gap-2 px-2 py-2">
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white/95 p-1 ring-1 ring-white/20">
                <BrandLogo className="h-7 w-7" />
              </div>
              <div className="min-w-0 group-data-[collapsible=icon]:hidden">
                <div className="truncate text-sm font-semibold">Lumen LMS</div>
                <div className="truncate text-xs text-sidebar-foreground/60">{roleLabel} Portal</div>
              </div>
            </div>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Menu</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {items.map((item) => {
                    const active =
                      pathname === item.url ||
                      (item.url !== `/${role}` && pathname.startsWith(item.url));
                    return (
                      <SidebarMenuItem key={item.url}>
                        <SidebarMenuButton asChild isActive={active} tooltip={item.title}>
                          <Link to={item.url}>
                            <item.icon className="h-4 w-4" />
                            <span>{item.title}</span>
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter>
            <div className="flex items-center gap-2 px-2 py-2">
              <Avatar className="h-8 w-8 shrink-0">
                <AvatarFallback className="bg-primary/20 text-xs font-semibold text-primary">
                  {user.name.split(" ").map((p) => p[0]).join("").slice(0, 2)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
                <div className="truncate text-xs font-medium">{user.name}</div>
                <div className="truncate text-[11px] text-sidebar-foreground/60">{user.email}</div>
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                className="text-sidebar-foreground/60 hover:text-sidebar-foreground group-data-[collapsible=icon]:hidden"
                aria-label="Sign out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </SidebarFooter>
        </Sidebar>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b bg-background/80 px-4 backdrop-blur">
            <SidebarTrigger />
            <div className="relative hidden max-w-md flex-1 md:block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Search courses, lessons, students…" className="pl-9" />
            </div>
            <div className="ml-auto flex items-center gap-2">
              <Badge variant="secondary" className="hidden sm:inline-flex capitalize">
                {roleLabel}
              </Badge>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" aria-label="Notifications" className="relative">
                    <Bell className="h-4 w-4" />
                    {unreadCount > 0 && (
                      <span className="absolute right-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-primary px-1 text-[10px] font-semibold leading-none text-primary-foreground">
                        {unreadCount > 9 ? "9+" : unreadCount}
                      </span>
                    )}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-80 p-0">
                  <div className="flex items-center justify-between px-3 py-2">
                    <DropdownMenuLabel className="p-0">Notifications</DropdownMenuLabel>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 px-2 text-xs"
                      onClick={markAllNotificationsRead}
                      disabled={unreadCount === 0}
                    >
                      <CheckCheck className="mr-1 h-3.5 w-3.5" />
                      Read all
                    </Button>
                  </div>
                  <DropdownMenuSeparator className="m-0" />
                  <div className="max-h-80 overflow-y-auto p-1">
                    {userNotifications.length === 0 ? (
                      <div className="px-3 py-8 text-center text-sm text-muted-foreground">
                        No notifications yet.
                      </div>
                    ) : (
                      userNotifications.slice(0, 6).map((notification) => (
                        <DropdownMenuItem key={notification.id} asChild>
                          <Link
                            to={notification.href ?? `/${role}`}
                            onClick={() => markNotificationRead(notification.id)}
                            className="flex cursor-pointer items-start gap-3 rounded-md px-3 py-2"
                          >
                            <span className="mt-1 grid h-2 w-2 shrink-0 place-items-center rounded-full bg-primary/25">
                              {!notification.read && <span className="h-1.5 w-1.5 rounded-full bg-primary" />}
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm font-medium">{notification.title}</span>
                              <span className="mt-0.5 block line-clamp-2 text-xs text-muted-foreground">
                                {notification.body}
                              </span>
                            </span>
                          </Link>
                        </DropdownMenuItem>
                      ))
                    )}
                  </div>
                  <DropdownMenuSeparator className="m-0" />
                  <DropdownMenuItem asChild>
                    <Link to={`/${role}/notifications`} className="cursor-pointer justify-center py-2 text-sm font-medium">
                      View all notifications
                    </Link>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </header>
          <main className="flex-1 p-4 md:p-6 lg:p-8">{children}</main>
        </div>
      </div>
    </SidebarProvider>
  );
}
