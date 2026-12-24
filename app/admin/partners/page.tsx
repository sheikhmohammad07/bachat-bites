import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminPartners } from "@/components/admin/admin-partners";
import { WorkspacePanelLoading } from "@/components/workspace-panel-loading";
import { requireRole } from "@/lib/server/auth";
import { getAdminPartners } from "@/lib/server/admin";

export const metadata: Metadata = {
  title: "Partners",
  description:
    "Review kitchen applications, verify food-safety documents and manage the live partner directory across Karachi.",
};

export default function AdminPartnersPage() {
  return (
    <Suspense fallback={<WorkspacePanelLoading label="Loading partners" />}>
      <AdminPartnersSection />
    </Suspense>
  );
}

async function AdminPartnersSection() {
  await requireRole("admin");
  const partners = await getAdminPartners();
  return <AdminPartners initialPartners={partners} />;
}
