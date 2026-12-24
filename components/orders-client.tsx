"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  Check,
  CheckCircle,
  Clock,
  MapPin,
  Receipt,
  RefreshCw,
  Star,
  Store,
} from "@/components/icons";
import {
  activeOrders as seedActive,
  pastOrders as seedPast,
  type ActiveOrder,
  type PastOrder,
} from "@/lib/customer-data";
import { deals, formatRs, type Deal } from "@/lib/data";

const dealById = new Map(deals.map((deal) => [deal.id, deal]));

type Tab = "active" | "past";

const timelineSteps = ["Reserved", "Packing", "Ready", "Collected"] as const;

const statusMeta: Record<
  ActiveOrder["status"],
  { label: string; pill: string }
> = {
  reserved: {
    label: "Reserved",
    pill: "border-ink bg-saffron-soft text-ink",
  },
  packing: {
    label: "Being packed",
    pill: "border-ink bg-chili-soft text-ink",
  },
  ready: {
    label: "Ready for pickup",
    pill: "border-ink bg-leaf text-cream",
  },
};

const statusIndex: Record<ActiveOrder["status"], number> = {
  reserved: 0,
  packing: 1,
  ready: 2,
};

function Stars({
  value,
  label,
  onRate,
  size = "h-4 w-4",
}: {
  value: number;
  label: string;
  onRate?: (rating: number) => void;
  size?: string;
}) {
  return (
    <div
      role={onRate ? "group" : "img"}
      aria-label={onRate ? label : `${label}: ${value} out of 5`}
      className="inline-flex items-center gap-0.5"
    >
      {[1, 2, 3, 4, 5].map((star) =>
        onRate ? (
          <button
            key={star}
            type="button"
            onClick={() => onRate(star)}
            aria-label={`Rate ${star} ${star === 1 ? "star" : "stars"}`}
            aria-pressed={star <= value}
            className="grid h-7 w-7 place-items-center rounded-full transition-colors hover:bg-saffron-soft"
          >
            <Star
              className={`${size} transition-colors ${
                star <= value ? "fill-saffron text-ink" : "text-ink/30"
              }`}
            />
          </button>
        ) : (
          <Star
            key={star}
            className={`${size} ${
              star <= value ? "fill-saffron text-ink" : "text-ink/25"
            }`}
          />
        ),
      )}
    </div>
  );
}

