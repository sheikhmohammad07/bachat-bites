import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { DealCard } from "@/components/deal-card";
import { SitePageLoading } from "@/components/site-page-loading";
import {
  ArrowRight,
  Bag,
  CheckCircle,
  Clock,
  Heart,
  Leaf,
  MapPin,
  Receipt,
  Sparkle,
  Star,
  Store,
  Wallet,
} from "@/components/icons";
import { favouriteKitchens } from "@/lib/customer-data";
import { formatRs } from "@/lib/data";
import {
  orderBoxLabel,
  orderStatusMeta,
  statusStepIndex,
  timelineSteps,
} from "@/lib/order-display";
import type { CustomerOrder } from "@/lib/orders";
import {
  getCurrentCustomer,
  getCurrentCustomerId,
} from "@/lib/server/customers";
import { getDeals } from "@/lib/server/deals";
import { getCustomerOrders } from "@/lib/server/orders";

export const metadata: Metadata = {
  title: "My dashboard — Bachat Bites",
  description:
    "Your foodie dashboard: track active pickups, see meals and money saved, revisit past rescues and find your next box across Karachi.",
};

function ActivePickupCard({ order }: { order: CustomerOrder }) {
  const meta = orderStatusMeta[order.status];
  const stepIndex = statusStepIndex[order.status];
  const item = order.items[0];
  if (!item) return null;

  return (
    <section
      aria-label="Active pickup"
      className="relative overflow-hidden rounded-[1.75rem] border-2 border-ink bg-ink p-5 text-cream shadow-pop sm:p-7"
    >
      <div
        aria-hidden="true"
        className="dot-grid-light pointer-events-none absolute inset-0 opacity-30"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-saffron/25 blur-3xl"
      />
      <div className="relative">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="eyebrow text-saffron">
            <span className="h-2 w-2 rounded-full bg-chili motion-safe:animate-pulse" />
            Next pickup
          </p>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border-2 px-3 py-1 text-[0.65rem] font-extrabold uppercase tracking-[0.1em] ${meta.pill}`}
          >
            {meta.label}
          </span>
        </div>

        <div className="mt-4 flex flex-col gap-5 lg:flex-row lg:items-center">
          <div className="flex min-w-0 flex-1 items-center gap-4">
            <Link
              href={`/orders/${order.id}`}
              aria-label={`Track order ${order.code}`}
              className="relative h-22 w-22 shrink-0 overflow-hidden rounded-2xl border-2 border-cream bg-cream-deep"
            >
              <Image
                src={item.image}
                alt={item.imageAlt}
                fill
                sizes="88px"
                className="object-cover"
              />
            </Link>
            <div className="min-w-0">
              <h2 className="font-display text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl">
                {item.title}
                {order.boxCount > item.qty ? ` + ${order.boxCount - item.qty} more` : ""}
              </h2>
              <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-cream/70">
                <span className="inline-flex items-center gap-1.5">
                  <Store className="h-3.5 w-3.5 text-saffron" />
                  {item.restaurant}, {item.area}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-saffron" />
                  Pickup {item.pickup}
                </span>
              </p>
              <p className="mt-2 text-sm font-semibold leading-relaxed text-cream/70">
                {meta.description}
              </p>
            </div>
          </div>

          <div className="flex w-full shrink-0 flex-col gap-3 rounded-2xl border-2 border-cream/25 bg-cream/5 p-4 lg:w-64">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[0.6rem] font-extrabold uppercase tracking-[0.16em] text-cream/60">
                  Pickup code
                </p>
                <p className="font-display text-2xl font-extrabold tracking-[0.08em] text-saffron">
                  {order.code}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[0.6rem] font-extrabold uppercase tracking-[0.16em] text-cream/60">
                  Total
                </p>
                <p className="font-display text-lg font-extrabold">
                  Rs. {formatRs(order.subtotal)}
                </p>
              </div>
            </div>
            <Link
              href={`/orders/${order.id}`}
              className="group inline-flex h-11 items-center justify-center gap-2 rounded-full border-2 border-ink bg-saffron px-5 font-display text-sm font-bold text-ink shadow-pop-sm transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none"
            >
              Track pickup
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>

        {/* Mini timeline */}
        <ol className="relative mt-6 flex items-center gap-1 border-t-2 border-cream/15 pt-4 sm:gap-2">
          {timelineSteps.map((step, index) => {
            const done = index < stepIndex;
            const current = index === stepIndex;
            return (
              <li
                key={step.key}
                className="flex min-w-0 flex-1 items-center gap-1 sm:gap-2"
              >
                <span
                  className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 border-cream text-[0.6rem] font-extrabold ${
                    done
                      ? "bg-leaf text-cream"
                      : current
                        ? "bg-saffron text-ink"
                        : "bg-transparent text-cream/50"
                  }`}
                >
                  {index + 1}
                </span>
                <span
                  className={`hidden truncate text-[0.68rem] font-bold sm:block ${
                    current
                      ? "text-saffron"
                      : done
                        ? "text-cream"
                        : "text-cream/45"
                  }`}
                >
                  {step.label}
                </span>
                {index < timelineSteps.length - 1 && (
                  <span
                    aria-hidden="true"
                    className={`h-0.5 min-w-2 flex-1 rounded-full ${
                      done ? "bg-leaf" : "bg-cream/15"
                    }`}
                  />
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

function RecentRescueRow({ order }: { order: CustomerOrder }) {
  const meta = orderStatusMeta[order.status];
  const item = order.items[0];
  const cancelled = order.status === "cancelled";

  return (
    <li className="flex flex-col gap-3 rounded-2xl border-2 border-ink/10 bg-cream p-3.5 sm:flex-row sm:items-center">
      {item && (
        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border-2 border-ink/10 bg-cream-deep">
          <Image
            src={item.image}
            alt={item.imageAlt}
            fill
            sizes="56px"
            className="object-cover"
          />
        </div>
      )}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="truncate font-display text-sm font-extrabold">
            {item?.title ?? "Rescue order"}
          </p>
          <span
            className={`rounded-full border-2 px-2 py-0.5 text-[0.58rem] font-extrabold uppercase tracking-[0.08em] ${meta.pill}`}
          >
            {meta.label}
          </span>
        </div>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[0.7rem] font-semibold text-ink-soft">
          <span>{order.collectedOn ?? order.cancelledOn ?? order.placedAt}</span>
          <span>Code {order.code}</span>
          <span>{orderBoxLabel(order.boxCount)}</span>
        </p>
      </div>
      <div className="flex shrink-0 items-center justify-between gap-4 sm:flex-col sm:items-end sm:gap-1">
        <div className="text-right">
          <p className="font-display text-sm font-extrabold">
            Rs. {formatRs(order.subtotal)}
          </p>
          {!cancelled && (
            <p className="text-[0.65rem] font-bold text-leaf">
              Saved Rs. {formatRs(order.savings)}
            </p>
          )}
        </div>
        <Link
          href={`/orders/${order.id}`}
          className="inline-flex items-center gap-1 text-[0.68rem] font-extrabold text-leaf underline decoration-saffron decoration-2 underline-offset-4 hover:text-ink"
        >
          {cancelled ? "View" : order.rating === undefined && !cancelled ? "Rate / view" : "View order"}
          <ArrowRight className="h-3 w-3" />
        </Link>
      </div>
    </li>
  );
}

export default function AccountPage() {
  return (
    <Suspense fallback={<SitePageLoading label="Loading your dashboard…" />}>
      <AccountPageContent />
    </Suspense>
  );
}

async function AccountPageContent() {
  const customerId = await getCurrentCustomerId();
  const [profile, history, deals] = await Promise.all([
    getCurrentCustomer(),
    getCustomerOrders(customerId),
    getDeals(),
  ]);
  const firstName = profile.name.split(" ")[0] || profile.name;
  const nextPickup = history.active[0] ?? null;
  const recentPast = history.past.slice(0, 4);
  const picks = deals.slice(0, 3);
  const collectedCount = history.past.filter(
    (order) => order.status === "collected",
  ).length;

  return (
    <div className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="dot-grid pointer-events-none absolute inset-x-0 top-0 h-96 opacity-35"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-12 h-72 w-72 rounded-full bg-leaf/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-0 h-80 w-80 rounded-full bg-saffron/30 blur-3xl"
      />

      <div className="wrap relative pb-20 pt-8 sm:pt-10">
        {/* Greeting */}
        <div className="flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="eyebrow text-leaf">
              <Sparkle className="h-4 w-4" />
              Foodie dashboard
            </p>
            <h1 className="mt-3 font-display text-4xl font-extrabold leading-[1.03] tracking-tight sm:text-5xl">
              Salaam, {firstName}.{" "}
              <span className="font-serif text-[1.08em] font-medium italic text-leaf">
                Here&apos;s your rescue HQ.
              </span>
            </h1>
            <p className="mt-4 text-base leading-relaxed text-ink-soft sm:text-lg">
              Track your next pickup, see the meals and money you&apos;ve saved,
              and find a fresh box near you — all from one place.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-3 rounded-full border-2 border-ink bg-paper py-1.5 pl-1.5 pr-5 shadow-pop-sm">
              <span className="grid h-11 w-11 place-items-center rounded-full border-2 border-ink bg-saffron font-display text-sm font-extrabold">
                {profile.initials}
              </span>
              <div className="leading-tight">
                <p className="text-sm font-extrabold">{profile.name}</p>
                <p className="text-[0.68rem] font-semibold text-ink-soft">
                  {profile.roleLabel}
                </p>
              </div>
            </div>
            <Link
              href="/deals"
              className="group inline-flex h-12 items-center gap-2 rounded-full border-2 border-ink bg-saffron px-5 font-display text-sm font-bold text-ink shadow-pop-sm transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none"
            >
              Order food
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>

        {/* Next pickup / empty */}
        <div className="mt-9">
          {nextPickup ? (
            <ActivePickupCard order={nextPickup} />
          ) : (
            <section className="flex flex-col items-start gap-4 rounded-[1.75rem] border-2 border-dashed border-ink/25 bg-paper/70 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
              <div className="flex items-start gap-4">
                <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl border-2 border-ink bg-leaf text-cream shadow-pop-sm">
                  <CheckCircle className="h-7 w-7" />
                </span>
                <div>
                  <p className="eyebrow text-leaf">No active pickups</p>
                  <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight">
                    All caught up — what&apos;s for dinner?
                  </h2>
                  <p className="mt-1 max-w-lg text-sm leading-relaxed text-ink-soft">
                    Fresh surplus boxes drop every afternoon across Karachi.
                    Reserve one and your pickup code lands right here.
                  </p>
                </div>
              </div>
              <Link
                href="/deals"
                className="inline-flex h-12 shrink-0 items-center gap-2 rounded-full border-2 border-ink bg-saffron px-5 font-display text-sm font-bold text-ink shadow-pop-sm transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none"
              >
                Browse today&apos;s deals
                <ArrowRight className="h-4 w-4" />
              </Link>
            </section>
          )}
        </div>

        {/* Impact stats */}
        <dl className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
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

        <div className="mt-10 grid items-start gap-7 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="space-y-7">
            {/* Recent rescues */}
            <section className="rounded-[1.75rem] border-2 border-ink bg-paper p-5 shadow-pop-sm sm:p-6">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="eyebrow text-leaf">
                    <Receipt className="h-3.5 w-3.5" />
                    Rescue history
                  </p>
                  <h2 className="mt-1.5 font-display text-2xl font-extrabold tracking-tight">
                    Recent rescues
                  </h2>
                </div>
                <Link
                  href="/orders"
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-leaf underline decoration-saffron decoration-2 underline-offset-4 transition-colors hover:text-ink"
                >
                  See all orders
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              {recentPast.length === 0 ? (
                <div className="mt-4 rounded-2xl border-2 border-dashed border-ink/15 bg-cream px-4 py-8 text-center">
                  <span className="mx-auto grid h-14 w-14 place-items-center rounded-full border-2 border-ink bg-saffron">
                    <Bag className="h-6 w-6" />
                  </span>
                  <p className="mt-3 font-display text-lg font-extrabold">
                    No completed rescues yet
                  </p>
                  <p className="mx-auto mt-1 max-w-sm text-xs font-semibold leading-relaxed text-ink-soft">
                    Once you collect your first box, it shows up here with your
                    savings and a shortcut to rate the kitchen.
                  </p>
                </div>
              ) : (
                <ul className="mt-4 space-y-3">
                  {recentPast.map((order) => (
                    <RecentRescueRow key={order.id} order={order} />
                  ))}
                </ul>
              )}

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-ink/10 bg-leaf-tint px-4 py-3 text-xs font-semibold text-leaf-deep">
                <span className="inline-flex items-center gap-2">
                  <Leaf className="h-4 w-4 shrink-0" />
                  {collectedCount} completed{" "}
                  {collectedCount === 1 ? "rescue" : "rescues"} ·{" "}
                  {history.active.length} active
                </span>
                <Link
                  href="/orders"
                  className="font-extrabold underline decoration-saffron decoration-2 underline-offset-4 hover:text-ink"
                >
                  Open order history
                </Link>
              </div>
            </section>

            {/* Recommended deals */}
            <section aria-labelledby="account-picks">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="eyebrow text-leaf">
                    <Sparkle className="h-3.5 w-3.5" />
                    Picked for you
                  </p>
                  <h2
                    id="account-picks"
                    className="mt-1.5 font-display text-2xl font-extrabold tracking-tight"
                  >
                    Today&apos;s good{" "}
                    <span className="font-serif text-[1.08em] font-medium italic text-leaf">
                      finds.
                    </span>
                  </h2>
                </div>
                <Link
                  href="/deals"
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-leaf underline decoration-saffron decoration-2 underline-offset-4 transition-colors hover:text-ink"
                >
                  All today&apos;s deals
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              {picks.length === 0 ? (
                <p className="mt-4 rounded-2xl border-2 border-dashed border-ink/15 bg-paper px-4 py-6 text-center text-sm font-semibold text-ink-soft">
                  No live boxes right now — check back after the next drop.
                </p>
              ) : (
                <ul className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {picks.map((deal) => (
                    <li key={deal.id}>
                      <DealCard deal={deal} />
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          {/* Sidebar */}
          <aside className="space-y-5 lg:sticky lg:top-24">
            {/* Quick actions */}
            <section className="rounded-[1.75rem] border-2 border-ink bg-paper p-5 shadow-pop-sm">
              <h2 className="font-display text-xl font-extrabold tracking-tight">
                Quick actions
              </h2>
              <div className="mt-4 grid gap-2.5">
                <Link
                  href="/deals"
                  className="group flex items-center gap-3 rounded-2xl border-2 border-ink bg-cream p-3.5 transition-all hover:bg-saffron hover:shadow-pop-sm"
                >
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border-2 border-ink bg-paper">
                    <Bag className="h-4.5 w-4.5 text-leaf" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-sm font-extrabold">
                      Rescue a box today
                    </span>
                    <span className="block text-[0.68rem] font-semibold text-ink-soft">
                      Fresh drops across 8 Karachi neighbourhoods
                    </span>
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-ink-soft transition-transform group-hover:translate-x-1" />
                </Link>
                <Link
                  href="/orders"
                  className="group flex items-center gap-3 rounded-2xl border-2 border-ink bg-cream p-3.5 transition-all hover:bg-saffron hover:shadow-pop-sm"
                >
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border-2 border-ink bg-paper">
                    <Receipt className="h-4.5 w-4.5 text-leaf" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-sm font-extrabold">
                      Track & rate rescues
                    </span>
                    <span className="block text-[0.68rem] font-semibold text-ink-soft">
                      Pickup codes, receipts and kitchen reviews
                    </span>
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-ink-soft transition-transform group-hover:translate-x-1" />
                </Link>
                <Link
                  href="/checkout"
                  className="group flex items-center gap-3 rounded-2xl border-2 border-ink bg-cream p-3.5 transition-all hover:bg-saffron hover:shadow-pop-sm"
                >
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border-2 border-ink bg-paper">
                    <Wallet className="h-4.5 w-4.5 text-leaf" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-sm font-extrabold">
                      Checkout
                    </span>
                    <span className="block text-[0.68rem] font-semibold text-ink-soft">
                      Review your bag and lock in pickup
                    </span>
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-ink-soft transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </section>

            {/* Profile card */}
            <section className="rounded-[1.75rem] border-2 border-ink bg-cream p-5">
              <div className="flex items-center gap-3">
                <span className="grid h-12 w-12 place-items-center rounded-2xl border-2 border-ink bg-saffron font-display text-sm font-extrabold shadow-pop-sm">
                  {profile.initials}
                </span>
                <div className="min-w-0">
                  <p className="font-display text-base font-extrabold">
                    {profile.name}
                  </p>
                  <p className="text-xs font-semibold text-ink-soft">
                    {profile.roleLabel}
                  </p>
                </div>
              </div>
              <dl className="mt-4 space-y-2.5 border-t-2 border-dashed border-ink/10 pt-4 text-xs font-semibold">
                {profile.email && (
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-ink-soft">Email</dt>
                    <dd className="truncate font-bold text-ink">{profile.email}</dd>
                  </div>
                )}
                {profile.phone && (
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-ink-soft">Mobile</dt>
                    <dd className="font-bold text-ink">{profile.phone}</dd>
                  </div>
                )}
                {profile.area && (
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-ink-soft">Area</dt>
                    <dd className="inline-flex items-center gap-1 font-bold text-ink">
                      <MapPin className="h-3.5 w-3.5 text-leaf" />
                      {profile.area}
                    </dd>
                  </div>
                )}
              </dl>
              <p className="mt-4 rounded-xl border-2 border-ink/10 bg-paper px-3 py-2 text-[0.68rem] font-semibold leading-relaxed text-ink-soft">
                Your pickup details are pre-filled at checkout from this profile.
              </p>
            </section>

            {/* Favourite kitchens */}
            <section className="rounded-[1.75rem] border-2 border-ink bg-paper p-5 shadow-pop-sm">
              <p className="eyebrow text-leaf">
                <Heart className="h-3.5 w-3.5" />
                Saved kitchens
              </p>
              <ul className="mt-3 space-y-2.5">
                {favouriteKitchens.map((kitchen) => (
                  <li key={kitchen.name}>
                    <Link
                      href="/deals"
                      className="flex items-center gap-3 rounded-2xl border-2 border-ink/10 bg-cream p-3 transition-colors hover:border-ink hover:bg-saffron-soft"
                    >
                      <span
                        className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl border-2 border-ink font-display text-xs font-extrabold ${kitchen.tint}`}
                      >
                        {kitchen.initials}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-display text-sm font-extrabold">
                          {kitchen.name}
                        </span>
                        <span className="block text-[0.68rem] font-semibold text-ink-soft">
                          {kitchen.cuisine} · {kitchen.area}
                        </span>
                      </span>
                      <span className="inline-flex shrink-0 items-center gap-1 text-xs font-extrabold">
                        <Star className="h-3.5 w-3.5 fill-saffron text-ink" />
                        {kitchen.rating}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}
