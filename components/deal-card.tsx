"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/components/cart-provider";
import {
  ArrowRight,
  Check,
  Clock,
  Heart,
  MapPin,
  Star,
  Store,
} from "@/components/icons";
import { formatRs, type Deal } from "@/lib/data";

const SAVED_KEY = "bachat-bites-saved-v1";

function persistSaved(ids: string[]) {
  try {
    window.localStorage.setItem(SAVED_KEY, JSON.stringify(ids));
  } catch {
    // Ignore quota / privacy-mode errors.
  }
}

export function useSavedDeal(dealId: string) {
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(SAVED_KEY);
        if (!raw) return;
        const parsed: unknown = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setSaved(parsed.includes(dealId));
        }
      } catch {
        // Storage unavailable or corrupt — leave unsaved.
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [dealId]);

  const toggleSave = () => {
    setSaved((prev) => {
      const next = !prev;
      try {
        const raw = window.localStorage.getItem(SAVED_KEY);
        const parsed: unknown = raw ? JSON.parse(raw) : [];
        const current = Array.isArray(parsed)
          ? parsed.filter((item): item is string => typeof item === "string")
          : [];
        const ids = next
          ? Array.from(new Set([...current, dealId]))
          : current.filter((item) => item !== dealId);
        persistSaved(ids);
      } catch {
        // Ignore quota / privacy-mode errors.
      }
      return next;
    });
  };

  return { saved, toggleSave };
}

export function DealCard({ deal }: { deal: Deal }) {
  const { add } = useCart();
  const { saved, toggleSave } = useSavedDeal(deal.id);

  const discount = Math.round((1 - deal.price / deal.originalPrice) * 100);
  const soldOut = deal.unitsLeft <= 0;
  const claimed = Math.min(
    100,
    Math.max(
      0,
      Math.round(((deal.unitsTotal - deal.unitsLeft) / deal.unitsTotal) * 100),
    ),
  );
  const lowStock = !soldOut && deal.unitsLeft <= 4;
  const detailHref = `/deals/${deal.id}`;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[1.75rem] border-2 border-ink bg-paper shadow-[6px_6px_0_0_rgba(20,35,27,0.92)] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[10px_10px_0_0_#14231b]">
      {/* Photo */}
      <div className="relative h-52 overflow-hidden border-b-2 border-ink bg-cream-deep">
        <Link
          href={detailHref}
          aria-label={`View ${deal.title}`}
          className="absolute inset-0"
        >
          <Image
            src={deal.image}
            alt={deal.imageAlt}
            fill
            sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-700 group-hover:scale-[1.06]"
          />
        </Link>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/45 via-transparent to-ink/10"
        />

        <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
          <span className="rounded-full border-2 border-ink bg-chili px-2.5 py-1 text-xs font-extrabold text-cream">
            −{discount}%
          </span>
          {deal.badge && (
            <span className="rounded-full border-2 border-ink bg-saffron px-2.5 py-1 text-xs font-extrabold text-ink">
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
          className="absolute right-3 top-3 z-10 grid h-10 w-10 place-items-center rounded-full border-2 border-ink bg-paper transition-colors hover:bg-chili-soft"
        >
          <Heart
            className={`h-5 w-5 transition-colors ${
              saved ? "fill-chili text-chili" : "text-ink"
            }`}
          />
        </button>

        <span className="pointer-events-none absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-cream/95 px-3 py-1 text-[0.7rem] font-extrabold text-ink backdrop-blur-sm">
          <Clock className="h-3.5 w-3.5 shrink-0" />
          Pickup {deal.pickup}
        </span>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-3 text-xs font-semibold text-ink-soft">
          <span className="flex min-w-0 items-center gap-1.5">
            <Store className="h-3.5 w-3.5 shrink-0 text-leaf" />
            <span className="truncate font-bold text-ink">
              {deal.restaurant}
            </span>
            <span
              role="img"
              aria-label="Verified partner"
              className="grid h-4 w-4 shrink-0 place-items-center rounded-full bg-leaf text-cream"
            >
              <Check className="h-2.5 w-2.5" strokeWidth={3.2} />
            </span>
          </span>
          <span className="inline-flex shrink-0 items-center gap-1">
            <Star className="h-3.5 w-3.5 text-ink" />
            {deal.rating}
            <span className="font-medium text-ink-soft/75">
              ({deal.reviews})
            </span>
          </span>
        </div>

        <div className="mt-2.5 flex items-start justify-between gap-3">
          <h3 className="font-display text-xl font-extrabold leading-snug tracking-tight">
            <Link
              href={detailHref}
              className="rounded-sm transition-colors hover:text-leaf focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf"
            >
              {deal.title}
            </Link>
          </h3>
          <span className="mt-0.5 shrink-0 rounded-full bg-leaf-tint px-2.5 py-1 text-[0.68rem] font-extrabold text-leaf-deep">
            {deal.cuisine}
          </span>
        </div>

        <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
          {deal.description}
        </p>

        <p className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-ink-soft">
          <MapPin className="h-3.5 w-3.5 shrink-0" />
          {deal.area} · {deal.distanceKm} km away
        </p>

        {/* Stock */}
        <div className="mt-4">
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
                ? "Sold out for today"
                : lowStock
                  ? `Hurry — only ${deal.unitsLeft} left`
                  : `${deal.unitsLeft} of ${deal.unitsTotal} left`}
            </span>
            <span className="text-ink-soft">{claimed}% claimed</span>
          </div>
          <div className="mt-1.5 h-2.5 overflow-hidden rounded-full border-2 border-ink/10 bg-cream-deep">
            <div
              className={`h-full rounded-full ${
                soldOut ? "bg-ink/25" : lowStock ? "bg-chili" : "bg-saffron"
              }`}
              style={{ width: `${claimed}%` }}
            />
          </div>
        </div>

        {/* Price + CTA */}
        <div className="mt-auto flex items-end justify-between gap-3 border-t-2 border-dashed border-ink/10 pt-5">
          <div>
            <div className="flex flex-wrap items-baseline gap-x-2">
              <span className="font-display text-[1.7rem] font-extrabold leading-none">
                Rs. {formatRs(deal.price)}
              </span>
              <span className="text-sm font-semibold text-ink-soft/70 line-through">
                Rs. {formatRs(deal.originalPrice)}
              </span>
            </div>
            <p className="mt-1.5 text-[0.7rem] font-extrabold uppercase tracking-wider text-leaf">
              You save Rs. {formatRs(deal.originalPrice - deal.price)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => add(deal)}
            disabled={soldOut}
            className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full border-2 border-ink bg-ink px-4 font-display text-sm font-bold text-cream transition-all hover:bg-leaf hover:shadow-pop-sm disabled:cursor-not-allowed disabled:border-ink/20 disabled:bg-cream-deep disabled:text-ink-soft disabled:hover:shadow-none"
          >
            {soldOut ? "Sold out" : "Reserve"}
            {!soldOut && <ArrowRight className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </article>
  );
}
