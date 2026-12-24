"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle,
  Clock,
  Close,
  MapPin,
  Phone,
  Receipt,
  RefreshCw,
  ShieldCheck,
  Sparkle,
  Star,
  Store,
  Wallet,
} from "@/components/icons";
import { formatRs } from "@/lib/data";
import {
  isActiveStatus,
  orderBoxLabel,
  orderEtaLabel,
  orderPaymentSummary,
  orderStatusMeta,
  statusStepIndex,
  timelineSteps,
} from "@/lib/order-display";
import type { CustomerOrder } from "@/lib/orders";

type ApiMutationResponse = {
  ok?: boolean;
  order?: CustomerOrder;
  error?: string;
};

function Stars({ value, size = "h-4 w-4" }: { value: number; size?: string }) {
  return (
    <span
      role="img"
      aria-label={`${value} out of 5 stars`}
      className="inline-flex items-center gap-0.5"
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`${size} ${
            star <= value ? "fill-saffron text-ink" : "text-ink/20"
          }`}
        />
      ))}
    </span>
  );
}

export function OrderDetailClient({ order }: { order: CustomerOrder }) {
  const router = useRouter();
  // Track the server snapshot so router.refresh() (e.g. partner status change)
  // resets local state without an effect.
  const [orderState, setOrderState] = useState({
    source: order,
    current: order,
  });
  if (orderState.source !== order) {
    setOrderState({ source: order, current: order });
  }
  const current = orderState.current;
  const setCurrent = (next: CustomerOrder) =>
    setOrderState({ source: order, current: next });
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<
    "collect" | "cancel" | null
  >(null);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [copied, setCopied] = useState(false);
  const [, startTransition] = useTransition();

  const meta = orderStatusMeta[current.status];
  const active = isActiveStatus(current.status);
  const stepIndex = statusStepIndex[current.status];
  const pending = pendingAction !== null;

  const runAction = async (action: "collect" | "cancel") => {
    if (pending) return;
    setError(null);
    setNotice(null);
    setPendingAction(action);
    try {
      const response = await fetch(`/api/orders/${current.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const payload: unknown = await response.json().catch(() => null);
      const data = payload as ApiMutationResponse | null;

      if (!response.ok || !data?.ok) {
        setError(
          data?.error ??
            "We couldn’t update this pickup just now. Please try again.",
        );
        return;
      }

      if (data.order) setCurrent(data.order);
      setConfirmCancel(false);
      setNotice(
        action === "collect"
          ? "Collected! Your rescue is complete — rate the kitchen when you get a moment."
          : "Reservation cancelled — the boxes are back in today’s deals.",
      );
      startTransition(() => router.refresh());
    } catch (fetchError) {
      console.error("[order-detail] action failed", fetchError);
      setError(
        "We couldn’t reach the kitchen just now. Check your connection and try again.",
      );
    } finally {
      setPendingAction(null);
    }
  };

  const refreshStatus = () => {
    setError(null);
    startTransition(() => router.refresh());
  };

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(current.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const singleItem = current.items.length === 1 ? current.items[0] : null;

  return (
    <div className="grid items-start gap-7 lg:grid-cols-[1.2fr_0.8fr]">
      <div className="space-y-6">
        {/* Status timeline */}
        <section className="overflow-hidden rounded-[1.75rem] border-2 border-ink bg-paper shadow-pop">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-ink/10 bg-cream px-5 py-5 sm:px-6">
            <div>
              <p className="eyebrow text-leaf">
                <Sparkle className="h-3.5 w-3.5" />
                Order tracking
              </p>
              <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
                {current.status === "collected"
                  ? "Rescue complete!"
                  : current.status === "cancelled"
                    ? "Order cancelled"
                    : current.status === "ready"
                      ? "Ready when you are"
                      : "Your box is in the kitchen"}
              </h2>
              <p className="mt-1 max-w-lg text-sm font-semibold leading-relaxed text-ink-soft">
                {meta.description}
              </p>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border-2 px-3 py-1.5 text-[0.68rem] font-extrabold uppercase tracking-[0.1em] ${meta.pill}`}
            >
              {current.status === "ready" && (
                <span className="h-1.5 w-1.5 rounded-full bg-cream motion-safe:animate-pulse" />
              )}
              {meta.label}
            </span>
          </div>

          {current.status === "cancelled" ? (
            <div className="flex items-start gap-3 px-5 py-5 sm:px-6">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border-2 border-ink bg-chili-soft">
                <AlertTriangle className="h-5 w-5 text-chili" />
              </span>
              <div>
                <p className="font-display text-base font-extrabold">
                  This reservation was cancelled
                </p>
                <p className="mt-0.5 text-sm leading-relaxed text-ink-soft">
                  {current.cancelledOn
                    ? `Cancelled ${current.cancelledOn}. `
                    : ""}
                  The {orderBoxLabel(current.boxCount)} went back to today&apos;s
                  deals. Nothing was charged.
                </p>
              </div>
            </div>
          ) : (
            <div className="px-5 py-6 sm:px-6">
              <ol className="grid gap-4 sm:grid-cols-4 sm:gap-2">
                {timelineSteps.map((step, index) => {
                  const done = index < stepIndex;
                  const isCurrent = index === stepIndex;
                  return (
                    <li
                      key={step.key}
                      className={`relative rounded-2xl border-2 p-3.5 transition-colors ${
                        isCurrent
                          ? "border-ink bg-saffron-soft"
                          : done
                            ? "border-ink/15 bg-leaf-tint"
                            : "border-ink/10 bg-cream"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 border-ink text-[0.65rem] font-extrabold ${
                            done
                              ? "bg-leaf text-cream"
                              : isCurrent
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
                        <p
                          className={`font-display text-sm font-extrabold ${
                            isCurrent || done ? "text-ink" : "text-ink-soft/60"
                          }`}
                        >
                          {step.label}
                        </p>
                      </div>
                      <p
                        className={`mt-2 text-[0.68rem] font-semibold leading-snug ${
                          isCurrent || done ? "text-ink-soft" : "text-ink-soft/50"
                        }`}
                      >
                        {step.hint}
                      </p>
                      {isCurrent && current.status !== "collected" && (
                        <p className="mt-2 inline-flex items-center gap-1 rounded-full border-2 border-ink bg-paper px-2 py-0.5 text-[0.6rem] font-extrabold uppercase tracking-[0.08em] text-ink">
                          <Clock className="h-3 w-3 text-leaf" />
                          {orderEtaLabel(current.status)}
                        </p>
                      )}
                    </li>
                  );
                })}
              </ol>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-ink-soft">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-leaf" />
                  Placed {current.placedAt}
                </span>
                <span>Last update {current.statusUpdatedAt}</span>
                {active && (
                  <button
                    type="button"
                    onClick={refreshStatus}
                    className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-paper px-3 py-1.5 font-display text-[0.68rem] font-extrabold text-ink transition-colors hover:bg-saffron"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Refresh status
                  </button>
                )}
              </div>
            </div>
          )}
        </section>

        {notice && (
          <div
            role="status"
            className="animate-rise flex items-start gap-2.5 rounded-2xl border-2 border-ink bg-leaf-tint px-4 py-3.5 text-sm font-bold text-leaf-deep"
          >
            <CheckCircle className="mt-0.5 h-4.5 w-4.5 shrink-0" />
            <span className="flex-1">{notice}</span>
            {current.status === "collected" && (
              <Link
                href={`/orders/${current.id}/rate`}
                className="shrink-0 rounded-full border-2 border-ink bg-saffron px-3.5 py-1 font-display text-xs font-extrabold text-ink"
              >
                Rate rescue
              </Link>
            )}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="flex items-start justify-between gap-3 rounded-2xl border-2 border-chili bg-chili-soft px-4 py-3.5 text-sm font-bold text-ink"
          >
            <p className="flex items-start gap-2">
              <AlertTriangle className="mt-0.5 h-4.5 w-4.5 shrink-0 text-chili" />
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

        {/* Items */}
        <section className="rounded-[1.75rem] border-2 border-ink bg-paper p-5 shadow-pop-sm sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-xl font-extrabold tracking-tight">
              {orderBoxLabel(current.boxCount)} in this rescue
            </h2>
            <span className="rounded-full border-2 border-ink bg-cream px-3 py-1 text-[0.65rem] font-extrabold uppercase tracking-[0.1em]">
              Pickup only
            </span>
          </div>

          <ul className="mt-4 space-y-4">
            {current.items.map((item) => (
              <li
                key={item.dealId}
                className="flex flex-col gap-4 rounded-2xl border-2 border-ink/10 bg-cream p-4 sm:flex-row sm:items-center"
              >
                <Link
                  href={`/deals/${item.dealId}`}
                  aria-label={`View ${item.title}`}
                  className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-2 border-ink bg-cream-deep"
                >
                  <Image
                    src={item.image}
                    alt={item.imageAlt}
                    fill
                    sizes="80px"
                    className="object-cover transition-transform duration-500 hover:scale-105"
                  />
                </Link>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h3 className="font-display text-lg font-extrabold leading-snug tracking-tight">
                      <Link
                        href={`/deals/${item.dealId}`}
                        className="transition-colors hover:text-leaf"
                      >
                        {item.title}
                      </Link>
                    </h3>
                    <span className="rounded-full border-2 border-ink bg-paper px-2.5 py-0.5 font-display text-xs font-extrabold">
                      × {item.qty}
                    </span>
                  </div>
                  <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-ink-soft">
                    <span className="inline-flex items-center gap-1.5">
                      <Store className="h-3.5 w-3.5 text-leaf" />
                      <span className="font-bold text-ink">{item.restaurant}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5" />
                      {item.area}, Karachi
                    </span>
                  </p>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink/15 bg-paper px-3 py-1 text-xs font-bold">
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
        </section>

        {/* Pickup info */}
        <section className="rounded-[1.75rem] border-2 border-ink bg-paper p-5 shadow-pop-sm sm:p-6">
          <h2 className="font-display text-xl font-extrabold tracking-tight">
            Pickup & payment details
          </h2>
          <dl className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border-2 border-ink/10 bg-cream p-4">
              <dt className="flex items-center gap-1.5 text-[0.65rem] font-extrabold uppercase tracking-[0.12em] text-ink-soft">
                <Phone className="h-3.5 w-3.5 text-leaf" />
                Pickup contact
              </dt>
              <dd className="mt-1.5 font-display text-sm font-extrabold">
                {current.customerPhone ?? "No phone on file"}
              </dd>
              <dd className="text-xs font-semibold text-ink-soft">
                Show your pickup code at the counter.
              </dd>
            </div>
            <div className="rounded-2xl border-2 border-ink/10 bg-cream p-4">
              <dt className="flex items-center gap-1.5 text-[0.65rem] font-extrabold uppercase tracking-[0.12em] text-ink-soft">
                <Wallet className="h-3.5 w-3.5 text-leaf" />
                Payment
              </dt>
              <dd className="mt-1.5 font-display text-sm font-extrabold">
                {current.payment}
              </dd>
              <dd className="text-xs font-semibold text-ink-soft">
                {orderPaymentSummary(current)}
              </dd>
            </div>
            {current.customerNote && (
              <div className="rounded-2xl border-2 border-ink/10 bg-cream p-4 sm:col-span-2">
                <dt className="text-[0.65rem] font-extrabold uppercase tracking-[0.12em] text-ink-soft">
                  Note for the kitchen
                </dt>
                <dd className="mt-1.5 text-sm font-semibold text-ink">
                  “{current.customerNote}”
                </dd>
              </div>
            )}
            <div className="rounded-2xl border-2 border-ink/10 bg-leaf-tint p-4 sm:col-span-2">
              <dt className="flex items-center gap-1.5 text-[0.65rem] font-extrabold uppercase tracking-[0.12em] text-leaf-deep">
                <ShieldCheck className="h-3.5 w-3.5" />
                Pickup promise
              </dt>
              <dd className="mt-1 text-xs font-semibold leading-relaxed text-leaf-deep">
                Freshly packed, never reheated. If something isn&apos;t right at
                pickup, tell the kitchen before you leave — or reply to your
                confirmation message and our team will make it right.
              </dd>
            </div>
          </dl>
        </section>
      </div>

      {/* Sidebar */}
      <aside className="space-y-5 lg:sticky lg:top-24">
        <section className="overflow-hidden rounded-[1.75rem] border-2 border-ink bg-paper shadow-pop">
          <div className="relative border-b-2 border-dashed border-ink bg-cream px-5 py-6 text-center">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-3 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full border-2 border-ink bg-cream"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-3 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full border-2 border-ink bg-cream"
            />
            <p className="text-[0.65rem] font-extrabold uppercase tracking-[0.16em] text-ink-soft">
              {current.status === "cancelled" ? "Cancelled order" : "Pickup code"}
            </p>
            <p
              className={`mt-1 font-display text-4xl font-extrabold tracking-[0.08em] ${
                current.status === "cancelled"
                  ? "text-ink-soft line-through decoration-chili decoration-4"
                  : ""
              }`}
            >
              {current.code}
            </p>
            {current.status !== "cancelled" && (
              <button
                type="button"
                onClick={copyCode}
                className="mt-3 inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-paper px-3.5 py-1.5 font-display text-xs font-extrabold text-ink transition-colors hover:bg-saffron"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5" strokeWidth={3} />
                    Copied!
                  </>
                ) : (
                  <>
                    <Receipt className="h-3.5 w-3.5" />
                    Copy code
                  </>
                )}
              </button>
            )}
            <p className="mt-3 text-xs font-semibold text-ink-soft">
              {current.status === "cancelled"
                ? "This code is no longer valid."
                : "Show this at the kitchen counter during pickup."}
            </p>
          </div>

          <div className="space-y-2 px-5 py-4 text-sm font-semibold">
            <div className="flex justify-between">
              <span className="text-ink-soft">Original value</span>
              <span className="text-ink-soft line-through">
                Rs. {formatRs(current.originalTotal)}
              </span>
            </div>
            <div className="flex justify-between text-leaf">
              <span>You saved</span>
              <span>− Rs. {formatRs(current.savings)}</span>
            </div>
            <div className="mt-2 flex items-baseline justify-between border-t-2 border-dashed border-ink/15 pt-3">
              <span className="font-display text-base font-extrabold">
                {current.payment === "Pay at pickup"
                  ? "Due at pickup"
                  : "Total paid (demo)"}
              </span>
              <span className="font-display text-2xl font-extrabold">
                Rs. {formatRs(current.subtotal)}
              </span>
            </div>
          </div>

          <div className="space-y-2.5 border-t-2 border-ink/10 bg-cream px-5 py-4">
            {active && (
              <>
                <button
                  type="button"
                  onClick={() => runAction("collect")}
                  disabled={pending}
                  aria-busy={pendingAction === "collect"}
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border-2 border-ink bg-ink px-5 font-display text-sm font-bold text-cream transition-colors hover:bg-leaf disabled:cursor-wait disabled:opacity-60 disabled:hover:bg-ink"
                >
                  {pendingAction === "collect" ? (
                    <>
                      <RefreshCw className="h-4 w-4 motion-safe:animate-spin" />
                      Marking collected…
                    </>
                  ) : (
                    <>
                      <Check className="h-4 w-4" strokeWidth={2.8} />
                      Mark as collected
                    </>
                  )}
                </button>

                {!confirmCancel ? (
                  <button
                    type="button"
                    onClick={() => setConfirmCancel(true)}
                    disabled={pending}
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border-2 border-ink bg-paper px-5 font-display text-sm font-bold text-ink transition-colors hover:border-chili hover:bg-chili-soft disabled:opacity-50"
                  >
                    Cancel reservation
                  </button>
                ) : (
                  <div className="animate-rise rounded-2xl border-2 border-ink bg-chili-soft p-3.5">
                    <p className="text-xs font-bold leading-relaxed text-ink">
                      Cancel this pickup? Your boxes go back to today&apos;s
                      deals and nothing is charged.
                    </p>
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setConfirmCancel(false)}
                        disabled={pending}
                        className="h-10 rounded-full border-2 border-ink bg-paper font-display text-xs font-extrabold text-ink transition-colors hover:bg-cream disabled:opacity-50"
                      >
                        Keep it
                      </button>
                      <button
                        type="button"
                        onClick={() => runAction("cancel")}
                        disabled={pending}
                        aria-busy={pendingAction === "cancel"}
                        className="h-10 rounded-full border-2 border-ink bg-chili font-display text-xs font-extrabold text-cream transition-colors hover:bg-ink disabled:cursor-wait disabled:opacity-60"
                      >
                        {pendingAction === "cancel" ? "Cancelling…" : "Yes, cancel"}
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}

            {current.status === "collected" && (
              <>
                {current.rating === undefined ? (
                  <Link
                    href={`/orders/${current.id}/rate`}
                    className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border-2 border-ink bg-saffron px-5 font-display text-sm font-bold text-ink shadow-pop-sm transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none"
                  >
                    <Star className="h-4 w-4 fill-ink" />
                    Rate your rescue
                  </Link>
                ) : (
                  <div className="rounded-2xl border-2 border-ink bg-saffron-soft p-4 text-center">
                    <p className="text-[0.65rem] font-extrabold uppercase tracking-[0.12em] text-ink-soft">
                      Your rating
                    </p>
                    <div className="mt-1.5 flex justify-center">
                      <Stars value={current.rating} size="h-5 w-5" />
                    </div>
                    {current.reviewNote && (
                      <p className="mt-2 text-xs font-semibold italic leading-relaxed text-ink-soft">
                        “{current.reviewNote}”
                      </p>
                    )}
                    <Link
                      href={`/orders/${current.id}/rate`}
                      className="mt-3 inline-flex items-center gap-1.5 text-xs font-extrabold text-leaf underline decoration-saffron decoration-2 underline-offset-4 hover:text-ink"
                    >
                      Edit rating
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                )}
                <Link
                  href={singleItem ? `/deals/${singleItem.dealId}` : "/deals"}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border-2 border-ink bg-paper px-5 font-display text-sm font-bold text-ink transition-colors hover:bg-saffron"
                >
                  <RefreshCw className="h-4 w-4" />
                  {singleItem ? "Rescue this again" : "Browse today’s deals"}
                </Link>
              </>
            )}

            {current.status === "cancelled" && (
              <Link
                href={singleItem ? `/deals/${singleItem.dealId}` : "/deals"}
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border-2 border-ink bg-saffron px-5 font-display text-sm font-bold text-ink shadow-pop-sm transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none"
              >
                {singleItem ? "Rescue this again" : "Browse today’s deals"}
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>
        </section>

        {/* Help / progress */}
        <section className="rounded-[1.5rem] border-2 border-ink/10 bg-paper p-5">
          <h2 className="flex items-center gap-2 font-display text-base font-extrabold">
            <Store className="h-4 w-4 text-leaf" />
            Pickup checklist
          </h2>
          <ul className="mt-3 space-y-2 text-xs font-semibold leading-relaxed text-ink-soft">
            <li className="flex items-start gap-2">
              <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full border-2 border-ink bg-saffron text-[0.55rem] font-extrabold">
                1
              </span>
              Head to the kitchen during the pickup window shown above.
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full border-2 border-ink bg-saffron text-[0.55rem] font-extrabold">
                2
              </span>
              Show your pickup code at the counter and pay if due.
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full border-2 border-ink bg-saffron text-[0.55rem] font-extrabold">
                3
              </span>
              Tap <strong className="text-ink">Mark as collected</strong> here,
              then rate your rescue.
            </li>
          </ul>
          <div className="mt-4 flex flex-wrap gap-2 border-t-2 border-dashed border-ink/10 pt-4">
            <Link
              href="/orders"
              className="inline-flex h-9 items-center gap-1.5 rounded-full border-2 border-ink bg-cream px-3.5 font-display text-xs font-extrabold text-ink transition-colors hover:bg-saffron"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              All orders
            </Link>
            <Link
              href="/account"
              className="inline-flex h-9 items-center gap-1.5 rounded-full border-2 border-ink bg-cream px-3.5 font-display text-xs font-extrabold text-ink transition-colors hover:bg-saffron"
            >
              My dashboard
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>
      </aside>
    </div>
  );
}
