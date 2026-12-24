import type { Metadata } from "next";
import { ListingsManager } from "@/components/restaurant/listings-manager";

export const metadata: Metadata = {
  title: "Listings",
  description:
    "List tonight’s surplus boxes, set prices and pickup windows, pause or restock listings in seconds.",
};

export default function RestaurantListingsPage() {
  return <ListingsManager />;
}
