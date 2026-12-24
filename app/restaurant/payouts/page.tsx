import type { Metadata } from "next";
import { RestaurantPayouts } from "@/components/restaurant/restaurant-payouts";
import { getPartnerDashboardData } from "@/lib/server/restaurant";

export const instant = false;

export const metadata: Metadata = {
  title: "Payouts",
  description:
    "Follow your daily settlements, withdraw available balance early and view bank references.",
};

export default async function RestaurantPayoutsPage() {
  const { payouts, workspace } = await getPartnerDashboardData();
  return (
    <RestaurantPayouts initialPayouts={payouts} initialWorkspace={workspace} />
  );
}
