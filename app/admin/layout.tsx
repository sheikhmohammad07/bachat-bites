import type { Metadata } from "next";
import type { ReactNode } from "react";
import {
  DashboardShell,
  type ShellNavItem,
} from "@/components/dashboard-shell";
import {
  adminAlerts,
  adminNotifications,
  adminPartners,
} from "@/lib/admin-data";

export const metadata: Metadata = {
  title: {
    default: "Admin console",
    template: "%s · Admin console · Bachat Bites",
  },
  description:
    "Run the Karachi marketplace — verify kitchens, watch live orders across the city, settle partner payouts and keep an eye on marketplace health.",
};

const pendingPartners = adminPartners.filter(
  (partner) => partner.status === "pending",
).length;
const openAlerts = adminAlerts.filter((alert) => alert.status === "open").length;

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

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <DashboardShell
      role="admin"
      roleLabel="Super admin · HQ"
      workspaceName="Bachat Bites HQ"
      workspaceMeta="Karachi · Marketplace control"
      workspaceInitials="HQ"
      user={{
        name: "Ayesha Siddiqui",
        role: "City operations lead",
        initials: "AS",
      }}
      nav={nav}
      notifications={adminNotifications}
      accent="chili"
    >
      {children}
    </DashboardShell>
  );
}
