"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Clock,
  Globe,
  Leaf,
  Package,
  Receipt,
  Store,
  TrendingUp,
  Utensils,
  Wallet,
} from "@/components/icons";
import {
  BarChart,
  Panel,
  Pill,
  ProgressBar,
  StatCard,
  Toast,
  cn,
  type PillTone,
} from "@/components/dashboard-ui";
import { formatRs } from "@/lib/data";
import {
  partnerListings as seedListings,
  partnerOrders as seedOrders,
  partnerWeeklyBars,
  partnerWorkspace,
  type PartnerListing,
  type PartnerOrder,
  type PartnerOrderStatus,
} from "@/lib/restaurant-data";

const orderStatusMeta: Record<
  PartnerOrderStatus,
  { label: string; tone: PillTone }
> = {
  new: { label: "New", tone: "saffron" },
  preparing: { label: "Packing", tone: "chili-soft" },
  ready: { label: "Ready", tone: "leaf" },
  collected: { label: "Collected", tone: "neutral" },
  cancelled: { label: "Cancelled", tone: "neutral" },
};

const listingStatusMeta: Record<
  PartnerListing["status"],
  { label: string; tone: PillTone }
> = {
  live: { label: "Live", tone: "leaf" },
  sold_out: { label: "Sold out", tone: "neutral" },
  paused: { label: "Paused", tone: "chili-soft" },
  scheduled: { label: "Scheduled", tone: "saffron" },
};

const listingActionLabel: Record<PartnerListing["status"], string> = {
  live: "Pause",
  paused: "Go live",
  scheduled: "Go live",
  sold_out: "Restock +5",
};

function nextListingStatus(listing: PartnerListing): PartnerListing {
  if (listing.status === "live") return { ...listing, status: "paused" };
  if (listing.status === "paused")
    return {
      ...listing,
      status: listing.unitsLeft > 0 ? "live" : "sold_out",
    };
  if (listing.status === "scheduled") return { ...listing, status: "live" };
  return {
    ...listing,
    status: "live",
    unitsLeft: listing.unitsLeft + 5,
    unitsTotal: listing.unitsTotal + 5,
  };
}

