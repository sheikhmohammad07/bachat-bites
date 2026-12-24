"use client";

import { useState, useTransition, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle,
  Heart,
  Leaf,
  Receipt,
  RefreshCw,
  Sparkle,
  Star,
  Store,
} from "@/components/icons";
import { formatRs } from "@/lib/data";
import { orderBoxLabel } from "@/lib/order-display";
import type { CustomerOrder } from "@/lib/orders";

type ApiRateResponse = {
  ok?: boolean;
  order?: CustomerOrder;
  error?: string;
};

const ratingLabels: Record<number, string> = {
  1: "Not great",
  2: "Could be better",
  3: "Solid rescue",
  4: "Really good",
  5: "Absolutely loved it!",
};

const quickTags = [
  "Fresh & hot",
  "Generous portion",
  "Great value",
  "Packed neatly",
  "Friendly pickup",
  "Would rescue again",
];

export function OrderRateClient({ order }: { order: CustomerOrder }) {
  const router = useRouter();
  const [rating, setRating] = useState(order.rating ?? 0);
  const [hovered, setHovered] = useState(0);
  const [review, setReview] = useState(order.reviewNote ?? "");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [savedOrder, setSavedOrder] = useState<CustomerOrder | null>(null);
  const [pending, setPending] = useState(false);
  const [, startTransition] = useTransition();

  const displayRating = hovered || rating;
  const singleItem = order.items.length === 1 ? order.items[0] : null;
  const destination = singleItem
    ? `/deals/${singleItem.dealId}`
    : "/deals";

  const toggleTag = (tag: string) => {
    setError(null);
    setSelectedTags((current) =>
      current.includes(tag)
        ? current.filter((item) => item !== tag)
        : [...current, tag],
    );
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending) return;
    setError(null);
    if (rating < 1) {
      setError("Tap a star to rate this rescue before submitting.");
      return;
    }
    if (review.length > 400) {
      setError("Keep your review under 400 characters.");
      return;
    }

    const tagPrefix = selectedTags.length > 0 ? `${selectedTags.join(" · ")}. ` : "";
    const combined = `${tagPrefix}${review.trim()}`.trim();

    setPending(true);
    try {
      const response = await fetch(`/api/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "rate",
          rating,
          ...(combined ? { review: combined } : {}),
        }),
      });
      const payload: unknown = await response.json().catch(() => null);
      const data = payload as ApiRateResponse | null;

      if (!response.ok || !data?.ok) {
        setError(
          data?.error ??
            "We couldn’t save your rating just now. Please try again.",
        );
        setPending(false);
        return;
      }

      setSavedOrder(data.order ?? null);
      setSaved(true);
      setPending(false);
      startTransition(() => router.refresh());
    } catch (fetchError) {
      console.error("[order-rate] request failed", fetchError);
      setError(
        "We couldn’t reach the kitchen just now. Check your connection and try again.",
      );
      setPending(false);
    }
  };

  if (saved) {
    const finalRating = savedOrder?.rating ?? rating;
    const finalReview = savedOrder?.reviewNote ?? review;
    return (
      <div className="mx-auto max-w-2xl">
        <div className="animate-rise overflow-hidden rounded-[2rem] border-2 border-ink bg-paper shadow-pop">
          <div className="relative overflow-hidden bg-leaf px-6 py-8 text-center text-cream sm:px-10">
            <div
              aria-hidden="true"
              className="dot-grid-light pointer-events-none absolute inset-0 opacity-30"
            />
            <span className="relative mx-auto grid h-18 w-18 place-items-center rounded-full border-2 border-ink bg-saffron text-ink shadow-pop-sm">
              <Check className="h-8 w-8" strokeWidth={2.8} />
            </span>
            <p className="relative mt-4 text-[0.68rem] font-extrabold uppercase tracking-[0.16em] text-saffron">
              Rescue complete
            </p>
            <h1 className="relative mt-1 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              Thank you for rescuing!
            </h1>
            <p className="relative mx-auto mt-2 max-w-md text-sm font-semibold leading-relaxed text-cream/80">
              Your rating helps {order.items[0]?.restaurant ?? "this kitchen"}{" "}
              keep packing the good stuff — and helps other foodies find it.
            </p>
          </div>

          <div className="px-6 py-7 sm:px-10">
            <div className="rounded-2xl border-2 border-ink bg-cream p-5 text-center">
              <div
                role="img"
                aria-label={`You rated this rescue ${finalRating} out of 5 stars`}
                className="flex justify-center gap-1.5"
              >
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`h-8 w-8 ${
                      star <= finalRating
                        ? "fill-saffron text-ink"
                        : "text-ink/20"
                    }`}
                  />
                ))}
              </div>
              <p className="mt-2 font-display text-lg font-extrabold">
                {ratingLabels[finalRating] ?? ""}
              </p>
              {finalReview && (
                <p className="mx-auto mt-2 max-w-md text-sm font-semibold italic leading-relaxed text-ink-soft">
                  “{finalReview}”
                </p>
              )}
            </div>

            <div className="mt-5 flex items-start gap-3 rounded-2xl border-2 border-ink/10 bg-leaf-tint px-4 py-3.5 text-xs font-semibold leading-relaxed text-leaf-deep">
              <Leaf className="mt-0.5 h-4 w-4 shrink-0" />
              This rescue kept {orderBoxLabel(order.boxCount)} of fresh food out
              of the bin and saved you Rs. {formatRs(order.savings)}.
            </div>

            <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
              <Link
                href="/orders"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full border-2 border-ink bg-saffron px-5 font-display text-sm font-bold text-ink shadow-pop-sm transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none"
              >
                View my rescues
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href={destination}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full border-2 border-ink bg-paper px-5 font-display text-sm font-bold text-ink transition-colors hover:bg-saffron"
              >
                <RefreshCw className="h-4 w-4" />
                Rescue again
              </Link>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-bold text-ink-soft">
              <Link
                href={`/orders/${order.id}`}
                className="inline-flex items-center gap-1.5 text-leaf underline decoration-saffron decoration-2 underline-offset-4 hover:text-ink"
              >
                <Receipt className="h-3.5 w-3.5" />
                Order receipt
              </Link>
              <Link
                href="/account"
                className="inline-flex items-center gap-1.5 text-leaf underline decoration-saffron decoration-2 underline-offset-4 hover:text-ink"
              >
                <Sparkle className="h-3.5 w-3.5" />
                My dashboard
              </Link>
              <Link
                href="/deals"
                className="inline-flex items-center gap-1.5 text-leaf underline decoration-saffron decoration-2 underline-offset-4 hover:text-ink"
              >
                Today&apos;s deals
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="grid items-start gap-7 lg:grid-cols-[1.15fr_0.85fr]">
      <div className="space-y-5">
        <section className="rounded-[1.75rem] border-2 border-ink bg-paper p-5 shadow-pop sm:p-7">
          <p className="eyebrow text-leaf">
            <Sparkle className="h-3.5 w-3.5" />
            Step 1 of 1 · 20 seconds
          </p>
          <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
            How was your rescue from{" "}
            <span className="font-serif text-[1.08em] font-medium italic text-leaf">
              {order.items[0]?.restaurant ?? "the kitchen"}?
            </span>
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">
            Your honest rating helps the kitchen improve and guides other
            Karachi foodies to the best surplus boxes.
          </p>

          {error && (
            <p
              role="alert"
              className="mt-4 flex items-start gap-2 rounded-2xl border-2 border-chili bg-chili-soft px-4 py-3 text-sm font-bold leading-relaxed text-ink"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-chili" />
              {error}
            </p>
          )}

          {/* Star picker */}
          <div className="mt-7 rounded-[1.5rem] border-2 border-ink/10 bg-cream p-5 text-center">
            <div
              role="radiogroup"
              aria-label="Rate your rescue from 1 to 5 stars"
              className="flex justify-center gap-1.5 sm:gap-2.5"
              onMouseLeave={() => setHovered(0)}
            >
              {[1, 2, 3, 4, 5].map((star) => {
                const filled = star <= displayRating;
                return (
                  <button
                    key={star}
                    type="button"
                    role="radio"
                    aria-checked={rating === star}
                    aria-label={`${star} ${star === 1 ? "star" : "stars"}${
                      ratingLabels[star] ? ` — ${ratingLabels[star]}` : ""
                    }`}
                    onMouseEnter={() => setHovered(star)}
                    onFocus={() => setHovered(star)}
                    onBlur={() => setHovered(0)}
                    onClick={() => {
                      setRating(star);
                      setError(null);
                    }}
                    className={`grid h-13 w-13 place-items-center rounded-2xl border-2 transition-all sm:h-15 sm:w-15 ${
                      filled
                        ? "border-ink bg-saffron shadow-pop-sm"
                        : "border-ink/15 bg-paper hover:border-ink"
                    }`}
                  >
                    <Star
                      className={`h-7 w-7 transition-colors sm:h-8 sm:w-8 ${
                        filled ? "fill-ink text-ink" : "text-ink/25"
                      }`}
                    />
                  </button>
                );
              })}
            </div>
            <p className="mt-4 min-h-6 font-display text-lg font-extrabold">
              {displayRating > 0 ? (
                <>
                  {displayRating}/5 ·{" "}
                  <span className="text-leaf">{ratingLabels[displayRating]}</span>
                </>
              ) : (
                <span className="font-semibold text-ink-soft">
                  Tap a star to rate
                </span>
              )}
            </p>
          </div>

          {/* Quick tags */}
          <div className="mt-6">
            <p className="mb-2 text-xs font-extrabold text-ink">
              What stood out?{" "}
              <span className="font-semibold text-ink-soft">(optional)</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {quickTags.map((tag) => {
                const active = selectedTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleTag(tag)}
                    className={`inline-flex items-center gap-1.5 rounded-full border-2 px-3.5 py-1.5 text-xs font-extrabold transition-all ${
                      active
                        ? "border-ink bg-ink text-cream shadow-pop-sm"
                        : "border-ink/15 bg-paper text-ink hover:border-ink hover:bg-cream"
                    }`}
                  >
                    {active && <Check className="h-3 w-3" strokeWidth={3} />}
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Review */}
          <div className="mt-6">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="review-note" className="text-xs font-extrabold text-ink">
                Leave a review for the kitchen{" "}
                <span className="font-semibold text-ink-soft">(optional)</span>
              </label>
              <span className="text-[0.65rem] font-bold text-ink-soft">
                {review.length}/400
              </span>
            </div>
            <textarea
              id="review-note"
              rows={4}
              maxLength={400}
              value={review}
              onChange={(event) => setReview(event.target.value)}
              placeholder="How was the portion, freshness and pickup experience?"
              className="mt-1.5 w-full rounded-2xl border-2 border-ink/15 bg-cream px-4 py-3 text-sm font-semibold text-ink outline-none transition-colors placeholder:font-medium placeholder:text-ink-soft/55 focus:border-ink focus:ring-2 focus:ring-saffron/50"
            />
          </div>

          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Link
              href={`/orders/${order.id}`}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full border-2 border-ink bg-paper px-5 font-display text-sm font-bold text-ink transition-colors hover:bg-cream-deep"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to order
            </Link>
            <button
              type="submit"
              disabled={pending}
              aria-busy={pending}
              className="group inline-flex h-13 items-center justify-center gap-2 rounded-full border-2 border-ink bg-saffron px-7 font-display text-base font-bold text-ink shadow-pop-sm transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none disabled:cursor-wait disabled:border-ink/20 disabled:bg-cream-deep disabled:text-ink-soft disabled:shadow-none"
            >
              {pending ? (
                <>
                  Saving your rating…
                  <RefreshCw className="h-5 w-5 motion-safe:animate-spin" />
                </>
              ) : (
                <>
                  Submit rating
                  <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                </>
              )}
            </button>
          </div>
          {order.rating !== undefined && (
            <p className="mt-3 text-center text-xs font-semibold text-ink-soft sm:text-right">
              You previously rated this rescue {order.rating}/5 — submitting
              updates it.
            </p>
          )}
        </section>
      </div>

      {/* Summary */}
      <aside className="space-y-5 lg:sticky lg:top-24">
        <section className="overflow-hidden rounded-[1.75rem] border-2 border-ink bg-paper shadow-pop">
          <div className="border-b-2 border-ink/10 bg-cream px-5 py-4">
            <p className="eyebrow text-leaf">
              <Receipt className="h-3.5 w-3.5" />
              Your completed rescue
            </p>
            <p className="mt-1 font-display text-xl font-extrabold tracking-tight">
              Order {order.code}
            </p>
            <p className="text-xs font-semibold text-ink-soft">
              Collected {order.collectedOn ?? order.placedAt}
            </p>
          </div>

          <ul className="space-y-3.5 px-5 py-4">
            {order.items.map((item) => (
              <li key={item.dealId} className="flex gap-3.5">
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 border-ink/10 bg-cream-deep">
                  <Image
                    src={item.image}
                    alt={item.imageAlt}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-sm font-extrabold leading-snug">
                    {item.qty} × {item.title}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-xs font-semibold text-ink-soft">
                    <Store className="h-3.5 w-3.5 text-leaf" />
                    {item.restaurant} · {item.area}
                  </p>
                  <p className="mt-1 font-display text-sm font-extrabold">
                    Rs. {formatRs(item.unitPrice * item.qty)}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <div className="space-y-1.5 border-t-2 border-ink/10 bg-cream px-5 py-4 text-sm font-semibold">
            <div className="flex justify-between">
              <span className="text-ink-soft">Total paid</span>
              <span className="font-display text-base font-extrabold">
                Rs. {formatRs(order.subtotal)}
              </span>
            </div>
            <div className="flex justify-between text-leaf">
              <span>You saved</span>
              <span>Rs. {formatRs(order.savings)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-soft">Boxes rescued</span>
              <span>{orderBoxLabel(order.boxCount)}</span>
            </div>
          </div>
        </section>

        <section className="rounded-[1.5rem] border-2 border-ink/10 bg-leaf-tint p-5">
          <p className="flex items-center gap-2 font-display text-sm font-extrabold text-leaf-deep">
            <Heart className="h-4 w-4" />
            Why your rating matters
          </p>
          <p className="mt-1.5 text-xs font-semibold leading-relaxed text-leaf-deep">
            Kitchens use your stars to tighten portions, packing and pickup
            times. Every review makes the next rescue better — and keeps more
            good food out of the bin.
          </p>
          <div className="mt-3 flex items-center gap-2 rounded-xl border-2 border-ink/10 bg-paper px-3 py-2 text-xs font-extrabold text-ink">
            <CheckCircle className="h-4 w-4 shrink-0 text-leaf" />
            Rescued {orderBoxLabel(order.boxCount)} · saved Rs.{" "}
            {formatRs(order.savings)}
          </div>
        </section>
      </aside>
    </form>
  );
}
