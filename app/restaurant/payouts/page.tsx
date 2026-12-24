import type { Metadata } from "next";
import { RestaurantPayouts } from "@/components/restaurant/restaurant-payouts";

export const metadata: Metadata = {
  title: "Payouts",
  description:
    "Follow Dastarkhwan Foods’ daily settlements, withdraw available balance early and view bank references.",
};

export default function RestaurantPayoutsPage() {
  return <RestaurantPayouts />;
}
