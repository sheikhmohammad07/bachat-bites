import type { Metadata } from "next";
import Link from "next/link";
import { DealsBrowser } from "@/components/deals-browser";
import {
  ArrowLeft,
  Clock,
  MapPin,
  ShieldCheck,
  Store,
} from "@/components/icons";
import { getDeals } from "@/lib/server/deals";

export const metadata: Metadata = {
  title: "Today’s deals in Karachi — Bachat Bites",
  description:
    "Browse live surplus food boxes from Karachi’s top-rated kitchens. Up to 60% off, freshly packed today, pickup only across 8 neighbourhoods.",
};

const neighbourhoods = [
  "Bahadurabad",
  "Clifton",
  "Gulshan-e-Iqbal",
  "DHA Phase 6",
  "Zamzama",
  "North Nazimabad",
  "Saddar",
  "PECHS",
];

export default async function DealsPage() {
  const deals = await getDeals();
  const totalUnitsLeft = deals.reduce((sum, deal) => sum + deal.unitsLeft, 0);

  return (
    <div className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="dot-grid pointer-events-none absolute inset-x-0 top-0 h-[26rem] opacity-40"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-8 h-72 w-72 rounded-full bg-saffron/30 blur-3xl"
      />

      {/* Page header */}
      <section className="relative pb-4 pt-8 sm:pt-10">
        <div className="wrap">
          <nav aria-label="Breadcrumb" className="text-xs font-bold text-ink-soft">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 transition-colors hover:text-ink"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Home
            </Link>
            <span className="mx-2 text-ink/25" aria-hidden="true">
              /
            </span>
            <span className="text-ink" aria-current="page">
              Today’s deals
            </span>
          </nav>

          <div className="mt-6 grid items-end gap-8 lg:grid-cols-[1.15fr_0.85fr]">
            <div className="max-w-2xl">
              <p className="eyebrow text-leaf">
                <span className="h-2 w-2 rounded-full bg-chili motion-safe:animate-pulse" />
                Live right now · Karachi only
              </p>
              <h1 className="mt-3 font-display text-4xl font-extrabold leading-[1.02] tracking-tight sm:text-5xl lg:text-[3.4rem]">
                Today’s rescue boxes,{" "}
                <span className="font-serif text-[1.08em] font-medium italic text-leaf">
                  near you.
                </span>
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-ink-soft sm:text-lg">
                Fresh surplus from Karachi’s best kitchens — listed today,
                picked up today. Every box is packed fresh, never reheated, and
                priced at up to 60% off the menu.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-bold text-ink">
                <span className="inline-flex items-center gap-2">
                  <span className="grid h-8 w-8 place-items-center rounded-full border-2 border-ink bg-saffron">
                    <Store className="h-4 w-4" />
                  </span>
                  {deals.length} kitchens live
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="grid h-8 w-8 place-items-center rounded-full border-2 border-ink bg-leaf-tint text-leaf">
                    <Clock className="h-4 w-4" />
                  </span>
                  {totalUnitsLeft} boxes left today
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="grid h-8 w-8 place-items-center rounded-full border-2 border-ink bg-chili-soft text-chili">
                    <ShieldCheck className="h-4 w-4" />
                  </span>
                  Pay at pickup
                </span>
              </div>
            </div>

            <div className="rounded-[1.75rem] border-2 border-ink bg-ink p-5 text-cream shadow-pop sm:p-6">
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border-2 border-cream/20 bg-cream/[0.06] text-saffron">
                  <MapPin className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-display text-lg font-extrabold tracking-tight">
                    Pickup across Karachi
                  </p>
                  <p className="text-xs font-semibold text-cream/55">
                    8 neighbourhoods · No delivery fees, ever
                  </p>
                </div>
              </div>
              <ul className="mt-4 flex flex-wrap gap-1.5">
                {neighbourhoods.map((area) => (
                  <li
                    key={area}
                    className="rounded-full border-2 border-cream/15 bg-cream/[0.06] px-2.5 py-1 text-[0.7rem] font-bold text-cream/80"
                  >
                    {area}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <DealsBrowser deals={deals} />
    </div>
  );
}
