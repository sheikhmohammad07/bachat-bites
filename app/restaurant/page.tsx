import type { Metadata } from "next";
import { RestaurantOverview } from "@/components/restaurant/restaurant-overview";
import { getPartnerDashboardData } from "@/lib/server/restaurant";
import { formatDayMonth, formatWeekday } from "@/lib/server/time";

export const instant = false;

export const metadata: Metadata = {
  title: "Overview",
  description:
    "Your partner overview — recovered revenue, today’s live listings, incoming orders and payouts.",
};

export default async function RestaurantPage() {
  const { workspace, listings, orders, weeklyBars } =
    await getPartnerDashboardData();
  const now = new Date();
  const todayLabel = `${formatWeekday(now)}, ${formatDayMonth(now)}`;
  return (
    <RestaurantOverview
      initialWorkspace={workspace}
      initialListings={listings}
      initialOrders={orders}
      weeklyBars={weeklyBars}
      todayLabel={todayLabel}
    />
  );
}
