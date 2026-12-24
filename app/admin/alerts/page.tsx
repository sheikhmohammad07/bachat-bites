import type { Metadata } from "next";
import { AdminAlerts } from "@/components/admin/admin-alerts";

export const metadata: Metadata = {
  title: "Alerts",
  description:
    "Triage food-safety reports, refund requests, compliance expiries and quality dips across the Karachi marketplace.",
};

export default function AdminAlertsPage() {
  return <AdminAlerts />;
}