function ActiveOrderCard({
  order,
  deal,
  onCollect,
}: {
  order: ActiveOrder;
  deal: Deal;
  onCollect: (order: ActiveOrder) => void;
}) {
  const currentStep = statusIndex[order.status];
  const meta = statusMeta[order.status];
  const total = deal.price * order.qty;
  const saving = (deal.originalPrice - deal.price) * order.qty;

  return (
    <article className="overflow-hidden rounded-[1.75rem] border-2 border-ink bg-paper shadow-[6px_6px_0_0_rgba(20,35,27,0.92)]">
      <div className="flex flex-col gap-5 p-5 sm:p-6 lg:flex-row lg:items-stretch">
        {/* Deal summary */}
        <div className="flex min-w-0 flex-1 gap-4">
          <Link
            href={`/deals/${deal.id}`}
            aria-label={`View ${deal.title}`}
            className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl border-2 border-ink bg-cream-deep sm:h-28 sm:w-28"
          >
            <Image
              src={deal.image}
              alt={deal.imageAlt}
              fill
              sizes="112px"
              className="object-cover transition-transform duration-500 hover:scale-105"
            />
          </Link>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border-2 px-2.5 py-1 text-[0.65rem] font-extrabold uppercase tracking-[0.1em] ${meta.pill}`}
              >
                {order.status === "ready" && (
                  <span className="h-1.5 w-1.5 rounded-full bg-cream motion-safe:animate-pulse" />
                )}
                {meta.label}
              </span>
              <span className="text-[0.68rem] font-bold text-ink-soft">
                {order.qty} {order.qty === 1 ? "box" : "boxes"}
              </span>
            </div>
            <h2 className="mt-2 font-display text-xl font-extrabold leading-snug tracking-tight sm:text-2xl">
              <Link
                href={`/deals/${deal.id}`}
                className="transition-colors hover:text-leaf"
              >
                {deal.title}
              </Link>
            </h2>
            <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-ink-soft">
              <span className="inline-flex items-center gap-1.5">
                <Store className="h-3.5 w-3.5 text-leaf" />
                <span className="font-bold text-ink">{deal.restaurant}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5" />
                {deal.area}, Karachi
              </span>
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink/15 bg-cream px-3 py-1 text-xs font-bold">
                <Clock className="h-3.5 w-3.5 text-leaf" />
                Pickup {order.window}
              </span>
              <span className="text-xs font-semibold text-ink-soft">
                Placed {order.placedAt}
              </span>
            </div>

            <p className="mt-3 rounded-2xl border-2 border-ink/10 bg-leaf-tint px-3.5 py-2.5 text-xs font-semibold leading-relaxed text-leaf-deep">
              {order.note}
            </p>
          </div>
        </div>

        {/* Code + actions */}
        <div className="flex w-full shrink-0 flex-col justify-between gap-4 rounded-2xl border-2 border-dashed border-ink bg-cream p-4 lg:w-60">
          <div className="text-center">
            <p className="text-[0.62rem] font-extrabold uppercase tracking-[0.16em] text-ink-soft">
              Pickup code
            </p>
            <p className="mt-1 font-display text-[2rem] font-extrabold leading-none tracking-[0.08em]">
              {order.code}
            </p>
          </div>
          <div className="space-y-1 text-xs font-semibold">
            <div className="flex justify-between">
              <span className="text-ink-soft">Pay at counter</span>
              <span className="font-display text-sm font-extrabold">
                Rs. {formatRs(total)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-leaf">You saved</span>
              <span className="text-leaf">Rs. {formatRs(saving)}</span>
            </div>
          </div>
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => onCollect(order)}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border-2 border-ink bg-ink px-4 font-display text-sm font-bold text-cream transition-colors hover:bg-leaf"
            >
              <Check className="h-4 w-4" strokeWidth={2.8} />
              Mark as collected
            </button>
            <Link
              href={`/deals/${deal.id}`}
              className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full border-2 border-ink bg-paper px-4 font-display text-xs font-bold text-ink transition-colors hover:bg-saffron"
            >
              View box details
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Timeline */}
      <div className="border-t-2 border-ink/10 bg-cream px-5 py-4 sm:px-6">
        <ol className="flex items-center gap-1 sm:gap-2">
          {timelineSteps.map((step, index) => {
            const done = index < currentStep;
            const current = index === currentStep;
            return (
              <li
                key={step}
                className="flex min-w-0 flex-1 items-center gap-1 sm:gap-2"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 border-ink text-[0.65rem] font-extrabold ${
                      done
                        ? "bg-leaf text-cream"
                        : current
                          ? "bg-saffron text-ink"
                          : "bg-paper text-ink-soft/60"
                    }`}
                  >
                    {done ? (
                      <Check className="h-3.5 w-3.5" strokeWidth={3} />
                    ) : (
                      index + 1
                    )}
                  </span>
                  <span
                    className={`hidden truncate text-[0.7rem] font-bold sm:block ${
                      current
                        ? "text-ink"
                        : done
                          ? "text-leaf-deep"
                          : "text-ink-soft/60"
                    }`}
                  >
                    {step}
                  </span>
                </div>
                {index < timelineSteps.length - 1 && (
                  <span
                    aria-hidden="true"
                    className={`h-0.5 min-w-2 flex-1 rounded-full ${
                      index < currentStep ? "bg-leaf" : "bg-ink/15"
                    }`}
                  />
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </article>
  );
}

function PastOrderCard({
  order,
  deal,
  rating,
  onRate,
}: {
  order: PastOrder;
  deal: Deal;
  rating: number;
  onRate: (rating: number) => void;
}) {
  const saving = (deal.originalPrice - deal.price) * order.qty;

  return (
    <article className="flex flex-col gap-4 rounded-[1.5rem] border-2 border-ink bg-paper p-4 shadow-pop-sm transition-shadow hover:shadow-pop sm:flex-row sm:items-center sm:gap-5 sm:p-5">
      <Link
        href={`/deals/${deal.id}`}
        aria-label={`View ${deal.title}`}
        className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-2 border-ink bg-cream-deep"
      >
        <Image
          src={deal.image}
          alt={deal.imageAlt}
          fill
          sizes="80px"
          className="object-cover"
        />
      </Link>

      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.68rem] font-bold text-ink-soft">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-leaf" />
            {order.collectedOn}
          </span>
          <span aria-hidden="true" className="text-ink/20">
            ·
          </span>
          <span>Code {order.code}</span>
        </p>
        <h3 className="mt-1 font-display text-lg font-extrabold leading-snug tracking-tight">
          <Link
            href={`/deals/${deal.id}`}
            className="transition-colors hover:text-leaf"
          >
            {deal.title}
          </Link>
        </h3>
        <p className="mt-0.5 text-xs font-semibold text-ink-soft">
          {deal.restaurant} · {deal.area} · {order.qty}{" "}
          {order.qty === 1 ? "box" : "boxes"}
        </p>
        <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-bold">
          <span className="font-display text-base font-extrabold">
            Rs. {formatRs(deal.price * order.qty)}
          </span>
          <span className="text-leaf">Saved Rs. {formatRs(saving)}</span>
        </div>
      </div>

      <div className="flex shrink-0 flex-col items-start gap-2.5 sm:items-end">
        <div className="flex items-center gap-2">
          <Stars value={rating} label="Your rating" onRate={onRate} />
        </div>
        <p className="text-[0.68rem] font-bold text-ink-soft">
          {rating > 0 ? "Thanks for rating!" : "Tap a star to rate"}
        </p>
        <Link
          href={`/deals/${deal.id}`}
          className="inline-flex h-9 items-center gap-1.5 rounded-full border-2 border-ink bg-cream px-3.5 font-display text-xs font-bold text-ink transition-colors hover:bg-saffron"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Rescue again
        </Link>
      </div>
    </article>
  );
}

