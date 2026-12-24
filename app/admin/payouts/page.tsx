import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminPayouts } from "@/components/admin/admin-payouts";
import { WorkspacePanelLoading } from "@/components/workspace-panel-loading";
import { requireRole } from "@/lib/server/auth";
import { getAdminSettlements } from "@/lib/server/admin";

export const metadata: Metadata = {
  title: "Payouts",
  description:
    "Approve partner settlements, release held payouts, review commission and keep the Bachat Bites ledger clean.",
};

export default function AdminPayoutsPage() {
  return (
    <Suspense fallback={<WorkspacePanelLoading label="Loading payouts" />}>
      <AdminPayoutsSection />
    </Suspense>
  );
}

async function AdminPayoutsSection() {
  await requireRole("admin");
  const settlements = await getAdminSettlements();
  return <AdminPayouts initialSettlements={settlements} />;
}
