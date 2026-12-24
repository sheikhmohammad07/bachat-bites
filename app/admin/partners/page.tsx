import type { Metadata } from "next";
import { AdminPartners } from "@/components/admin/admin-partners";

export const metadata: Metadata = {
  title: "Partners",
  description:
    "Review kitchen applications, verify food-safety documents and manage the live partner directory across Karachi.",
};

export default function AdminPartnersPage() {
  return <AdminPartners />;
}
