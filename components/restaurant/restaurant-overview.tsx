"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
import { apiRequest } from "@/lib/api-client";
import type {
  PartnerListing,
  PartnerOrder,
  PartnerOrderStatus,
  PartnerWorkspace,
  WeeklyBar,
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

type OverviewToast = { message: string; tone: "good" | "warn" };

export function RestaurantOverview({
  initialWorkspace,
  initialListings,
  initialOrders,
  weeklyBars,
  todayLabel,
}: {
  initialWorkspace: PartnerWorkspace;
  initialListings: PartnerListing[];
  initialOrders: PartnerOrder[];
  weeklyBars: WeeklyBar[];
  todayLabel: string;
}) {
  const router = useRouter();
  const [workspace] = useState(initialWorkspace);
  const [listings, setListings] = useState(initialListings);
  const [orders, setOrders] = useState(initialOrders);
  const [toast, setToast] = useState<OverviewToast | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const listingById = useMemo(
    () => new Map(listings.map((listing) => [listing.id, listing])),
    [listings],
  );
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

  const weeklyTotal = weeklyBars.reduce((sum, bar) => sum + bar.amount, 0);
  const peakIndex = weeklyBars.reduce(
    (best, bar, index) => (bar.amount > weeklyBars[best].amount ? index : best),
    0,
  );
  const weeklyBoxes = orders
    .filter((order) => order.status === "collected")
    .reduce((sum, order) => sum + order.qty, 0);
  const avgPerBox = weeklyBoxes > 0 ? Math.round(weeklyTotal / weeklyBoxes) : 0;
  const unitsTotal = listings.reduce(
    (sum, listing) => sum + listing.unitsTotal,
    0,
  );
  const unitsSold = listings.reduce(
    (sum, listing) => sum + (listing.unitsTotal - listing.unitsLeft),
    0,
  );
  const sellThrough =
    unitsTotal > 0 ? Math.round((unitsSold / unitsTotal) * 100) : 0;
  const customerCounts = new Map<string, number>();
  for (const order of orders) {
    customerCounts.set(
      order.customer,
      (customerCounts.get(order.customer) ?? 0) + 1,
    );
  }
  const repeatOrders = orders.filter(
    (order) => (customerCounts.get(order.customer) ?? 0) > 1,
  ).length;
  const repeatShare =
    orders.length > 0 ? Math.round((repeatOrders / orders.length) * 100) : 0;
  const wasteKg = Math.round(weeklyBoxes * 0.9);
  const co2Kg = Math.round(wasteKg * 2.5);
  const treeMonths = Math.max(1, Math.round(co2Kg / 24));
  const uniqueFoodies = customerCounts.size;

  const pickupWindows = useMemo(() => {
    const slots = new Map<
      string,
      { window: string; label: string; count: number }
    >();
    for (const listing of listings) {
      if (!slots.has(listing.pickup)) {
        slots.set(listing.pickup, {
          window: listing.pickup,
          label: listing.title,
          count: 0,
        });
      }
    }
    for (const order of activeOrders) {
      const slot = slots.get(order.pickup);
      if (slot) slot.count += 1;
    }
    return Array.from(slots.values()).slice(0, 4);
  }, [listings, activeOrders]);

  const toggleListing = async (listing: PartnerListing) => {
    if (busy) return;
    setBusy(listing.id);
    try {
      const data = await apiRequest<{ ok: true; listings: PartnerListing[] }>(
        "/api/partner/listings",
        { method: "PATCH", body: { id: listing.id } },
      );
      setListings(data.listings);
      if (listing.status === "live") {
        setToast({
          message: `${listing.title} paused — foodies can’t reserve it right now.`,
          tone: "good",
        });
      } else if (listing.status === "sold_out") {
        setToast({
          message: `5 more ${listing.title} boxes added and live.`,
          tone: "good",
        });
      } else {
        setToast({
          message: `${listing.title} is live for Karachi foodies.`,
          tone: "good",
        });
      }
      router.refresh();
    } catch (error) {
      setToast({
        message:
          error instanceof Error
            ? error.message
            : "Could not update that listing. Please try again.",
        tone: "warn",
      });
    } finally {
      setBusy(null);
    }
  };

  const advanceOrder = async (order: PartnerOrder) => {
    const listing = listingById.get(order.listingId);
    const nextStatus: PartnerOrderStatus | null =
      order.status === "new"
        ? "preparing"
        : order.status === "preparing"
          ? "ready"
          : order.status === "ready"
            ? "collected"
            : null;
    if (!nextStatus || busy) return;
    setBusy(order.id);
    try {
      const data = await apiRequest<{ ok: true; orders: PartnerOrder[] }>(
        `/api/partner/orders/${order.id}`,
        { method: "PATCH", body: { status: nextStatus } },
      );
      setOrders(data.orders);
      const label =
        nextStatus === "preparing"
          ? "is being packed"
          : nextStatus === "ready"
            ? "is ready for pickup"
            : "marked as collected";
      setToast({
        message: `${order.code}${listing ? ` · ${listing.title}` : ""} ${label}.`,
        tone: "good",
      });
      router.refresh();
    } catch (error) {
      setToast({
        message:
          error instanceof Error
            ? error.message
            : "Could not update that order. Please try again.",
        tone: "warn",
      });
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <p className="eyebrow text-leaf">
            <span className="h-2 w-2 rounded-full bg-leaf motion-safe:animate-pulse" />
            Partner dashboard · {todayLabel}
          </p>
          <h1 className="mt-2.5 font-display text-3xl font-extrabold leading-[1.05] tracking-tight sm:text-4xl">
            Salaam, {workspace.user.name.split(" ")[0]}.{" "}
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
          value={`Rs ${formatRs(weeklyTotal)}`}
          trend={`Peak ${weeklyBars[peakIndex]?.day ?? "—"}`}
          note="Last 7 days"
          icon={Wallet}
          tint="saffron"
        />
        <StatCard
          label="Boxes rescued"
          value={weeklyBoxes}
          trend="Collected orders"
          note="across your kitchen"
          icon={Leaf}
          tint="paper"
        />
        <StatCard
          label="Waste diverted"
          value={`${wasteKg} kg`}
          trend={`${co2Kg} kg CO₂e avoided`}
          note="estimated from rescued boxes"
          icon={Globe}
          tint="leaf"
        />
        <StatCard
          label="Ready to withdraw"
          value={`Rs ${formatRs(workspace.availableBalance)}`}
          trend={workspace.nextPayout}
          note={`${workspace.payoutAccount.bank} •••• ${workspace.payoutAccount.last4}`}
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
            description={`Daily sales from rescued boxes · peak on ${weeklyBars[peakIndex]?.day ?? "—"}`}
            action={
              <Pill tone="leaf-soft">
                <TrendingUp className="h-3.5 w-3.5" />
                Rs {formatRs(weeklyTotal)} total
              </Pill>
            }
          >
            <div className="rounded-2xl border-2 border-ink/10 bg-cream p-4 sm:p-5">
              <BarChart
                data={weeklyBars}
                highlightIndex={peakIndex}
                heightClass="h-40"
                ariaLabel={`Bar chart of recovered revenue by day, peaking at Rs ${formatRs(weeklyBars[peakIndex]?.amount ?? 0)}`}
              />
            </div>
            <div className="mt-4 grid grid-cols-3 gap-3 text-center">
              <div className="rounded-xl border-2 border-ink/10 bg-cream px-2 py-2.5">
                <p className="text-[0.62rem] font-extrabold uppercase tracking-wider text-ink-soft">
                  Avg. per box
                </p>
                <p className="mt-0.5 font-display text-lg font-extrabold">
                  Rs. {formatRs(avgPerBox)}
                </p>
              </div>
              <div className="rounded-xl border-2 border-ink/10 bg-cream px-2 py-2.5">
                <p className="text-[0.62rem] font-extrabold uppercase tracking-wider text-ink-soft">
                  Sell-through
                </p>
                <p className="mt-0.5 font-display text-lg font-extrabold">
                  {sellThrough}%
                </p>
              </div>
              <div className="rounded-xl border-2 border-ink/10 bg-cream px-2 py-2.5">
                <p className="text-[0.62rem] font-extrabold uppercase tracking-wider text-ink-soft">
                  Repeat foodies
                </p>
                <p className="mt-0.5 font-display text-lg font-extrabold">
                  {repeatShare}%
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
                      onClick={() => void toggleListing(listing)}
                      disabled={busy === listing.id}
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
                            {order.qty} × {listing?.title ?? "Surplus box"}
                          </p>
                          <p className="mt-0.5 text-[0.7rem] font-semibold text-ink-soft">
                            {order.customer} · Pickup {order.pickup}
                          </p>
                        </div>
                        <span className="shrink-0 font-display text-sm font-extrabold">
                          Rs.{" "}
                          {formatRs(
                            order.amount ??
                              (listing ? listing.price * order.qty : 0),
                          )}
                        </span>
                      </div>
                      <div className="mt-3 flex items-center justify-between gap-3">
                        <span className="inline-flex items-center gap-1.5 text-[0.68rem] font-bold text-ink-soft">
                          <Clock className="h-3.5 w-3.5 text-leaf" />
                          {order.placedAt.replace("Today · ", "")}
                        </span>
                        <button
                          type="button"
                          onClick={() => void advanceOrder(order)}
                          disabled={busy === order.id}
                          className="inline-flex h-8 items-center gap-1.5 rounded-full border-2 border-ink bg-ink px-3 font-display text-[0.68rem] font-extrabold text-cream transition-colors hover:bg-leaf disabled:opacity-50"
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
                Rs {formatRs(workspace.availableBalance)}
              </p>
              <p className="mt-1 text-xs font-semibold text-cream/60">
                Arrives {workspace.nextPayout.toLowerCase()} in{" "}
                {workspace.payoutAccount.bank} ••••{" "}
                {workspace.payoutAccount.last4}
              </p>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-xl border-2 border-cream/15 bg-cream/[0.06] px-3 py-2.5">
                  <p className="text-[0.6rem] font-extrabold uppercase tracking-wider text-cream/50">
                    Pending clearance
                  </p>
                  <p className="mt-0.5 font-display text-base font-extrabold">
                    Rs {formatRs(workspace.pendingClearance)}
                  </p>
                </div>
                <div className="rounded-xl border-2 border-cream/15 bg-cream/[0.06] px-3 py-2.5">
                  <p className="text-[0.6rem] font-extrabold uppercase tracking-wider text-cream/50">
                    Lifetime recovered
                  </p>
                  <p className="mt-0.5 font-display text-base font-extrabold">
                    Rs {formatRs(workspace.lifetimeRecovered)}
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
            {pickupWindows.length === 0 && (
              <li className="rounded-2xl border-2 border-dashed border-ink/20 bg-cream px-4 py-5 text-center text-sm font-semibold text-ink-soft">
                Add a listing to see tonight’s pickup windows.
              </li>
            )}
            {pickupWindows.map((slot, index) => (
              <li key={slot.window} className="relative flex gap-3.5">
                <span
                  className={cn(
                    "z-10 grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 border-ink font-display text-[0.65rem] font-extrabold",
                    index === 0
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
                { value: `${weeklyBoxes}`, label: "Boxes rescued" },
                { value: `${wasteKg} kg`, label: "Waste diverted" },
                { value: `${uniqueFoodies}`, label: "Foodies served" },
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
                  Rs {formatRs(weeklyTotal)} recovered
                </span>{" "}
                and{" "}
                <span className="font-extrabold text-cream">
                  {co2Kg} kg CO₂e avoided
                </span>{" "}
                — roughly {treeMonths} tree-months. Keep it up, chef.
              </p>
            </div>
            <p className="mt-4 flex items-center gap-2 text-[0.68rem] font-semibold text-cream/45">
              <Store className="h-3.5 w-3.5 text-saffron" />
              {workspace.name} · {workspace.meta}
            </p>
          </div>
        </Panel>
      </div>

      {toast && (
        <Toast
          message={toast.message}
          tone={toast.tone}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}
