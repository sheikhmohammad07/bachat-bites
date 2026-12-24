import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { OrdersClient } from "@/components/orders-client";
import { SitePageLoading } from "@/components/site-page-loading";
import {
  ArrowRight,
  Heart,
  Leaf,
  Sparkle,
  Star,
  Store,
} from "@/components/icons";
import { favouriteKitchens } from "@/lib/customer-data";
import type { CustomerOrdersView } from "@/lib/orders";
import {
  getCurrentCustomer,
  getCurrentCustomerId,
} from "@/lib/server/customers";
import { getCustomerOrders } from "@/lib/server/orders";

export const metadata: Metadata = {
  title: "My orders — Bachat Bites",
  description:
    "Track your active pickups and revisit past rescues. Your pickup codes, pickup windows and savings all in one place.",
};

export default function OrdersPage() {
  return (
    <Suspense fallback={<SitePageLoading label="Loading your orders…" />}>
      <OrdersPageContent />
    </Suspense>
  );
}

async function OrdersPageContent() {
  const customerId = await getCurrentCustomerId();
  const [profile, history] = await Promise.all([
    getCurrentCustomer(),
    getCustomerOrders(customerId),
  ]);
  const view: CustomerOrdersView = { profile, ...history };
  const firstName = profile.name.split(" ")[0] || profile.name;

  return (
    <div className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="dot-grid pointer-events-none absolute inset-x-0 top-0 h-80 opacity-35"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-12 h-72 w-72 rounded-full bg-leaf/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-0 h-72 w-72 rounded-full bg-saffron/30 blur-3xl"
      />

      <div className="wrap relative pb-20 pt-8 sm:pt-10">
        {/* Header */}
        <div className="flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="eyebrow text-leaf">
              <span className="h-2 w-2 rounded-full bg-chili" />
              Your rescue history
            </p>
            <h1 className="mt-3 font-display text-4xl font-extrabold leading-[1.03] tracking-tight sm:text-5xl">
              Salaam, {firstName}.{" "}
              <span className="font-serif text-[1.08em] font-medium italic text-leaf">
                My rescues.
              </span>
            </h1>
            <p className="mt-4 text-base leading-relaxed text-ink-soft sm:text-lg">
              Active pickups, pickup codes and every box you’ve saved from the
              bin — all in one place. Show your code at the counter and you’re
              good to go.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/account"
              aria-label="Open your foodie dashboard"
              className="flex items-center gap-3 rounded-full border-2 border-ink bg-paper py-1.5 pl-1.5 pr-5 shadow-pop-sm transition-colors hover:bg-saffron-soft"
            >
              <span className="grid h-11 w-11 place-items-center rounded-full border-2 border-ink bg-saffron font-display text-sm font-extrabold">
                {profile.initials}
              </span>
              <div className="leading-tight">
                <p className="text-sm font-extrabold">{profile.name}</p>
                <p className="text-[0.68rem] font-semibold text-ink-soft">
                  My dashboard
                </p>
              </div>
            </Link>
            <Link
              href="/deals"
              className="group inline-flex h-12 items-center gap-2 rounded-full border-2 border-ink bg-saffron px-5 font-display text-sm font-bold text-ink shadow-pop-sm transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none"
            >
              Order food
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>

        {/* Impact stats */}
        <dl className="mt-9 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {history.impact.map((stat, index) => (
            <div
              key={stat.label}
              className={`rounded-[1.5rem] border-2 border-ink p-5 shadow-pop-sm ${
                ["bg-saffron", "bg-paper", "bg-leaf-tint", "bg-paper"][index]
              }`}
            >
              <dt className="text-[0.65rem] font-extrabold uppercase tracking-[0.14em] text-ink/70">
                {stat.label}
              </dt>
              <dd className="mt-2 font-display text-2xl font-extrabold leading-none tracking-tight sm:text-3xl">
                {stat.value}
              </dd>
              <dd className="mt-2 text-xs font-semibold text-ink/70">
                {stat.note}
              </dd>
            </div>
          ))}
        </dl>

        <OrdersClient view={view} />

        {/* Favourite kitchens */}
        <section aria-labelledby="fav-kitchens" className="mt-16">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow text-leaf">
                <Heart className="h-4 w-4" />
                Saved kitchens
              </p>
              <h2
                id="fav-kitchens"
                className="mt-2 font-display text-3xl font-extrabold tracking-tight"
              >
                Your favourite{" "}
                <span className="font-serif text-[1.08em] font-medium italic text-leaf">
                  kitchens.
                </span>
              </h2>
            </div>
            <Link
              href="/deals"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-leaf underline decoration-saffron decoration-2 underline-offset-4 transition-colors hover:text-ink"
            >
              See all today’s boxes
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <ul className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {favouriteKitchens.map((kitchen) => (
              <li
                key={kitchen.name}
                className="flex flex-col rounded-[1.75rem] border-2 border-ink bg-paper p-5 shadow-[6px_6px_0_0_rgba(20,35,27,0.92)] transition-all hover:-translate-y-1 hover:shadow-[9px_9px_0_0_#14231b]"
              >
                <div className="flex items-start justify-between gap-3">
                  <span
                    className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl border-2 border-ink font-display text-base font-extrabold ${kitchen.tint}`}
                  >
                    {kitchen.initials}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-cream px-2.5 py-1 text-xs font-extrabold">
                    <Star className="h-3.5 w-3.5 fill-saffron" />
                    {kitchen.rating}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-xl font-extrabold tracking-tight">
                  {kitchen.name}
                </h3>
                <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-ink-soft">
                  <Store className="h-3.5 w-3.5 text-leaf" />
                  {kitchen.cuisine} · {kitchen.area}, Karachi
                </p>
                <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-leaf">
                  <Leaf className="h-3.5 w-3.5" />
                  {kitchen.pickups} rescues with them so far
                </p>
                <Link
                  href="/deals"
                  className="mt-5 inline-flex h-11 items-center justify-center gap-2 rounded-full border-2 border-ink bg-cream px-4 font-display text-sm font-bold text-ink transition-colors hover:bg-saffron"
                >
                  Find their boxes today
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* Footer CTA */}
        <div className="relative mt-16 overflow-hidden rounded-[2rem] border-2 border-ink bg-ink p-7 text-cream shadow-pop sm:p-9">
          <div
            aria-hidden="true"
            className="dot-grid-light pointer-events-none absolute inset-0 opacity-40"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-saffron/25 blur-3xl"
          />
          <div className="relative flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-xl">
              <p className="eyebrow text-saffron">
                <Sparkle className="h-4 w-4" />
                One more rescue?
              </p>
              <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
                There are still boxes waiting in your neighbourhood.
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-cream/65">
                New listings appear every afternoon across Karachi — grab one
                before it’s gone.
              </p>
            </div>
            <Link
              href="/deals"
              className="group inline-flex h-14 shrink-0 items-center gap-2.5 rounded-full border-2 border-ink bg-saffron px-7 font-display text-base font-bold text-ink shadow-[4px_4px_0_0_#fbf5e9] transition-all hover:translate-x-[3px] hover:translate-y-[3px] hover:shadow-none"
            >
              Browse today’s deals
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
