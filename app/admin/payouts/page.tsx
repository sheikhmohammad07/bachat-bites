import type { Metadata } from "next";
import { AdminPayouts } from "@/components/admin/admin-payouts";

export const metadata: Metadata = {
  title: "Payouts",
  description:
    "Approve partner settlements, release held payouts, review commission and keep the Bachat Bites ledger clean.",
};

export default function AdminPayoutsPage() {
  return <AdminPayouts />;
}
