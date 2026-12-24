import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DealDetail } from "@/components/deal-detail";
import { deals } from "@/lib/data";

type DealPageProps = {
  params: Promise<{ id: string }>;
};

export function generateStaticParams() {
  return deals.map((deal) => ({ id: deal.id }));
}

export async function generateMetadata({
  params,
}: DealPageProps): Promise<Metadata> {
  const { id } = await params;
  const deal = deals.find((item) => item.id === id);
  if (!deal) return { title: "Deal not found — Bachat Bites" };
  const discount = Math.round((1 - deal.price / deal.originalPrice) * 100);
  return {
    title: `${deal.title} · −${discount}% — Bachat Bites`,
    description: `${deal.description} Pickup in ${deal.area}, Karachi today between ${deal.pickup} — Rs. ${deal.price} instead of Rs. ${deal.originalPrice}.`,
  };
}

export default async function DealPage({ params }: DealPageProps) {
  const { id } = await params;
  const deal = deals.find((item) => item.id === id);
  if (!deal) notFound();

  const related = deals
    .filter((item) => item.id !== deal.id)
    .sort((a, b) => {
      const sameA = a.cuisine === deal.cuisine ? 1 : 0;
      const sameB = b.cuisine === deal.cuisine ? 1 : 0;
      return sameB - sameA || a.distanceKm - b.distanceKm;
    })
    .slice(0, 3);

  return <DealDetail deal={deal} related={related} />;
}
