import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DealDetail } from "@/components/deal-detail";
import {
  getActiveDealIds,
  getDealById,
  getRelatedDeals,
} from "@/lib/server/deals";

type DealPageProps = {
  params: Promise<{ id: string }>;
};

export async function generateStaticParams() {
  try {
    const ids = await getActiveDealIds();
    return ids.map((id) => ({ id }));
  } catch (error) {
    // Builds can run without a reachable/seeded database (e.g. preview envs).
    // Skip prerendering deal params; pages render on demand at request time.
    console.warn("[deals] Skipping static deal params:", error);
    return [];
  }
}

export async function generateMetadata({
  params,
}: DealPageProps): Promise<Metadata> {
  const { id } = await params;
  const deal = await getDealById(id);
  if (!deal) return { title: "Deal not found — Bachat Bites" };
  const discount = Math.round((1 - deal.price / deal.originalPrice) * 100);
  return {
    title: `${deal.title} · −${discount}% — Bachat Bites`,
    description: `${deal.description} Pickup in ${deal.area}, Karachi today between ${deal.pickup} — Rs. ${deal.price} instead of Rs. ${deal.originalPrice}.`,
  };
}

export default function DealPage({ params }: DealPageProps) {
  // `params` is URL data: keep the read inside Suspense so the rest of the
  // route can share a prefetched app shell.
  return (
    <Suspense fallback={<DealDetailSkeleton />}>
      <DealDetailContent params={params} />
    </Suspense>
  );
}

async function DealDetailContent({ params }: DealPageProps) {
  const { id } = await params;
  const deal = await getDealById(id);
  if (!deal) notFound();

  const related = await getRelatedDeals(deal);

  return <DealDetail deal={deal} related={related} />;
}

function DealDetailSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="relative overflow-hidden pb-28 lg:pb-0"
    >
      <span className="sr-only">Loading today’s deal…</span>
      <div
        aria-hidden="true"
        className="dot-grid pointer-events-none absolute inset-x-0 top-0 h-72 opacity-30"
      />
      <div className="wrap relative animate-pulse pb-20 pt-8 sm:pt-10">
        <div className="h-4 w-36 rounded-full bg-cream-deep" />
        <div className="mt-6 grid items-start gap-8 lg:grid-cols-[1.08fr_0.92fr] lg:gap-10">
          <div className="aspect-[4/3] rounded-[2rem] border-2 border-ink/15 bg-cream-deep" />
          <div className="space-y-4">
            <div className="h-4 w-28 rounded-full bg-cream-deep" />
            <div className="h-10 w-4/5 rounded-2xl bg-cream-deep" />
            <div className="h-4 w-1/2 rounded-full bg-cream-deep" />
            <div className="h-28 rounded-2xl border-2 border-ink/10 bg-paper" />
            <div className="h-14 rounded-full border-2 border-ink/10 bg-cream-deep" />
          </div>
        </div>
      </div>
    </div>
  );
}
