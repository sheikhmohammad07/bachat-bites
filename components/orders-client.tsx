"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { collectOrderAction, rateOrderAction } from "@/app/actions/orders";
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle,
  Clock,
  Close,
  MapPin,
  Receipt,
  RefreshCw,
  Star,
  Store,
} from "@/components/icons";
import { formatRs } from "@/lib/data";
import type { CustomerOrder, CustomerOrdersView } from "@/lib/orders";

type Tab = "active" | "past";
type ActiveStatus = "reserved" | "packing" | "ready";
type PendingAction = {
  orderId: string;
  type: "collect" | "rate";
} | null;

const timelineSteps = ["Reserved", "Packing", "Ready", "Collected"] as const;

const statusMeta: Record<ActiveStatus, { label: string; pill: string }> = {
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

const statusIndex: Record<ActiveStatus, number> = {
  reserved: 0,
  packing: 1,
  ready: 2,
};

function activeStatusOf(status: CustomerOrder["status"]): ActiveStatus {
  return status === "ready" || status === "packing" ? status : "reserved";
}

function boxesLabel(count: number) {
  return `${count} ${count === 1 ? "box" : "boxes"}`;
}

function Stars({
  value,
  label,
  onRate,
  disabled = false,
  size = "h-4 w-4",
}: {
  value: number;
  label: string;
  onRate?: (rating: number) => void;
  disabled?: boolean;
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
            disabled={disabled}
            aria-label={`Rate ${star} ${star === 1 ? "star" : "stars"}`}
            aria-pressed={star <= value}
            className="grid h-7 w-7 place-items-center rounded-full transition-colors hover:bg-saffron-soft disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent"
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
  onCollect,
  pending,
  disabled,
}: {
  order: CustomerOrder;
  onCollect: (order: CustomerOrder) => void;
  pending: boolean;
  disabled: boolean;
}) {
  const status = activeStatusOf(order.status);
  const currentStep = statusIndex[status];
  const meta = statusMeta[status];
  const singleItem = order.items.length === 1 ? order.items[0] : null;
  const detailsHref = singleItem ? `/deals/${singleItem.dealId}` : "/deals";

  return (
    <article className="overflow-hidden rounded-[1.75rem] border-2 border-ink bg-paper shadow-[6px_6px_0_0_rgba(20,35,27,0.92)]">
      <div className="flex flex-col gap-5 p-5 sm:p-6 lg:flex-row lg:items-stretch">
        {/* Order summary */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border-2 px-2.5 py-1 text-[0.65rem] font-extrabold uppercase tracking-[0.1em] ${meta.pill}`}
            >
              {status === "ready" && (
                <span className="h-1.5 w-1.5 rounded-full bg-cream motion-safe:animate-pulse" />
              )}
              {meta.label}
            </span>
            <span className="text-[0.68rem] font-bold text-ink-soft">
              {boxesLabel(order.boxCount)}
            </span>
            <span className="text-xs font-semibold text-ink-soft">
              Placed {order.placedAt}
            </span>
          </div>

          <ul className="mt-4 space-y-3.5">
            {order.items.map((item) => (
              <li key={item.dealId} className="flex gap-3.5">
                <Link
                  href={`/deals/${item.dealId}`}
                  aria-label={`View ${item.title}`}
                  className="relative h-18 w-18 shrink-0 overflow-hidden rounded-2xl border-2 border-ink bg-cream-deep"
                >
                  <Image
                    src={item.image}
                    alt={item.imageAlt}
                    fill
                    sizes="72px"
                    className="object-cover transition-transform duration-500 hover:scale-105"
                  />
                </Link>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="font-display text-lg font-extrabold leading-snug tracking-tight sm:text-xl">
                      <Link
                        href={`/deals/${item.dealId}`}
                        className="transition-colors hover:text-leaf"
                      >
                        {item.title}
                      </Link>
                    </h2>
                    <span className="mt-0.5 shrink-0 rounded-full border-2 border-ink bg-cream px-2.5 py-0.5 font-display text-xs font-extrabold">
                      × {item.qty}
                    </span>
                  </div>
                  <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-ink-soft">
                    <span className="inline-flex items-center gap-1.5">
                      <Store className="h-3.5 w-3.5 text-leaf" />
                      <span className="font-bold text-ink">
                        {item.restaurant}
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5" />
                      {item.area}, Karachi
                    </span>
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink/15 bg-cream px-3 py-1 text-xs font-bold">
                      <Clock className="h-3.5 w-3.5 text-leaf" />
                      Pickup {item.pickup}
                    </span>
                    <span className="text-xs font-semibold text-ink-soft">
                      {item.qty} × Rs. {formatRs(item.unitPrice)}
                    </span>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <p className="mt-4 rounded-2xl border-2 border-ink/10 bg-leaf-tint px-3.5 py-2.5 text-xs font-semibold leading-relaxed text-leaf-deep">
            {order.note}
          </p>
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
            <Link
              href={`/orders/${order.id}`}
              className="mt-2 inline-flex items-center gap-1 text-[0.68rem] font-extrabold text-leaf underline decoration-saffron decoration-2 underline-offset-4 transition-colors hover:text-ink"
            >
              Track order
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="space-y-1 text-xs font-semibold">
            <div className="flex justify-between">
              <span className="text-ink-soft">Pay at counter</span>
              <span className="font-display text-sm font-extrabold">
                Rs. {formatRs(order.subtotal)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-leaf">You saved</span>
              <span className="text-leaf">Rs. {formatRs(order.savings)}</span>
            </div>
          </div>
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => onCollect(order)}
              disabled={disabled}
              aria-busy={pending}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border-2 border-ink bg-ink px-4 font-display text-sm font-bold text-cream transition-colors hover:bg-leaf disabled:cursor-wait disabled:opacity-60 disabled:hover:bg-ink"
            >
              {pending ? (
                <>
                  <RefreshCw className="h-4 w-4 motion-safe:animate-spin" />
                  Updating…
                </>
              ) : (
                <>
                  <Check className="h-4 w-4" strokeWidth={2.8} />
                  Mark as collected
                </>
              )}
            </button>
            <Link
              href={detailsHref}
              className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full border-2 border-ink bg-paper px-4 font-display text-xs font-bold text-ink transition-colors hover:bg-saffron"
            >
              {singleItem ? "View box details" : "Browse today’s deals"}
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
  rating,
  onRate,
  ratingPending,
  disabled,
}: {
  order: CustomerOrder;
  rating: number;
  onRate: (order: CustomerOrder, rating: number) => void;
  ratingPending: boolean;
  disabled: boolean;
}) {
  const cancelled = order.status === "cancelled";
  const singleItem = order.items.length === 1 ? order.items[0] : null;
  const detailsHref = singleItem ? `/deals/${singleItem.dealId}` : "/deals";
  const collectedLabel = cancelled
    ? "Cancelled"
    : (order.collectedOn ?? "Collected");

  return (
    <article className="flex flex-col gap-4 rounded-[1.5rem] border-2 border-ink bg-paper p-4 shadow-pop-sm transition-shadow hover:shadow-pop sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.68rem] font-bold text-ink-soft">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-leaf" />
            {collectedLabel}
          </span>
          <span aria-hidden="true" className="text-ink/20">
            ·
          </span>
          <span>Code {order.code}</span>
        </p>
        {cancelled && (
          <span className="rounded-full border-2 border-ink bg-chili-soft px-2.5 py-0.5 text-[0.62rem] font-extrabold uppercase tracking-[0.1em] text-ink">
            Cancelled
          </span>
        )}
      </div>

      <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
        <ul className="min-w-0 flex-1 space-y-3.5">
          {order.items.map((item) => (
            <li key={item.dealId} className="flex gap-3.5">
              <Link
                href={`/deals/${item.dealId}`}
                aria-label={`View ${item.title}`}
                className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border-2 border-ink bg-cream-deep"
              >
                <Image
                  src={item.image}
                  alt={item.imageAlt}
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              </Link>
              <div className="min-w-0 flex-1">
                <h3 className="font-display text-base font-extrabold leading-snug tracking-tight sm:text-lg">
                  <Link
                    href={`/deals/${item.dealId}`}
                    className="transition-colors hover:text-leaf"
                  >
                    {item.title}
                  </Link>
                </h3>
                <p className="mt-0.5 text-xs font-semibold text-ink-soft">
                  {item.restaurant} · {item.area} ·{" "}
                  {boxesLabel(item.qty)}
                </p>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-bold">
                  <span className="font-display text-sm font-extrabold">
                    Rs. {formatRs(item.unitPrice * item.qty)}
                  </span>
                  <span className="text-leaf">
                    Saved Rs.{" "}
                    {formatRs(
                      (item.originalUnitPrice - item.unitPrice) * item.qty,
                    )}
                  </span>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <div className="flex shrink-0 flex-col items-start gap-2.5 border-t-2 border-dashed border-ink/10 pt-4 lg:w-52 lg:border-l-2 lg:border-t-0 lg:border-l-ink/10 lg:pl-5 lg:pt-0">
          {!cancelled && (
            <>
              <div className="flex items-center gap-2">
                <Stars
                  value={rating}
                  label="Your rating"
                  onRate={(value) => onRate(order, value)}
                  disabled={disabled}
                />
              </div>
              <p className="text-[0.68rem] font-bold text-ink-soft">
                {rating > 0
                  ? "Thanks for rating!"
                  : ratingPending
                    ? "Saving your rating…"
                    : "Tap a star to rate"}
              </p>
            </>
          )}
          <Link
            href={detailsHref}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border-2 border-ink bg-cream px-3.5 font-display text-xs font-bold text-ink transition-colors hover:bg-saffron"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            {singleItem ? "Rescue again" : "Browse deals"}
          </Link>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <Link
              href={`/orders/${order.id}`}
              className="inline-flex items-center gap-1 text-[0.68rem] font-extrabold text-leaf underline decoration-saffron decoration-2 underline-offset-4 transition-colors hover:text-ink"
            >
              View receipt
              <ArrowRight className="h-3 w-3" />
            </Link>
            {!cancelled && (
              <Link
                href={`/orders/${order.id}/rate`}
                className="inline-flex items-center gap-1 text-[0.68rem] font-extrabold text-leaf underline decoration-saffron decoration-2 underline-offset-4 transition-colors hover:text-ink"
              >
                {rating > 0 ? "Edit review" : "Full rating"}
              </Link>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-ink/10 bg-cream px-4 py-2.5 text-xs font-bold">
        <span className="text-ink-soft">
          {boxesLabel(order.boxCount)} · Rs. {formatRs(order.subtotal)}
        </span>
        <span className="text-leaf">
          You saved Rs. {formatRs(order.savings)}
        </span>
      </div>
    </article>
  );
}

export function OrdersClient({ view }: { view: CustomerOrdersView }) {
  const { active, past } = view;
  const [tab, setTab] = useState<Tab>("active");
  const [error, setError] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);
  const [ratingOverrides, setRatingOverrides] = useState<
    Record<string, number>
  >({});
  const [isPending, startTransition] = useTransition();

  const collect = (order: CustomerOrder) => {
    if (isPending) return;
    setError(null);
    setPendingAction({ orderId: order.id, type: "collect" });

    startTransition(async () => {
      try {
        const result = await collectOrderAction(order.id);
        if (result.ok) {
          setTab("past");
        } else {
          setError(result.error);
        }
      } catch (actionError) {
        console.error("[orders] collect action failed", actionError);
        setError(
          "We couldn’t mark that pickup as collected just now. Please check your connection and try again.",
        );
      } finally {
        setPendingAction(null);
      }
    });
  };

  const rate = (order: CustomerOrder, rating: number) => {
    if (isPending) return;
    setError(null);
    setPendingAction({ orderId: order.id, type: "rate" });

    startTransition(async () => {
      try {
        const result = await rateOrderAction(order.id, rating);
        if (result.ok) {
          setRatingOverrides((prev) => ({ ...prev, [order.id]: rating }));
        } else {
          setError(result.error);
        }
      } catch (actionError) {
        console.error("[orders] rate action failed", actionError);
        setError(
          "We couldn’t save your rating just now. Please check your connection and try again.",
        );
      } finally {
        setPendingAction(null);
      }
    });
  };

  const tabs: { id: Tab; label: string; count: number }[] = [
    { id: "active", label: "Active pickups", count: active.length },
    { id: "past", label: "Past rescues", count: past.length },
  ];

  const collectedBoxes = past
    .filter((order) => order.status === "collected")
    .reduce((sum, order) => sum + order.boxCount, 0);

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
          Pickup codes are saved to your account — show them at the counter.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-5 flex items-start justify-between gap-3 rounded-2xl border-2 border-chili bg-chili-soft px-4 py-3 text-sm font-bold text-ink"
        >
          <p className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-chili" />
            {error}
          </p>
          <button
            type="button"
            onClick={() => setError(null)}
            aria-label="Dismiss error"
            className="grid h-7 w-7 shrink-0 place-items-center rounded-full transition-colors hover:bg-paper"
          >
            <Close className="h-4 w-4" />
          </button>
        </div>
      )}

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
              {active.map((order) => (
                <li key={order.id} className="animate-rise">
                  <ActiveOrderCard
                    order={order}
                    onCollect={collect}
                    pending={
                      pendingAction?.orderId === order.id &&
                      pendingAction.type === "collect"
                    }
                    disabled={isPending}
                  />
                </li>
              ))}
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
          {past.length === 0 ? (
            <div className="animate-rise flex flex-col items-center rounded-[2rem] border-2 border-dashed border-ink/25 bg-paper/60 px-6 py-14 text-center">
              <span className="grid h-20 w-20 place-items-center rounded-full border-2 border-ink bg-saffron text-ink shadow-pop-sm">
                <Receipt className="h-9 w-9" />
              </span>
              <h2 className="mt-5 font-display text-2xl font-extrabold tracking-tight">
                No past rescues yet
              </h2>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-soft">
                Once you collect your first box, it&apos;ll show up here with
                your savings and a chance to rate the kitchen.
              </p>
              <Link
                href="/deals"
                className="mt-5 inline-flex h-12 items-center gap-2 rounded-full border-2 border-ink bg-saffron px-6 font-display text-sm font-bold text-ink shadow-pop-sm transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none"
              >
                Find your first rescue
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <>
              <ul className="space-y-4">
                {past.map((order) => {
                  const ratingPending =
                    pendingAction?.orderId === order.id &&
                    pendingAction.type === "rate";
                  return (
                    <li key={order.id} className="animate-rise">
                      <PastOrderCard
                        order={order}
                        rating={
                          ratingOverrides[order.id] ?? order.rating ?? 0
                        }
                        onRate={rate}
                        ratingPending={ratingPending}
                        disabled={isPending}
                      />
                    </li>
                  );
                })}
              </ul>
              <div className="mt-6 flex items-start gap-3 rounded-2xl border-2 border-ink/10 bg-leaf-tint px-4 py-3.5 text-xs font-semibold leading-relaxed text-leaf-deep">
                <Receipt className="mt-0.5 h-4 w-4 shrink-0" />
                Every collected rescue here kept a fresh meal out of the bin —{" "}
                <span className="font-extrabold">
                  {collectedBoxes} {collectedBoxes === 1 ? "box" : "boxes"}
                </span>{" "}
                rescued in total. Tap a star to rate a kitchen, or rescue the
                same favourite again.
              </div>
            </>
          )}
        </div>
      )}
    </section>
  );
}
