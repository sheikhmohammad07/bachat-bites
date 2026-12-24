import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import {
  DashboardShell,
  type ShellNavItem,
} from "@/components/dashboard-shell";
import { AlertTriangle } from "@/components/icons";
import { getPartnerDashboardData } from "@/lib/server/restaurant";

export const instant = false;

export const metadata: Metadata = {
  title: {
    default: "Partner dashboard",
    template: "%s · Partner dashboard · Bachat Bites",
  },
  description:
    "Manage your surplus boxes on Bachat Bites — list today’s extras, track incoming orders, mark pickups and follow payouts.",
};

export default async function RestaurantLayout({
  children,
}: {
  children: ReactNode;
}) {
  const { workspace, listings, orders, notifications } =
    await getPartnerDashboardData();

  const liveListings = listings.filter(
    (listing) => listing.status === "live",
  ).length;
  const newOrders = orders.filter((order) => order.status === "new").length;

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

  return (
    <DashboardShell
      role="restaurant"
      roleLabel="Partner workspace"
      workspaceName={workspace.name}
      workspaceMeta={workspace.meta}
      workspaceInitials={workspace.initials}
      user={workspace.user}
      nav={nav}
      notifications={notifications}
      accent="saffron"
    >
      {workspace.status === "pending" && (
        <div className="mb-6 flex items-start gap-3 rounded-2xl border-2 border-ink bg-saffron-soft px-4 py-3.5 shadow-pop-sm sm:items-center">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-ink bg-saffron text-ink">
            <AlertTriangle className="h-4.5 w-4.5" />
          </span>
          <div className="min-w-0 flex-1 text-xs font-semibold leading-relaxed text-ink sm:text-sm">
            <span className="font-extrabold">
              Your kitchen application is under review.
            </span>{" "}
            You can set up your box listings now — they stay in scheduled mode
            and go live for Karachi foodies as soon as an admin approves your
            application.
          </div>
          <Link
            href="/restaurant/listings"
            className="hidden h-10 shrink-0 items-center rounded-full border-2 border-ink bg-paper px-4 font-display text-xs font-extrabold text-ink transition-colors hover:bg-saffron sm:inline-flex"
          >
            Prepare listings
          </Link>
        </div>
      )}
      {workspace.status === "suspended" && (
        <div className="mb-6 flex items-start gap-3 rounded-2xl border-2 border-ink bg-chili-soft px-4 py-3.5 shadow-pop-sm">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-ink bg-chili text-cream">
            <AlertTriangle className="h-4.5 w-4.5" />
          </span>
          <div className="min-w-0 flex-1 text-xs font-semibold leading-relaxed text-ink sm:text-sm">
            <span className="font-extrabold">
              This kitchen is suspended.
            </span>{" "}
            Listings are hidden and payouts are paused while the admin team
            completes its review. Contact{" "}
            <a
              href="mailto:partners@bachatbites.pk"
              className="font-extrabold underline decoration-2 underline-offset-2"
            >
              partners@bachatbites.pk
            </a>{" "}
            for next steps.
          </div>
        </div>
      )}
      {children}
    </DashboardShell>
  );
}
