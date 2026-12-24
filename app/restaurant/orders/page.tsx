import type { Metadata } from "next";
import { RestaurantOrders } from "@/components/restaurant/restaurant-orders";

export const metadata: Metadata = {
  title: "Orders",
  description:
    "Track incoming Bachat Bites reservations, start packing, mark boxes ready for pickup and hand them over.",
};

export default function RestaurantOrdersPage() {
  return <RestaurantOrders />;
}
