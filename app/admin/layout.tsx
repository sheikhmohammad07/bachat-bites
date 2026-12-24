import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import {
  DashboardShell,
  type ShellNavItem,
} from "@/components/dashboard-shell";
import { WorkspaceLoading } from "@/components/workspace-loading";
import {
  getAdminAlerts,
  getAdminNotifications,
  getAdminPartners,
} from "@/lib/server/admin";
import { requireRole } from "@/lib/server/auth";

export const metadata: Metadata = {
  title: {
    default: "Admin console",
    template: "%s · Admin console · Bachat Bites",
  },
  description:
    "Run the Karachi marketplace — verify kitchens, watch live orders across the city, settle partner payouts and keep an eye on marketplace health.",
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<WorkspaceLoading label="Opening admin console" />}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}

async function AdminShell({ children }: { children: ReactNode }) {
  const user = await requireRole("admin");
  const [partners, alerts, notifications] = await Promise.all([
    getAdminPartners(),
    getAdminAlerts(),
    getAdminNotifications(),
  ]);

  const pendingPartners = partners.filter(
    (partner) => partner.status === "pending",
  ).length;
  const openAlerts = alerts.filter((alert) => alert.status === "open").length;

  const nav: ShellNavItem[] = [
    { label: "City overview", href: "/admin", icon: "dashboard" },
    {
      label: "Partners",
      href: "/admin/partners",
      icon: "partners",
      badge: pendingPartners,
    },
    { label: "Live orders", href: "/admin/orders", icon: "orders" },
    { label: "Payouts", href: "/admin/payouts", icon: "payouts" },
    { label: "Customers", href: "/admin/customers", icon: "customers" },
    {
      label: "Alerts",
      href: "/admin/alerts",
      icon: "alerts",
      badge: openAlerts,
    },
  ];

  return (
    <DashboardShell
      role="admin"
      roleLabel={user.roleLabel}
      workspaceName="Bachat Bites HQ"
      workspaceMeta="Karachi · Marketplace control"
      workspaceInitials="HQ"
      user={{
        name: user.name,
        role: user.roleLabel,
        initials: user.initials,
      }}
      nav={nav}
      notifications={notifications}
      accent="chili"
    >
      {children}
    </DashboardShell>
  );
}
