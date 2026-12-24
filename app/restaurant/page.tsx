import type { Metadata } from "next";
import { RestaurantOverview } from "@/components/restaurant/restaurant-overview";

export const metadata: Metadata = {
  title: "Overview",
  description:
    "Dastarkhwan Foods’ partner overview — recovered revenue, today’s live listings, incoming orders and payouts.",
};

export default function RestaurantPage() {
  return <RestaurantOverview />;
}
