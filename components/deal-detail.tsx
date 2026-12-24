"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/components/cart-provider";
import { DealCard, useSavedDeal } from "@/components/deal-card";
import {
  ArrowLeft,
  ArrowRight,
  Bag,
  Calendar,
  Check,
  Clock,
  Heart,
  MapPin,
  Minus,
  Plus,
  Receipt,
  ShieldCheck,
  Sparkle,
  Star,
  Store,
} from "@/components/icons";
import { formatRs, type Cuisine, type Deal } from "@/lib/data";

const insideByCuisine: Record<Cuisine, string[]> = {
  Desi: [
    "Generous main portion, packed hot",
    "Raita and salan on the side",
    "Salad, mint chutney and cutlery",
    "Sealed box with a pickup-time sticker",
  ],
  BBQ: [
    "Charcoal-grilled seekh, tikka and boti",
    "Puri paratha and onion salad",
    "Mint chutney and imli sauce",
    "Foil-wrapped to stay warm on the ride home",
  ],
  "Fast Food": [
    "Oven-fresh or freshly fried main",
    "Dips and sauce sachets",
    "Napkins and disposable cutlery",
    "Packed in a vented takeaway box",
  ],
  Bakery: [
    "Baker’s selection from today’s bake",
    "At least two savoury or sweet varieties",
    "Boxed so nothing gets squashed",
    "Best enjoyed the same evening",
  ],
  Healthy: [
    "Grilled protein plus fresh greens",
    "Dressing packed separately so it stays crisp",
    "Grains or corn for a filling base",
    "Fork, napkin and a chilled pack option",
  ],
};

const steps = [
  {
    n: "1",
    title: "Reserve your box",
    body: "Pick your quantity and confirm. You’ll get a pickup code instantly — no payment needed up front.",
    icon: Bag,
  },
  {
    n: "2",
    title: "Show up in the window",
    body: "Head to the kitchen during the pickup window shown on this page. Your box is packed fresh and waiting.",
    icon: Clock,
  },
  {
    n: "3",
    title: "Show your code, pay & go",
    body: "Show the code at the counter, pay by cash or card, and head home a hero. Cancel free up to 2 hours before.",
    icon: Receipt,
  },
];

