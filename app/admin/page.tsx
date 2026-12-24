import type { Metadata } from "next";
import { AdminOverview } from "@/components/admin/admin-overview";

export const metadata: Metadata = {
  title: "City overview",
  description:
    "Karachi marketplace overview — GMV, live orders, pending kitchen verifications and alerts needing attention.",
};

export default function AdminPage() {
  return <AdminOverview />;
}
