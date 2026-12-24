import type { Metadata } from "next";
import { AdminCustomers } from "@/components/admin/admin-customers";

export const metadata: Metadata = {
  title: "Customers",
  description:
    "Search foodies across Karachi, review rescue history and savings, send goodwill credit and manage blocked accounts.",
};

export default function AdminCustomersPage() {
  return <AdminCustomers />;
}