export function DealDetail({
  deal,
  related,
}: {
  deal: Deal;
  related: Deal[];
}) {
  const { addMany, open } = useCart();
  const { saved, toggleSave } = useSavedDeal(deal.id);
  const soldOut = deal.unitsLeft <= 0;
  const maxQty = Math.max(0, Math.min(4, deal.unitsLeft));
  const [selectedQty, setSelectedQty] = useState(1);
  const qty = maxQty > 0 ? Math.min(selectedQty, maxQty) : 1;

  const discount = Math.round((1 - deal.price / deal.originalPrice) * 100);
  const claimed = Math.min(
    100,
    Math.max(
      0,
      Math.round(((deal.unitsTotal - deal.unitsLeft) / deal.unitsTotal) * 100),
    ),
  );
  const lowStock = !soldOut && deal.unitsLeft <= 4;
  const total = deal.price * qty;
  const totalOriginal = deal.originalPrice * qty;
  const totalSaving = totalOriginal - total;
  const inside = insideByCuisine[deal.cuisine];

  const reserveNow = () => {
    if (soldOut) return;
    addMany(deal, qty);
    open();
  };

  return (
    <div className="relative overflow-hidden pb-28 lg:pb-0">
      <div
        aria-hidden="true"
        className="dot-grid pointer-events-none absolute inset-x-0 top-0 h-72 opacity-30"
      />

      <div className="wrap relative pb-20 pt-8 sm:pt-10">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="text-xs font-bold text-ink-soft">
          <Link
            href="/deals"
            className="inline-flex items-center gap-1.5 transition-colors hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All today’s deals
          </Link>
          <span className="mx-2 text-ink/25" aria-hidden="true">
            /
          </span>
          <span className="text-ink" aria-current="page">
            {deal.title}
          </span>
        </nav>

        <div className="mt-6 grid items-start gap-8 lg:grid-cols-[1.08fr_0.92fr] lg:gap-10">
          {/* Left: photo + quick facts */}
          <div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] border-2 border-ink bg-cream-deep shadow-[8px_8px_0_0_rgba(20,35,27,0.92)]">
              <Image
                src={deal.image}
                alt={deal.imageAlt}
                fill
                priority
                sizes="(min-width: 1024px) 640px, 100vw"
                className="object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-ink/50 via-transparent to-ink/10"
              />

              <div className="absolute left-4 top-4 flex flex-wrap items-center gap-2">
                <span className="rounded-full border-2 border-ink bg-chili px-3 py-1 text-sm font-extrabold text-cream">
                  −{discount}% off
                </span>
                {deal.badge && (
                  <span className="rounded-full border-2 border-ink bg-saffron px-3 py-1 text-sm font-extrabold text-ink">
                    {deal.badge}
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={toggleSave}
                aria-pressed={saved}
                aria-label={
                  saved
                    ? `Remove ${deal.title} from your saved boxes`
                    : `Save ${deal.title} for later`
                }
                className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full border-2 border-ink bg-paper transition-colors hover:bg-chili-soft"
              >
                <Heart
                  className={`h-5 w-5 transition-colors ${
                    saved ? "fill-chili text-chili" : "text-ink"
                  }`}
                />
              </button>

              <span className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-cream/95 px-3.5 py-1.5 text-xs font-extrabold text-ink backdrop-blur-sm">
                <Clock className="h-4 w-4 shrink-0" />
                Pickup {deal.pickup}
              </span>
              <span className="absolute bottom-4 right-4 hidden items-center gap-1.5 rounded-full border-2 border-ink bg-cream/95 px-3.5 py-1.5 text-xs font-extrabold text-ink backdrop-blur-sm sm:inline-flex">
                <Calendar className="h-4 w-4 shrink-0 text-leaf" />
                Today only
              </span>
            </div>

            {/* Quick facts */}
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border-2 border-ink bg-paper p-3.5">
                <p className="flex items-center gap-1.5 text-[0.65rem] font-extrabold uppercase tracking-[0.12em] text-ink-soft">
                  <MapPin className="h-3.5 w-3.5 text-leaf" />
                  Pickup spot
                </p>
                <p className="mt-1.5 font-display text-sm font-extrabold leading-snug">
                  {deal.area}
                </p>
                <p className="text-xs font-semibold text-ink-soft">
                  {deal.distanceKm} km from you
                </p>
              </div>
              <div className="rounded-2xl border-2 border-ink bg-paper p-3.5">
                <p className="flex items-center gap-1.5 text-[0.65rem] font-extrabold uppercase tracking-[0.12em] text-ink-soft">
                  <Clock className="h-3.5 w-3.5 text-leaf" />
                  Pickup window
                </p>
                <p className="mt-1.5 font-display text-sm font-extrabold leading-snug">
                  Today
                </p>
                <p className="text-xs font-semibold text-ink-soft">
                  {deal.pickup}
                </p>
              </div>
              <div className="rounded-2xl border-2 border-ink bg-paper p-3.5">
                <p className="flex items-center gap-1.5 text-[0.65rem] font-extrabold uppercase tracking-[0.12em] text-ink-soft">
                  <Star className="h-3.5 w-3.5 text-leaf" />
                  Loved by foodies
                </p>
                <p className="mt-1.5 font-display text-sm font-extrabold leading-snug">
                  {deal.rating} / 5
                </p>
                <p className="text-xs font-semibold text-ink-soft">
                  {deal.reviews} reviews
                </p>
              </div>
            </div>
          </div>

          {/* Right: purchase panel */}
          <aside className="rounded-[2rem] border-2 border-ink bg-paper p-6 shadow-[8px_8px_0_0_rgba(20,35,27,0.92)] sm:p-7 lg:sticky lg:top-24">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 text-sm font-bold text-ink">
                <Store className="h-4 w-4 text-leaf" />
                {deal.restaurant}
                <span
                  role="img"
                  aria-label="Verified partner"
                  className="grid h-4.5 w-4.5 place-items-center rounded-full bg-leaf text-cream"
                >
                  <Check className="h-3 w-3" strokeWidth={3.2} />
                </span>
              </span>
              <span className="rounded-full border-2 border-ink bg-leaf-tint px-3 py-1 text-[0.68rem] font-extrabold text-leaf-deep">
                {deal.cuisine}
              </span>
            </div>

            <h1 className="mt-3 font-display text-3xl font-extrabold leading-[1.08] tracking-tight sm:text-4xl">
              {deal.title}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-ink-soft sm:text-base">
              {deal.description} Packed fresh for pickup in {deal.area} — never
              reheated, never yesterday’s food.
            </p>

            {/* Stock */}
            <div className="mt-5 rounded-2xl border-2 border-ink/10 bg-cream px-4 py-3.5">
              <div className="flex items-center justify-between gap-2 text-xs font-bold">
                <span
                  className={
                    soldOut
                      ? "text-ink-soft"
                      : lowStock
                        ? "text-chili"
                        : "text-leaf"
                  }
                >
                  {soldOut
                    ? "Sold out for today — all boxes claimed"
                    : lowStock
                      ? `Hurry — only ${deal.unitsLeft} left today`
                      : `${deal.unitsLeft} of ${deal.unitsTotal} boxes left`}
                </span>
                <span className="text-ink-soft">{claimed}% claimed</span>
              </div>
              <div className="mt-2 h-2.5 overflow-hidden rounded-full border-2 border-ink/10 bg-cream-deep">
                <div
                  className={`h-full rounded-full ${
                    soldOut
                      ? "bg-ink/25"
                      : lowStock
                        ? "bg-chili"
                        : "bg-saffron"
                  }`}
                  style={{ width: `${claimed}%` }}
                />
              </div>
            </div>

            {/* Price */}
            <div className="mt-5 flex flex-wrap items-end justify-between gap-3 border-t-2 border-dashed border-ink/10 pt-5">
              <div>
                <div className="flex flex-wrap items-baseline gap-x-2.5">
                  <span className="font-display text-4xl font-extrabold leading-none">
                    Rs. {formatRs(deal.price)}
                  </span>
                  <span className="text-base font-semibold text-ink-soft/70 line-through">
                    Rs. {formatRs(deal.originalPrice)}
                  </span>
                </div>
                <p className="mt-1.5 text-[0.7rem] font-extrabold uppercase tracking-wider text-leaf">
                  You save Rs. {formatRs(deal.originalPrice - deal.price)} per
                  box
                </p>
              </div>
              <span className="rounded-full border-2 border-ink bg-chili-soft px-3 py-1 font-display text-xs font-extrabold text-ink">
                −{discount}%
              </span>
            </div>

            {/* Quantity */}
            <div className="mt-5 flex items-center justify-between gap-4 rounded-2xl border-2 border-ink bg-cream p-3">
              <div>
                <p className="font-display text-sm font-extrabold">
                  How many boxes?
                </p>
                <p className="text-[0.7rem] font-semibold text-ink-soft">
                  {soldOut
                    ? "This box sold out for today"
                    : `Max ${maxQty} per rescue`}
                </p>
              </div>
              <div className="inline-flex items-center rounded-full border-2 border-ink bg-paper">
                <button
                  type="button"
                  onClick={() => setSelectedQty(Math.max(1, qty - 1))}
                  disabled={soldOut || qty <= 1}
                  aria-label="Decrease quantity"
                  className="grid h-10 w-10 place-items-center rounded-full transition-colors hover:bg-cream-deep disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span
                  aria-live="polite"
                  className="w-8 text-center font-display text-base font-extrabold"
                >
                  {soldOut ? 0 : qty}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedQty(Math.min(maxQty, qty + 1))}
                  disabled={soldOut || qty >= maxQty}
                  aria-label="Increase quantity"
                  className="grid h-10 w-10 place-items-center rounded-full transition-colors hover:bg-cream-deep disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Total */}
            <dl className="mt-4 space-y-1.5 text-sm font-semibold">
              <div className="flex justify-between">
                <dt className="text-ink-soft">
                  Menu value ({qty} {qty === 1 ? "box" : "boxes"})
                </dt>
                <dd className="text-ink-soft line-through">
                  Rs. {formatRs(totalOriginal)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-leaf">Your saving</dt>
                <dd className="text-leaf">− Rs. {formatRs(totalSaving)}</dd>
              </div>
              <div className="flex items-baseline justify-between border-t-2 border-dashed border-ink/10 pt-2.5">
                <dt className="font-display text-base font-extrabold">
                  Total at pickup
                </dt>
                <dd className="font-display text-2xl font-extrabold">
                  Rs. {formatRs(total)}
                </dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={reserveNow}
              disabled={soldOut}
              className="group mt-5 inline-flex h-14 w-full items-center justify-center gap-2.5 rounded-full border-2 border-ink bg-saffron px-6 font-display text-base font-bold text-ink shadow-pop transition-all hover:translate-x-[3px] hover:translate-y-[3px] hover:shadow-none disabled:cursor-not-allowed disabled:border-ink/20 disabled:bg-cream-deep disabled:text-ink-soft disabled:shadow-none disabled:hover:translate-x-0 disabled:hover:translate-y-0"
            >
              {soldOut ? (
                "Sold out for today"
              ) : (
                <>
                  Reserve {qty} {qty === 1 ? "box" : "boxes"} · Rs.{" "}
                  {formatRs(total)}
                  <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                </>
              )}
            </button>

            <ul className="mt-4 space-y-2 text-xs font-semibold text-ink-soft">
              <li className="flex items-start gap-2">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-leaf" />
                Pay cash or card at the counter — nothing charged today.
              </li>
              <li className="flex items-start gap-2">
                <Sparkle className="mt-0.5 h-4 w-4 shrink-0 text-saffron" />
                Free cancellation up to 2 hours before your pickup window.
              </li>
            </ul>
          </aside>
        </div>

        {/* Inside + pickup steps */}
        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          <div className="rounded-[1.75rem] border-2 border-ink bg-paper p-6 shadow-pop-sm sm:p-7">
            <p className="eyebrow text-leaf">What’s in the box</p>
            <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight">
              Usually inside
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
              Every kitchen packs whatever came out extra today, so the exact
              mix can vary slightly — but here’s what’s typically in a{" "}
              {deal.title}.
            </p>
            <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
              {inside.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 rounded-2xl border-2 border-ink/10 bg-cream px-3.5 py-3 text-sm font-semibold leading-snug"
                >
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 border-ink bg-leaf text-cream">
                    <Check className="h-3 w-3" strokeWidth={3.2} />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
            <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-ink-soft">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-leaf" />
              Exact address is shared after you reserve — {deal.restaurant} is
              in {deal.area}, Karachi.
            </p>
          </div>

          <div className="rounded-[1.75rem] border-2 border-ink bg-ink p-6 text-cream shadow-pop-sm sm:p-7">
            <p className="eyebrow text-saffron">Pickup, made easy</p>
            <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight">
              How pickup works
            </h2>
            <ol className="mt-5 space-y-4">
              {steps.map((step) => {
                const Icon = step.icon;
                return (
                  <li key={step.n} className="flex gap-4">
                    <span className="relative grid h-11 w-11 shrink-0 place-items-center rounded-2xl border-2 border-cream/20 bg-cream/[0.06] text-saffron">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="font-display text-base font-extrabold">
                        {step.title}
                      </p>
                      <p className="mt-0.5 text-sm leading-relaxed text-cream/65">
                        {step.body}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
            <div className="mt-6 flex items-center justify-between gap-3 rounded-2xl border-2 border-cream/15 bg-cream/[0.06] px-4 py-3">
              <p className="text-xs font-semibold text-cream/70">
                Pickup window today
              </p>
              <p className="inline-flex items-center gap-1.5 font-display text-sm font-extrabold text-saffron">
                <Clock className="h-4 w-4" />
                {deal.pickup}
              </p>
            </div>
          </div>
        </div>

        {/* Related */}
        {related.length > 0 && (
          <section aria-labelledby="related-heading" className="mt-16">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="eyebrow text-leaf">More rescues nearby</p>
                <h2
                  id="related-heading"
                  className="mt-2 font-display text-3xl font-extrabold tracking-tight"
                >
                  Other boxes you’ll{" "}
                  <span className="font-serif text-[1.08em] font-medium italic text-leaf">
                    love.
                  </span>
                </h2>
              </div>
              <Link
                href="/deals"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-leaf underline decoration-saffron decoration-2 underline-offset-4 transition-colors hover:text-ink"
              >
                See all today’s deals
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <DealCard key={item.id} deal={item} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Mobile sticky reserve bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t-2 border-ink bg-cream/95 px-4 py-3 backdrop-blur-xl lg:hidden">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="truncate font-display text-sm font-extrabold">
              {deal.title}
            </p>
            <p className="text-xs font-semibold text-ink-soft">
              {soldOut ? (
                "Sold out for today"
              ) : (
                <>
                  <span className="font-display text-base font-extrabold text-ink">
                    Rs. {formatRs(total)}
                  </span>{" "}
                  · {qty} {qty === 1 ? "box" : "boxes"}
                </>
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={reserveNow}
            disabled={soldOut}
            className="inline-flex h-12 shrink-0 items-center gap-2 rounded-full border-2 border-ink bg-saffron px-5 font-display text-sm font-bold text-ink shadow-pop-sm transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none disabled:cursor-not-allowed disabled:border-ink/20 disabled:bg-cream-deep disabled:text-ink-soft disabled:shadow-none disabled:hover:translate-x-0 disabled:hover:translate-y-0"
          >
            {soldOut ? "Sold out" : "Reserve now"}
            {!soldOut && <ArrowRight className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </div>
  );
}
