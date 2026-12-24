import type { Metadata } from "next";
import { RestaurantOrders } from "@/components/restaurant/restaurant-orders";
import { getPartnerDashboardData } from "@/lib/server/restaurant";

export const instant = false;

export const metadata: Metadata = {
  title: "Orders",
  description:
    "Track incoming Bachat Bites reservations, start packing, mark boxes ready for pickup and hand them over.",
};

export default async function RestaurantOrdersPage() {
  const { orders, listings } = await getPartnerDashboardData();
  return <RestaurantOrders initialOrders={orders} listings={listings} />;
}
