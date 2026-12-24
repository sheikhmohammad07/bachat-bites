import type { Metadata } from "next";
import { AdminOrders } from "@/components/admin/admin-orders";

export const metadata: Metadata = {
  title: "Live orders",
  description:
    "Track every live reservation across Karachi, review flagged orders, resolve issues and issue refunds.",
};

export default function AdminOrdersPage() {
  return <AdminOrders />;
}