export function OrdersClient() {
  const [tab, setTab] = useState<Tab>("active");
  const [active, setActive] = useState<ActiveOrder[]>(seedActive);
  const [past, setPast] = useState<PastOrder[]>(seedPast);
  const [ratings, setRatings] = useState<Record<string, number>>(() =>
    Object.fromEntries(
      seedPast
        .filter((order) => order.rating !== undefined)
        .map((order) => [order.id, order.rating ?? 0]),
    ),
  );

  const pastWithDeals = useMemo(
    () =>
      past
        .map((order) => ({ order, deal: dealById.get(order.dealId) }))
        .filter(
          (entry): entry is { order: PastOrder; deal: Deal } =>
            entry.deal !== undefined,
        ),
    [past],
  );

  const collect = (order: ActiveOrder) => {
    setActive((prev) => prev.filter((item) => item.id !== order.id));
    setPast((prev) => [
      {
        id: `past-${order.id}`,
        code: order.code,
        dealId: order.dealId,
        qty: order.qty,
        collectedOn: "Just now",
      },
      ...prev,
    ]);
    setTab("past");
  };

  const tabs: { id: Tab; label: string; count: number }[] = [
    { id: "active", label: "Active pickups", count: active.length },
    { id: "past", label: "Past rescues", count: past.length },
  ];

  return (
    <section aria-label="Your orders" className="mt-10">
      {/* Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Order lists"
          className="inline-flex items-center gap-1 rounded-[1.4rem] border-2 border-ink bg-paper p-1.5 shadow-pop-sm"
        >
          {tabs.map((item) => {
            const selected = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                id={`orders-tab-${item.id}`}
                aria-selected={selected}
                aria-controls={`orders-panel-${item.id}`}
                onClick={() => setTab(item.id)}
                className={`inline-flex h-11 items-center gap-2 rounded-full px-4 font-display text-sm font-extrabold transition-colors sm:px-5 ${
                  selected
                    ? "bg-ink text-cream"
                    : "text-ink-soft hover:bg-cream-deep hover:text-ink"
                }`}
              >
                {item.label}
                <span
                  className={`grid h-6 min-w-6 place-items-center rounded-full border-2 border-ink px-1.5 text-[0.65rem] font-extrabold ${
                    selected ? "bg-saffron text-ink" : "bg-cream text-ink"
                  }`}
                >
                  {item.count}
                </span>
              </button>
            );
          })}
        </div>
        <p className="text-xs font-semibold text-ink-soft">
          Demo pickup codes — show them at the counter.
        </p>
      </div>

      {/* Active */}
      {tab === "active" && (
        <div
          role="tabpanel"
          id="orders-panel-active"
          aria-labelledby="orders-tab-active"
          className="mt-6"
        >
          {active.length === 0 ? (
            <div className="animate-rise flex flex-col items-center rounded-[2rem] border-2 border-dashed border-ink/25 bg-paper/60 px-6 py-14 text-center">
              <span className="grid h-20 w-20 place-items-center rounded-full border-2 border-ink bg-leaf text-cream shadow-pop-sm">
                <CheckCircle className="h-9 w-9" />
              </span>
              <h2 className="mt-5 font-display text-2xl font-extrabold tracking-tight">
                All caught up — enjoy your food!
              </h2>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-soft">
                None of your pickups are waiting right now. Fancy another
                rescue? Fresh boxes drop every afternoon across Karachi.
              </p>
              <Link
                href="/deals"
                className="mt-5 inline-flex h-12 items-center gap-2 rounded-full border-2 border-ink bg-saffron px-6 font-display text-sm font-bold text-ink shadow-pop-sm transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none"
              >
                Browse today’s deals
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <ul className="space-y-5">
              {active.map((order) => {
                const deal = dealById.get(order.dealId);
                if (!deal) return null;
                return (
                  <li key={order.id} className="animate-rise">
                    <ActiveOrderCard
                      order={order}
                      deal={deal}
                      onCollect={collect}
                    />
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}

      {/* Past */}
      {tab === "past" && (
        <div
          role="tabpanel"
          id="orders-panel-past"
          aria-labelledby="orders-tab-past"
          className="mt-6"
        >
          <ul className="space-y-4">
            {pastWithDeals.map(({ order, deal }) => (
              <li key={order.id} className="animate-rise">
                <PastOrderCard
                  order={order}
                  deal={deal}
                  rating={ratings[order.id] ?? order.rating ?? 0}
                  onRate={(rating) =>
                    setRatings((prev) => ({ ...prev, [order.id]: rating }))
                  }
                />
              </li>
            ))}
          </ul>
          <div className="mt-6 flex items-start gap-3 rounded-2xl border-2 border-ink/10 bg-leaf-tint px-4 py-3.5 text-xs font-semibold leading-relaxed text-leaf-deep">
            <Receipt className="mt-0.5 h-4 w-4 shrink-0" />
            Every rescue here kept a fresh meal out of the bin —{" "}
            <span className="font-extrabold">
              {pastWithDeals.reduce((sum, entry) => sum + entry.order.qty, 0)}{" "}
              boxes
            </span>{" "}
            collected in total. Your full receipts arrive with real accounts.
          </div>
        </div>
      )}
    </section>
  );
}
