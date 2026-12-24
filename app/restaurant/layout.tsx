import type { Metadata } from "next";
import type { ReactNode } from "react";
import {
  DashboardShell,
  type ShellNavItem,
} from "@/components/dashboard-shell";
import {
  partnerListings,
  partnerNotifications,
  partnerOrders,
  partnerWorkspace,
} from "@/lib/restaurant-data";

export const metadata: Metadata = {
  title: {
    default: "Partner dashboard",
    template: "%s · Partner dashboard · Bachat Bites",
  },
  description:
    "Manage Dastarkhwan Foods’ surplus boxes on Bachat Bites — list today’s extras, track incoming orders, mark pickups and follow payouts.",
};

const liveListings = partnerListings.filter(
  (listing) => listing.status === "live",
).length;
const newOrders = partnerOrders.filter((order) => order.status === "new").length;

const nav: ShellNavItem[] = [
  { label: "Overview", href: "/restaurant", icon: "dashboard" },
  {
    label: "Listings",
    href: "/restaurant/listings",
    icon: "listings",
    badge: liveListings,
  },
  {
    label: "Orders",
    href: "/restaurant/orders",
    icon: "orders",
    badge: newOrders,
  },
  { label: "Payouts", href: "/restaurant/payouts", icon: "payouts" },
];

export default function RestaurantLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <DashboardShell
      role="restaurant"
      roleLabel="Partner workspace"
      workspaceName={partnerWorkspace.name}
      workspaceMeta={partnerWorkspace.meta}
      workspaceInitials={partnerWorkspace.initials}
      user={partnerWorkspace.user}
      nav={nav}
      notifications={partnerNotifications}
      accent="saffron"
    >
      {children}
    </DashboardShell>
  );
}
