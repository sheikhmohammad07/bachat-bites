import type { Metadata } from "next";
import { ListingsManager } from "@/components/restaurant/listings-manager";
import { getPartnerDashboardData } from "@/lib/server/restaurant";

export const instant = false;

export const metadata: Metadata = {
  title: "Listings",
  description:
    "List tonight’s surplus boxes, set prices and pickup windows, pause or restock listings in seconds.",
};

export default async function RestaurantListingsPage() {
  const { listings, workspace } = await getPartnerDashboardData();
  return (
    <ListingsManager
      initialListings={listings}
      kitchenName={workspace.name}
      canPublish={workspace.status === "live"}
    />
  );
}