export function RestaurantOverview() {
  const [listings, setListings] = useState(seedListings);
  const [orders, setOrders] = useState(seedOrders);
  const [toast, setToast] = useState<string | null>(null);

  const listingById = new Map(listings.map((listing) => [listing.id, listing]));
  const liveListings = listings.filter((listing) => listing.status === "live");
  const activeOrders = orders.filter(
    (order) =>
      order.status === "new" ||
      order.status === "preparing" ||
      order.status === "ready",
  );
  const newCount = orders.filter((order) => order.status === "new").length;
  const readyCount = orders.filter((order) => order.status === "ready").length;
  const tonightBoxes = activeOrders.reduce((sum, order) => sum + order.qty, 0);

  const toggleListing = (listing: PartnerListing) => {
    const updated = nextListingStatus(listing);
    setListings((prev) =>
      prev.map((item) => (item.id === listing.id ? updated : item)),
    );
    if (listing.status === "live") {
      setToast(`${listing.title} paused — foodies can’t reserve it right now.`);
    } else if (listing.status === "sold_out") {
      setToast(`5 more ${listing.title} boxes added and live.`);
    } else {
      setToast(`${listing.title} is live for Karachi foodies.`);
    }
  };

  const advanceOrder = (order: PartnerOrder) => {
    const listing = listingById.get(order.listingId);
    const nextStatus: PartnerOrderStatus | null =
      order.status === "new"
        ? "preparing"
        : order.status === "preparing"
          ? "ready"
          : order.status === "ready"
            ? "collected"
            : null;
    if (!nextStatus) return;
    setOrders((prev) =>
      prev.map((item) =>
        item.id === order.id ? { ...item, status: nextStatus } : item,
      ),
    );
    const label =
      nextStatus === "preparing"
        ? "is being packed"
        : nextStatus === "ready"
          ? "is ready for pickup"
          : "marked as collected";
    setToast(`${order.code}${listing ? ` · ${listing.title}` : ""} ${label}.`);
  };

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <p className="eyebrow text-leaf">
            <span className="h-2 w-2 rounded-full bg-leaf motion-safe:animate-pulse" />
            Partner dashboard · Friday, 25 Dec
          </p>
          <h1 className="mt-2.5 font-display text-3xl font-extrabold leading-[1.05] tracking-tight sm:text-4xl">
            Salaam, Usman.{" "}
            <span className="font-serif text-[1.08em] font-medium italic text-leaf">
              Tonight’s surplus is moving.
            </span>
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-soft sm:text-base">
            You’ve got {liveListings.length} live boxes, {newCount} new orders
            and {readyCount} waiting at the counter. Let’s make sure nothing
            goes in the bin.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/restaurant/orders"
            className="inline-flex h-12 items-center gap-2 rounded-full border-2 border-ink bg-paper px-5 font-display text-sm font-extrabold text-ink transition-colors hover:bg-saffron"
          >
            <Receipt className="h-4 w-4" />
            View orders
            {newCount > 0 && (
              <span className="grid h-5.5 min-w-5.5 place-items-center rounded-full border-2 border-ink bg-chili px-1.5 text-[0.62rem] font-extrabold text-cream">
                {newCount}
              </span>
            )}
          </Link>
          <Link
            href="/restaurant/listings"
            className="group inline-flex h-12 items-center gap-2 rounded-full border-2 border-ink bg-ink px-5 font-display text-sm font-extrabold text-cream shadow-pop-sm transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:bg-leaf hover:shadow-none"
          >
            <Package className="h-4 w-4" />
            List a box
          </Link>
        </div>
      </div>

      {/* Stats */}
      <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Recovered this week"
          value={`Rs ${formatRs(18400)}`}
          trend="+23% vs last week"
          note="Mon–Sun"
          icon={Wallet}
          tint="saffron"
        />
        <StatCard
          label="Boxes rescued"
          value="42"
          trend="+8 vs last week"
          note="this week"
          icon={Leaf}
          tint="paper"
        />
        <StatCard
          label="Waste diverted"
          value="38 kg"
          trend="2.4 kg today"
          note="≈ 95 kg CO₂e avoided"
          icon={Globe}
          tint="leaf"
        />
        <StatCard
          label="Ready to withdraw"
          value={`Rs ${formatRs(partnerWorkspace.availableBalance)}`}
          trend="Settles tomorrow"
          note="11:00 AM · Meezan •••• 4821"
          icon={TrendingUp}
          tint="ink"
        />
      </dl>

      <div className="grid gap-5 xl:grid-cols-[1.35fr_0.95fr]">
        {/* Left column */}
        <div className="space-y-5">
          {/* Revenue chart */}
          <Panel
            title="Recovered this week"
            description="Daily sales from rescued boxes · peak on Saturday"
            action={
              <Pill tone="leaf-soft">
                <TrendingUp className="h-3.5 w-3.5" />
                Rs 18,400 total
              </Pill>
            }
          >
            <div className="rounded-2xl border-2 border-ink/10 bg-cream p-4 sm:p-5">
              <BarChart
                data={partnerWeeklyBars}
                highlightIndex={5}
                heightClass="h-40"
                ariaLabel="Bar chart of recovered revenue by day, peaking Saturday at Rs 18,400"
              />
            </div>
            <div className="mt-4 grid grid-cols-3 gap-3 text-center">
              <div className="rounded-xl border-2 border-ink/10 bg-cream px-2 py-2.5">
                <p className="text-[0.62rem] font-extrabold uppercase tracking-wider text-ink-soft">
                  Avg. per box
                </p>
                <p className="mt-0.5 font-display text-lg font-extrabold">
                  Rs. 438
                </p>
              </div>
              <div className="rounded-xl border-2 border-ink/10 bg-cream px-2 py-2.5">
                <p className="text-[0.62rem] font-extrabold uppercase tracking-wider text-ink-soft">
                  Sell-through
                </p>
                <p className="mt-0.5 font-display text-lg font-extrabold">
                  91%
                </p>
              </div>
              <div className="rounded-xl border-2 border-ink/10 bg-cream px-2 py-2.5">
                <p className="text-[0.62rem] font-extrabold uppercase tracking-wider text-ink-soft">
                  Repeat foodies
                </p>
                <p className="mt-0.5 font-display text-lg font-extrabold">
                  38%
                </p>
              </div>
            </div>
          </Panel>

          {/* Today's listings */}
          <Panel
            title="Today’s listings"
            description={`${liveListings.length} live right now · tap pause or go live to update tonight’s availability`}
            action={
              <Link
                href="/restaurant/listings"
                className="inline-flex items-center gap-1 text-xs font-extrabold text-leaf underline decoration-saffron decoration-2 underline-offset-4 transition-colors hover:text-ink"
              >
                Manage boxes
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            }
          >
            <ul className="space-y-2.5">
              {listings.slice(0, 5).map((listing) => {
                const meta = listingStatusMeta[listing.status];
                const sold = listing.unitsTotal - listing.unitsLeft;
                return (
                  <li
                    key={listing.id}
                    className="flex flex-col gap-3 rounded-2xl border-2 border-ink/10 bg-cream p-3 sm:flex-row sm:items-center"
                  >
                    <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border-2 border-ink/10 bg-cream-deep">
                      <Image
                        src={listing.image}
                        alt={listing.imageAlt}
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate text-sm font-extrabold">
                          {listing.title}
                        </p>
                        <Pill tone={meta.tone}>{meta.label}</Pill>
                      </div>
                      <p className="mt-0.5 text-[0.7rem] font-semibold text-ink-soft">
                        Rs. {formatRs(listing.price)} ·{" "}
                        {listing.unitsLeft > 0
                          ? `${listing.unitsLeft} of ${listing.unitsTotal} left`
                          : "Sold out"}{" "}
                        · Pickup {listing.pickup}
                      </p>
                      <div className="mt-2 max-w-[240px]">
                        <ProgressBar
                          value={sold}
                          max={listing.unitsTotal}
                          tone={
                            listing.status === "live"
                              ? "leaf"
                              : listing.status === "paused"
                                ? "chili"
                                : "saffron"
                          }
                          label={`${sold} of ${listing.unitsTotal} boxes sold`}
                        />
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleListing(listing)}
                      className={cn(
                        "inline-flex h-9 shrink-0 items-center justify-center rounded-full border-2 border-ink px-3.5 font-display text-xs font-extrabold transition-colors",
                        listing.status === "live"
                          ? "bg-paper text-ink hover:bg-chili-soft"
                          : "bg-saffron text-ink hover:bg-paper",
                      )}
                    >
                      {listingActionLabel[listing.status]}
                    </button>
                  </li>
                );
              })}
            </ul>
          </Panel>
        </div>

        {/* Right column */}
        <div className="space-y-5">
          {/* Incoming orders */}
          <Panel
            title="Incoming orders"
            description={`${tonightBoxes} boxes to hand over tonight`}
            action={
              <Link
                href="/restaurant/orders"
                className="inline-flex items-center gap-1 text-xs font-extrabold text-leaf underline decoration-saffron decoration-2 underline-offset-4 transition-colors hover:text-ink"
              >
                All orders
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            }
          >
            {activeOrders.length === 0 ? (
              <p className="rounded-2xl border-2 border-dashed border-ink/20 bg-cream px-4 py-6 text-center text-sm font-semibold text-ink-soft">
                All caught up — every order has been handed over.
              </p>
            ) : (
              <ul className="space-y-2.5">
                {activeOrders.slice(0, 4).map((order) => {
                  const listing = listingById.get(order.listingId);
                  const meta = orderStatusMeta[order.status];
                  if (!listing) return null;
                  const actionLabel =
                    order.status === "new"
                      ? "Start packing"
                      : order.status === "preparing"
                        ? "Mark ready"
                        : "Mark collected";
                  return (
                    <li
                      key={order.id}
                      className="rounded-2xl border-2 border-ink/10 bg-cream p-3.5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="flex flex-wrap items-center gap-2">
                            <span className="font-display text-sm font-extrabold">
                              {order.code}
                            </span>
                            <Pill tone={meta.tone}>{meta.label}</Pill>
                          </p>
                          <p className="mt-1 truncate text-sm font-bold">
                            {order.qty} × {listing.title}
                          </p>
                          <p className="mt-0.5 text-[0.7rem] font-semibold text-ink-soft">
                            {order.customer} · Pickup {order.pickup}
                          </p>
                        </div>
                        <span className="shrink-0 font-display text-sm font-extrabold">
                          Rs. {formatRs(listing.price * order.qty)}
                        </span>
                      </div>
                      <div className="mt-3 flex items-center justify-between gap-3">
                        <span className="inline-flex items-center gap-1.5 text-[0.68rem] font-bold text-ink-soft">
                          <Clock className="h-3.5 w-3.5 text-leaf" />
                          {order.placedAt.replace("Today · ", "")}
                        </span>
                        <button
                          type="button"
                          onClick={() => advanceOrder(order)}
                          className="inline-flex h-8 items-center gap-1.5 rounded-full border-2 border-ink bg-ink px-3 font-display text-[0.68rem] font-extrabold text-cream transition-colors hover:bg-leaf"
                        >
                          <Check className="h-3.5 w-3.5" strokeWidth={2.8} />
                          {actionLabel}
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </Panel>

          {/* Payout snapshot */}
          <Panel tone="ink" className="relative overflow-hidden">
            <div
              aria-hidden="true"
              className="dot-grid-light pointer-events-none absolute inset-0 opacity-30"
            />
            <div className="relative">
              <div className="flex items-center justify-between gap-3">
                <p className="eyebrow text-saffron">
                  <Wallet className="h-4 w-4" />
                  Next payout
                </p>
                <Pill tone="saffron">Daily</Pill>
              </div>
              <p className="mt-3 font-display text-3xl font-extrabold tracking-tight">
                Rs {formatRs(partnerWorkspace.availableBalance)}
              </p>
              <p className="mt-1 text-xs font-semibold text-cream/60">
                Arrives {partnerWorkspace.nextPayout.toLowerCase()} in Meezan
                Bank •••• {partnerWorkspace.payoutAccount.last4}
              </p>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-xl border-2 border-cream/15 bg-cream/[0.06] px-3 py-2.5">
                  <p className="text-[0.6rem] font-extrabold uppercase tracking-wider text-cream/50">
                    Pending clearance
                  </p>
                  <p className="mt-0.5 font-display text-base font-extrabold">
                    Rs {formatRs(partnerWorkspace.pendingClearance)}
                  </p>
                </div>
                <div className="rounded-xl border-2 border-cream/15 bg-cream/[0.06] px-3 py-2.5">
                  <p className="text-[0.6rem] font-extrabold uppercase tracking-wider text-cream/50">
                    Lifetime recovered
                  </p>
                  <p className="mt-0.5 font-display text-base font-extrabold">
                    Rs {formatRs(partnerWorkspace.lifetimeRecovered)}
                  </p>
                </div>
              </div>
              <Link
                href="/restaurant/payouts"
                className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border-2 border-ink bg-saffron px-5 font-display text-sm font-extrabold text-ink transition-colors hover:bg-paper"
              >
                View payouts
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Panel>
        </div>
      </div>

      {/* Bottom row */}
      <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
        <Panel
          title="Tonight’s pickup windows"
          description="How the evening is shaping up across your kitchen"
          action={
            <Pill tone="neutral">
              <Clock className="h-3.5 w-3.5" />
              Live schedule
            </Pill>
          }
        >
          <ol className="relative space-y-3 before:absolute before:bottom-3 before:left-[13px] before:top-3 before:w-0.5 before:bg-ink/10">
            {[
              {
                window: "6:00 – 9:00 PM",
                label: "Cake & bake boxes",
                count: orders.filter((o) => o.pickup === "6:00 – 9:00 PM").length,
              },
              {
                window: "7:00 – 9:00 PM",
                label: "Bun & curry combo",
                count: orders.filter((o) => o.pickup === "7:00 – 9:00 PM").length,
              },
              {
                window: "8:30 – 10:30 PM",
                label: "Naan, karahi & samosa",
                count: orders.filter((o) => o.pickup === "8:30 – 10:30 PM").length,
              },
              {
                window: "9:00 – 11:00 PM",
                label: "Chicken biryani jumbo",
                count: orders.filter((o) => o.pickup === "9:00 – 11:00 PM").length,
              },
            ].map((slot, index) => (
              <li key={slot.window} className="relative flex gap-3.5">
                <span
                  className={cn(
                    "z-10 grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 border-ink font-display text-[0.65rem] font-extrabold",
                    index === 1
                      ? "bg-saffron text-ink"
                      : "bg-paper text-ink",
                  )}
                >
                  {slot.count}
                </span>
                <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-ink/10 bg-cream px-3.5 py-2.5">
                  <div>
                    <p className="font-display text-sm font-extrabold">
                      {slot.window}
                    </p>
                    <p className="text-[0.68rem] font-semibold text-ink-soft">
                      {slot.label}
                    </p>
                  </div>
                  <span className="text-[0.68rem] font-extrabold text-leaf">
                    {slot.count === 0
                      ? "No pickups"
                      : `${slot.count} ${slot.count === 1 ? "order" : "orders"}`}
                  </span>
                </div>
              </li>
            ))}
          </ol>
        </Panel>

        <Panel tone="ink" className="relative overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-leaf/30 blur-3xl"
          />
          <div className="relative">
            <p className="eyebrow text-saffron">
              <Leaf className="h-4 w-4" />
              Your impact this week
            </p>
            <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight">
              Good food kept out of the bin.
            </h2>
            <dl className="mt-5 grid grid-cols-3 gap-3">
              {[
                { value: "42", label: "Boxes rescued" },
                { value: "38 kg", label: "Waste diverted" },
                { value: "18", label: "New foodies" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border-2 border-cream/15 bg-cream/[0.06] px-3 py-3"
                >
                  <dd className="font-display text-2xl font-extrabold leading-none">
                    {stat.value}
                  </dd>
                  <dt className="mt-1.5 text-[0.65rem] font-semibold text-cream/55">
                    {stat.label}
                  </dt>
                </div>
              ))}
            </dl>
            <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl border-2 border-cream/15 bg-cream/[0.06] px-4 py-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 border-ink bg-saffron text-ink">
                <Utensils className="h-5 w-5" />
              </span>
              <p className="text-xs font-semibold leading-relaxed text-cream/70">
                That’s about{" "}
                <span className="font-extrabold text-cream">
                  Rs 18,400 recovered
                </span>{" "}
                and{" "}
                <span className="font-extrabold text-cream">
                  95 kg CO₂e avoided
                </span>{" "}
                — roughly 4 tree-months. Keep it up, chef.
              </p>
            </div>
            <p className="mt-4 flex items-center gap-2 text-[0.68rem] font-semibold text-cream/45">
              <Store className="h-3.5 w-3.5 text-saffron" />
              {partnerWorkspace.name} · {partnerWorkspace.meta}
            </p>
          </div>
        </Panel>
      </div>

      {toast && (
        <Toast
          message={toast}
          tone="good"
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}
