import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminAlerts } from "@/components/admin/admin-alerts";
import { WorkspacePanelLoading } from "@/components/workspace-panel-loading";
import { requireRole } from "@/lib/server/auth";
import { getAdminActivity, getAdminAlerts } from "@/lib/server/admin";

export const metadata: Metadata = {
  title: "Alerts",
  description:
    "Triage food-safety reports, refund requests, compliance expiries and quality dips across the Karachi marketplace.",
};

export default function AdminAlertsPage() {
  return (
    <Suspense fallback={<WorkspacePanelLoading label="Loading alerts" />}>
      <AdminAlertsSection />
    </Suspense>
  );
}

async function AdminAlertsSection() {
  await requireRole("admin");
  const [alerts, activity] = await Promise.all([
    getAdminAlerts(),
    getAdminActivity(),
  ]);
  return <AdminAlerts initialAlerts={alerts} activity={activity} />;
}
