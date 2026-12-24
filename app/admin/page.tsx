import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminOverview } from "@/components/admin/admin-overview";
import { WorkspacePanelLoading } from "@/components/workspace-panel-loading";
import { requireRole } from "@/lib/server/auth";
import { getAdminOverviewData } from "@/lib/server/admin";
import { formatDayMonth, formatWeekday } from "@/lib/server/time";

export const metadata: Metadata = {
  title: "City overview",
  description:
    "Karachi marketplace overview — GMV, live orders, pending kitchen verifications and alerts needing attention.",
};

export default function AdminPage() {
  return (
    <Suspense fallback={<WorkspacePanelLoading label="Loading city overview" />}>
      <AdminOverviewSection />
    </Suspense>
  );
}

async function AdminOverviewSection() {
  const user = await requireRole("admin");
  const data = await getAdminOverviewData();
  const now = new Date();
  const todayLabel = `${formatWeekday(now)}, ${formatDayMonth(now)}`;

  return (
    <AdminOverview
      initial={data}
      adminName={user.name}
      todayLabel={todayLabel}
    />
  );
}
