import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminCustomers } from "@/components/admin/admin-customers";
import { WorkspacePanelLoading } from "@/components/workspace-panel-loading";
import { requireRole } from "@/lib/server/auth";
import { getAdminCustomers } from "@/lib/server/admin";

export const metadata: Metadata = {
  title: "Customers",
  description:
    "Search foodies across Karachi, review rescue history and savings, send goodwill credit and manage blocked accounts.",
};

export default function AdminCustomersPage() {
  return (
    <Suspense fallback={<WorkspacePanelLoading label="Loading customers" />}>
      <AdminCustomersSection />
    </Suspense>
  );
}

async function AdminCustomersSection() {
  await requireRole("admin");
  const customers = await getAdminCustomers();
  return <AdminCustomers initialCustomers={customers} />;
}
