"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { reserveBagAction } from "@/app/actions/orders";
import { useCart } from "@/components/cart-provider";
import {
  ArrowRight,
  Bag,
  Check,
  Clock,
  Close,
  Minus,
  Plus,
  ShieldCheck,
  Trash,
} from "@/components/icons";
import { formatRs } from "@/lib/data";
import type { ReservationReceipt } from "@/lib/orders";

function createIdempotencyKey() {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }
  return `bag-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
}

export function BagDrawer() {
  const {
    lines,
    count,
    subtotal,
    originalTotal,
    savings,
    setQty,
    remove,
    clear,
    isOpen,
    close,
  } = useCart();
  const [receipt, setReceipt] = useState<ReservationReceipt | null>(null);
  const [error, setError] = useState<{
    message: string;
    signature: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();
  const closeRef = useRef<HTMLButtonElement>(null);
  const attemptRef = useRef<{ signature: string; key: string } | null>(null);
  const linesSignature = lines
    .map(({ deal, qty }) => `${deal.id}:${qty}`)
    .join("|");
  // Hide stale errors as soon as the bag changes, without an effect.
  const errorMessage =
    error && error.signature === linesSignature ? error.message : null;

  // Reset the receipt shortly after closing, so reopening never shows a stale one.
  useEffect(() => {
    if (isOpen) return;
    const resetTimer = window.setTimeout(() => {
      setReceipt(null);
      setError(null);
    }, 360);
    return () => window.clearTimeout(resetTimer);
  }, [isOpen]);

  // Lock page scroll + move focus into the drawer while it is open.
  useEffect(() => {
    if (!isOpen) return;
    document.body.style.overflow = "hidden";
    const focusTimer = window.setTimeout(() => closeRef.current?.focus(), 120);
    return () => {
      document.body.style.overflow = "";
      window.clearTimeout(focusTimer);
    };
  }, [isOpen]);

  // Close on Escape.
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, close]);

  const confirmReservation = () => {
    if (lines.length === 0 || isPending) return;
    setError(null);

    // A new bag means a new reservation attempt; keep the key stable only while
    // the exact same bag is being retried (e.g. after a dropped response).
    if (attemptRef.current?.signature !== linesSignature) {
      attemptRef.current = {
        signature: linesSignature,
        key: createIdempotencyKey(),
      };
    }
    const key = attemptRef.current.key;
    const items = lines.map(({ deal, qty }) => ({
      dealId: deal.id,
      qty,
    }));

    startTransition(async () => {
      try {
        const result = await reserveBagAction({
          items,
          idempotencyKey: key,
        });

        if (!result.ok) {
          setError({ message: result.error, signature: linesSignature });
          return;
        }

        setReceipt(result.receipt);
        clear();
      } catch (actionError) {
        console.error("[bag] reserve action failed", actionError);
        setError({
          message:
            "We couldn’t reach the kitchen just now. Check your connection and try again — your bag is still saved.",
          signature: linesSignature,
        });
      }
    });
  };

  const browseDeals = () => {
    close();
    window.setTimeout(() => {
      document
        .getElementById("deals")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 200);
  };

  return (
    <div
      className={`fixed inset-0 z-[80] ${isOpen ? "" : "pointer-events-none"}`}
      aria-hidden={!isOpen}
    >
      {/* Backdrop */}
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close bag"
        onClick={close}
        className={`absolute inset-0 h-full w-full cursor-default bg-ink/60 backdrop-blur-[2px] transition-opacity duration-300 ${
          isOpen ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Your rescue bag"
        inert={!isOpen}
        className={`absolute right-0 top-0 flex h-full w-full max-w-md flex-col border-l-2 border-ink bg-cream shadow-2xl transition-transform duration-300 ease-out ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b-2 border-ink/10 px-5 py-5 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-2xl border-2 border-ink bg-saffron shadow-pop-sm">
              <Bag className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-xl font-extrabold tracking-tight">
                {receipt ? "Reservation confirmed" : "Your rescue bag"}
              </h2>
              <p className="text-xs font-semibold text-ink-soft">
                {receipt
                  ? "Show your code at pickup"
                  : count > 0
                    ? `${count} ${count === 1 ? "box" : "boxes"} ready to rescue`
                    : "Nothing rescued yet"}
              </p>
            </div>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={close}
            aria-label="Close bag"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 border-ink bg-paper transition-colors hover:bg-saffron"
          >
            <Close className="h-5 w-5" />
          </button>
        </div>

        {/* Confirmed */}
        {receipt ? (
          <div className="flex-1 overflow-y-auto px-5 py-8 sm:px-6">
            <div className="animate-rise mx-auto flex w-full max-w-sm flex-col items-center text-center">
              <span className="grid h-20 w-20 place-items-center rounded-full border-2 border-ink bg-leaf text-cream shadow-pop">
                <Check className="h-9 w-9" strokeWidth={2.6} />
              </span>
              <h3 className="mt-6 font-display text-3xl font-extrabold tracking-tight">
                You&apos;re a hero!
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                Your {receipt.count} {receipt.count === 1 ? "box is" : "boxes are"}{" "}
                locked in. Head to the kitchen during your pickup window and show
                this code at the counter.
              </p>

              <div className="mt-6 w-full rounded-2xl border-2 border-dashed border-ink bg-paper p-5">
                <p className="text-[0.68rem] font-extrabold uppercase tracking-[0.16em] text-ink-soft">
                  Pickup code
                </p>
                <p className="mt-1 font-display text-4xl font-extrabold tracking-[0.08em]">
                  {receipt.code}
                </p>
                <div className="my-4 border-t-2 border-dashed border-ink/15" />
                <div className="flex items-center justify-between text-sm font-semibold">
                  <span className="text-ink-soft">Pay at pickup</span>
                  <span className="font-display text-lg font-extrabold">
                    Rs. {formatRs(receipt.total)}
                  </span>
                </div>
                <div className="mt-1 flex items-center justify-between text-sm font-semibold">
                  <span className="text-ink-soft">You saved</span>
                  <span className="text-leaf">
                    Rs. {formatRs(receipt.savings)}
                  </span>
                </div>
              </div>

              {receipt.items.length > 0 && (
                <ul className="mt-4 w-full space-y-1.5 rounded-2xl border-2 border-ink/10 bg-paper px-4 py-3 text-left text-xs font-semibold">
                  {receipt.items.map((item, index) => (
                    <li
                      key={`${index}-${item.title}`}
                      className="flex items-start justify-between gap-3"
                    >
                      <span className="min-w-0">
                        {item.qty} × {item.title}
                      </span>
                      <span className="shrink-0 text-ink-soft">
                        {item.pickup}
                      </span>
                    </li>
                  ))}
                </ul>
              )}

              <p className="mt-4 text-xs leading-relaxed text-ink-soft/80">
                Pay at pickup — nothing has been charged yet. Your code is
                saved in My orders, and the kitchen starts packing closer to
                your pickup window.
              </p>

              <div className="mt-6 flex w-full flex-col gap-2.5">
                <Link
                  href="/orders"
                  onClick={close}
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border-2 border-ink bg-saffron px-6 font-display text-sm font-bold text-ink shadow-pop-sm transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none"
                >
                  View my orders
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={close}
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border-2 border-ink bg-paper px-6 font-display text-sm font-bold text-ink transition-colors hover:bg-cream-deep"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        ) : lines.length === 0 ? (
          /* Empty bag */
          <div className="flex flex-1 flex-col items-center justify-center px-6 py-10 text-center">
            <div className="dot-grid grid h-28 w-28 place-items-center rounded-full border-2 border-ink bg-paper shadow-pop">
              <Bag className="h-10 w-10 text-leaf" />
            </div>
            <h3 className="mt-6 font-display text-2xl font-extrabold tracking-tight">
              Your bag is feeling light
            </h3>
            <p className="mt-2 max-w-xs text-sm leading-relaxed text-ink-soft">
              Rescue a box from today&apos;s drops and it will show up here — up
              to 60% off, freshly packed, gone by tonight.
            </p>
            <button
              type="button"
              onClick={browseDeals}
              className="mt-6 inline-flex h-12 items-center gap-2 rounded-full border-2 border-ink bg-saffron px-6 font-display font-bold text-ink shadow-pop-sm transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none"
            >
              Browse today&apos;s deals
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        ) : (
          /* Items + summary */
          <>
            <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
              <ul className="space-y-4">
                {lines.map(({ deal, qty }) => {
                  const cap = Math.max(0, Math.min(4, deal.unitsLeft));
                  return (
                    <li
                      key={deal.id}
                      className="flex gap-3.5 rounded-2xl border-2 border-ink/10 bg-paper p-3"
                    >
                      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 border-ink/10 bg-cream-deep">
                        <Image
                          src={deal.image}
                          alt={deal.imageAlt}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate font-display text-[0.98rem] font-bold leading-tight">
                              {deal.title}
                            </p>
                            <p className="mt-0.5 truncate text-xs font-semibold text-ink-soft">
                              {deal.restaurant} · {deal.area}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => remove(deal.id)}
                            aria-label={`Remove ${deal.title} from bag`}
                            className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-ink-soft transition-colors hover:bg-chili-soft hover:text-chili"
                          >
                            <Trash className="h-4 w-4" />
                          </button>
                        </div>

                        <p className="mt-2 flex items-center gap-1.5 text-[0.68rem] font-semibold text-ink-soft">
                          <Clock className="h-3.5 w-3.5 shrink-0" />
                          Pickup {deal.pickup}
                        </p>

                        <div className="mt-3 flex items-center justify-between gap-2">
                          <div className="inline-flex items-center rounded-full border-2 border-ink bg-cream">
                            <button
                              type="button"
                              onClick={() => setQty(deal.id, qty - 1)}
                              aria-label={`Decrease quantity of ${deal.title}`}
                              className="grid h-8 w-8 place-items-center rounded-full transition-colors hover:bg-cream-deep"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="w-6 text-center font-display text-sm font-extrabold">
                              {qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => setQty(deal.id, qty + 1)}
                              disabled={qty >= cap}
                              aria-label={`Increase quantity of ${deal.title}`}
                              className="grid h-8 w-8 place-items-center rounded-full transition-colors hover:bg-cream-deep disabled:cursor-not-allowed disabled:opacity-30"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <div className="text-right">
                            <p className="font-display text-base font-extrabold leading-none">
                              Rs. {formatRs(deal.price * qty)}
                            </p>
                            <p className="mt-0.5 text-[0.68rem] font-semibold text-ink-soft/70 line-through">
                              Rs. {formatRs(deal.originalPrice * qty)}
                            </p>
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>

              <div className="mt-5 flex items-start gap-2.5 rounded-2xl border-2 border-ink/10 bg-leaf-tint px-4 py-3 text-xs font-semibold leading-relaxed text-leaf-deep">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
                Freshly packed, never reheated. Free cancellation up to 2 hours
                before pickup.
              </div>
            </div>

            <footer className="border-t-2 border-ink/10 bg-paper px-5 pb-6 pt-5 sm:px-6">
              <div className="space-y-1.5 text-sm font-semibold">
                <div className="flex justify-between">
                  <span className="text-ink-soft">Original menu value</span>
                  <span className="text-ink-soft line-through">
                    Rs. {formatRs(originalTotal)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-leaf">You save</span>
                  <span className="text-leaf">− Rs. {formatRs(savings)}</span>
                </div>
                <div className="mt-2 flex items-baseline justify-between border-t-2 border-dashed border-ink/10 pt-3">
                  <span className="font-display text-base font-extrabold">
                    Total to pay
                  </span>
                  <span className="font-display text-2xl font-extrabold">
                    Rs. {formatRs(subtotal)}
                  </span>
                </div>
              </div>

              {errorMessage && (
                <p
                  role="alert"
                  className="mt-4 rounded-2xl border-2 border-chili bg-chili-soft px-4 py-3 text-xs font-bold leading-relaxed text-ink"
                >
                  {errorMessage}
                </p>
              )}

              <button
                type="button"
                onClick={confirmReservation}
                disabled={isPending}
                aria-busy={isPending}
                className="mt-4 inline-flex h-13 w-full items-center justify-center gap-2 rounded-full border-2 border-ink bg-saffron px-6 font-display text-base font-bold text-ink shadow-pop-sm transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none disabled:cursor-wait disabled:border-ink/20 disabled:bg-cream-deep disabled:text-ink-soft disabled:shadow-none disabled:hover:translate-x-0 disabled:hover:translate-y-0"
              >
                {isPending ? (
                  <>
                    Locking in your boxes
                    <Clock className="h-5 w-5 motion-safe:animate-spin" />
                  </>
                ) : (
                  <>
                    Confirm reservation
                    <ArrowRight className="h-5 w-5" />
                  </>
                )}
              </button>
              <p className="mt-2.5 text-center text-[0.7rem] font-semibold text-ink-soft">
                Pay online or cash at pickup · No hidden fees
              </p>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}

export function CartToast() {
  const { toast, dismissToast, open, lines } = useCart();

  if (!toast) return null;

  return (
    <div
      key={toast.id}
      role="status"
      aria-live="polite"
      className="animate-toast fixed bottom-5 left-1/2 z-[90] flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-center gap-3 rounded-2xl border-2 border-ink bg-paper px-4 py-3 shadow-pop"
    >
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-ink bg-leaf text-cream">
        <Check className="h-4 w-4" strokeWidth={2.8} />
      </span>
      <p className="min-w-0 flex-1 text-sm font-bold leading-snug">
        {toast.message}
      </p>
      {lines.length > 0 ? (
        <button
          type="button"
          onClick={() => {
            dismissToast();
            open();
          }}
          className="shrink-0 rounded-full border-2 border-ink bg-saffron px-3.5 py-1.5 font-display text-xs font-bold text-ink transition-transform hover:-translate-y-0.5"
        >
          View bag
        </button>
      ) : (
        <button
          type="button"
          onClick={dismissToast}
          aria-label="Dismiss notification"
          className="grid h-8 w-8 shrink-0 place-items-center rounded-full transition-colors hover:bg-cream-deep"
        >
          <Close className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
