import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminOrders } from "@/components/admin/admin-orders";
import { WorkspacePanelLoading } from "@/components/workspace-panel-loading";
import { requireRole } from "@/lib/server/auth";
import { getAdminOrders } from "@/lib/server/admin";

export const metadata: Metadata = {
  title: "Live orders",
  description:
    "Track every live reservation across Karachi, review flagged orders, resolve issues and issue refunds.",
};

export default function AdminOrdersPage() {
  return (
    <Suspense fallback={<WorkspacePanelLoading label="Loading live orders" />}>
      <AdminOrdersSection />
    </Suspense>
  );
}

async function AdminOrdersSection() {
  await requireRole("admin");
  const orders = await getAdminOrders();
  return <AdminOrders initialOrders={orders} />;
}
