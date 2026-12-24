import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SitePageLoading } from "@/components/site-page-loading";
import {
  ArrowRight,
  Bell,
  Check,
  CheckCircle,
  Clock,
  MapPin,
  Phone,
  Receipt,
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
  orderPaymentSummary,
  orderStatusMeta,
} from "@/lib/order-display";
import { getCurrentCustomerId } from "@/lib/server/customers";
import { getOrderById } from "@/lib/server/orders";

type SuccessPageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({
  params,
}: SuccessPageProps): Promise<Metadata> {
  const { id } = await params;
  const customerId = await getCurrentCustomerId();
  const order = await getOrderById(customerId, id);
  return {
    title: order
      ? `Order ${order.code} confirmed — Bachat Bites`
      : "Order confirmed — Bachat Bites",
    description:
      "Your surplus boxes are locked in. Keep your pickup code handy and collect during the kitchen’s pickup window.",
  };
}

const nextSteps = [
  {
    title: "Kitchen starts packing",
    body: "The kitchen sees your order right away and packs it fresh closer to your pickup window.",
    icon: Store,
  },
  {
    title: "Head over during pickup",
    body: "Show your pickup code at the counter during the window listed on your order.",
    icon: MapPin,
  },
  {
    title: "Collect, then rate",
    body: "Tap “Mark as collected” once you have your box, then leave a star rating for the kitchen.",
    icon: Star,
  },
];

export default function OrderSuccessPage(props: SuccessPageProps) {
  return (
    <Suspense fallback={<SitePageLoading label="Loading your order…" />}>
      <OrderSuccessContent {...props} />
    </Suspense>
  );
}

async function OrderSuccessContent({ params }: SuccessPageProps) {
  const { id } = await params;
  const customerId = await getCurrentCustomerId();
  const order = await getOrderById(customerId, id);
  if (!order) notFound();

  const meta = orderStatusMeta[order.status];
  const active = isActiveStatus(order.status);

  return (
    <div className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="dot-grid pointer-events-none absolute inset-x-0 top-0 h-96 opacity-35"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-leaf/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-20 h-80 w-80 rounded-full bg-saffron/35 blur-3xl"
      />

      <div className="wrap relative pb-20 pt-10 sm:pt-14">
        {/* Celebration header */}
        <div className="mx-auto max-w-3xl text-center">
          <span className="animate-rise mx-auto grid h-20 w-20 place-items-center rounded-full border-2 border-ink bg-leaf text-cream shadow-pop">
            <Check className="h-9 w-9" strokeWidth={2.6} />
          </span>
          <p className="eyebrow mt-6 justify-center text-leaf">
            <Sparkle className="h-4 w-4" />
            Order confirmed
          </p>
          <h1 className="mt-3 font-display text-4xl font-extrabold leading-[1.03] tracking-tight sm:text-5xl">
            You&apos;re a hero,{" "}
            <span className="font-serif text-[1.08em] font-medium italic text-leaf">
              {order.items[0]?.restaurant ?? "foodie"} is packing!
            </span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-ink-soft sm:text-lg">
            Your {orderBoxLabel(order.boxCount)} {order.boxCount === 1 ? "is" : "are"}{" "}
            locked in and {order.boxCount === 1 ? "was" : "were"} saved from the
            bin. Keep this pickup code handy — show it at the kitchen counter.
          </p>
        </div>

        {/* Pickup code banner */}
        <div className="mx-auto mt-8 max-w-xl">
          <div className="relative overflow-hidden rounded-[1.75rem] border-2 border-dashed border-ink bg-paper px-6 py-7 text-center shadow-pop">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-3.5 top-1/2 h-7 w-7 -translate-y-1/2 rounded-full border-2 border-ink bg-cream"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-3.5 top-1/2 h-7 w-7 -translate-y-1/2 rounded-full border-2 border-ink bg-cream"
            />
            <p className="text-[0.68rem] font-extrabold uppercase tracking-[0.18em] text-ink-soft">
              Your pickup code
            </p>
            <p className="mt-2 font-display text-5xl font-extrabold tracking-[0.1em] sm:text-6xl">
              {order.code}
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border-2 px-3 py-1 text-[0.65rem] font-extrabold uppercase tracking-[0.1em] ${meta.pill}`}
              >
                {meta.label}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-cream px-3 py-1 text-[0.68rem] font-extrabold">
                <Clock className="h-3.5 w-3.5 text-leaf" />
                {order.items.length === 1
                  ? `Pickup ${order.items[0].pickup}`
                  : "See each kitchen’s window below"}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-cream px-3 py-1 text-[0.68rem] font-extrabold">
                <Receipt className="h-3.5 w-3.5 text-leaf" />
                Rs. {formatRs(order.subtotal)}
              </span>
            </div>
            <p className="mt-4 text-xs font-semibold leading-relaxed text-ink-soft">
              {order.payment === "Pay at pickup"
                ? `Pay Rs. ${formatRs(order.subtotal)} at the counter when you collect. Nothing has been charged yet.`
                : `${orderPaymentSummary(order)}. Your pickup code is all you need at the counter.`}
            </p>
          </div>
        </div>

        <div className="mx-auto mt-10 grid max-w-6xl items-start gap-7 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-6">
            {/* Items */}
            <section className="rounded-[1.75rem] border-2 border-ink bg-paper p-5 shadow-pop-sm sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-xl font-extrabold tracking-tight">
                  What&apos;s cooking
                </h2>
                <span className="rounded-full border-2 border-ink bg-leaf-tint px-3 py-1 text-[0.65rem] font-extrabold uppercase tracking-[0.1em] text-leaf-deep">
                  {orderBoxLabel(order.boxCount)} rescued
                </span>
              </div>
              <ul className="mt-4 space-y-3.5">
                {order.items.map((item) => (
                  <li
                    key={item.dealId}
                    className="flex flex-col gap-3.5 rounded-2xl border-2 border-ink/10 bg-cream p-3.5 sm:flex-row sm:items-center"
                  >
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
                      <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-ink-soft">
                        <span className="inline-flex items-center gap-1.5">
                          <Store className="h-3.5 w-3.5 text-leaf" />
                          <span className="font-bold text-ink">{item.restaurant}</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5" />
                          {item.area}, Karachi
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5" />
                          Pickup {item.pickup}
                        </span>
                      </p>
                    </div>
                    <div className="shrink-0 text-left sm:text-right">
                      <p className="font-display text-sm font-extrabold">
                        Rs. {formatRs(item.unitPrice * item.qty)}
                      </p>
                      <p className="text-[0.68rem] font-semibold text-ink-soft line-through">
                        Rs. {formatRs(item.originalUnitPrice * item.qty)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="mt-4 space-y-1.5 border-t-2 border-dashed border-ink/15 pt-4 text-sm font-semibold">
                <div className="flex justify-between">
                  <span className="text-ink-soft">Original menu value</span>
                  <span className="text-ink-soft line-through">
                    Rs. {formatRs(order.originalTotal)}
                  </span>
                </div>
                <div className="flex justify-between text-leaf">
                  <span>You saved</span>
                  <span>− Rs. {formatRs(order.savings)}</span>
                </div>
                <div className="flex items-baseline justify-between pt-1">
                  <span className="font-display text-base font-extrabold">
                    {order.payment === "Pay at pickup"
                      ? "Pay at pickup"
                      : "Total (demo payment)"}
                  </span>
                  <span className="font-display text-2xl font-extrabold">
                    Rs. {formatRs(order.subtotal)}
                  </span>
                </div>
              </div>
            </section>

            {/* Contact + payment */}
            <section className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border-2 border-ink/10 bg-paper p-4">
                <p className="flex items-center gap-1.5 text-[0.65rem] font-extrabold uppercase tracking-[0.12em] text-ink-soft">
                  <Phone className="h-3.5 w-3.5 text-leaf" />
                  Pickup contact
                </p>
                <p className="mt-1.5 font-display text-sm font-extrabold">
                  {order.customerPhone ?? "No phone on file"}
                </p>
                <p className="text-xs font-semibold text-ink-soft">
                  The kitchen may call or text if your box is ready early.
                </p>
              </div>
              <div className="rounded-2xl border-2 border-ink/10 bg-paper p-4">
                <p className="flex items-center gap-1.5 text-[0.65rem] font-extrabold uppercase tracking-[0.12em] text-ink-soft">
                  <Wallet className="h-3.5 w-3.5 text-leaf" />
                  Payment
                </p>
                <p className="mt-1.5 font-display text-sm font-extrabold">
                  {order.payment}
                </p>
                <p className="text-xs font-semibold text-ink-soft">
                  {orderPaymentSummary(order)}
                </p>
              </div>
              {order.customerNote && (
                <div className="rounded-2xl border-2 border-ink/10 bg-paper p-4 sm:col-span-2">
                  <p className="text-[0.65rem] font-extrabold uppercase tracking-[0.12em] text-ink-soft">
                    Note sent to the kitchen
                  </p>
                  <p className="mt-1.5 text-sm font-semibold text-ink">
                    “{order.customerNote}”
                  </p>
                </div>
              )}
            </section>
          </div>

          {/* Next steps */}
          <aside className="space-y-5 lg:sticky lg:top-24">
            <section className="rounded-[1.75rem] border-2 border-ink bg-paper p-5 shadow-pop sm:p-6">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-xl font-extrabold tracking-tight">
                  What happens next
                </h2>
                <span className="grid h-10 w-10 place-items-center rounded-xl border-2 border-ink bg-saffron">
                  <Bell className="h-4.5 w-4.5" />
                </span>
              </div>
              <ol className="mt-4 space-y-4">
                {nextSteps.map((step, index) => {
                  const Icon = step.icon;
                  return (
                    <li key={step.title} className="flex gap-3">
                      <span className="relative flex flex-col items-center">
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border-2 border-ink bg-cream">
                          <Icon className="h-4 w-4 text-leaf" />
                        </span>
                        {index < nextSteps.length - 1 && (
                          <span
                            aria-hidden="true"
                            className="mt-1 h-full w-0.5 flex-1 rounded-full bg-ink/10"
                          />
                        )}
                      </span>
                      <div className="pb-1">
                        <p className="font-display text-sm font-extrabold">
                          {index + 1}. {step.title}
                        </p>
                        <p className="mt-0.5 text-xs font-semibold leading-relaxed text-ink-soft">
                          {step.body}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>

              <div className="mt-5 space-y-2.5">
                <Link
                  href={`/orders/${order.id}`}
                  className="group inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border-2 border-ink bg-saffron px-5 font-display text-sm font-bold text-ink shadow-pop-sm transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none"
                >
                  Track my pickup
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
                {order.status === "collected" &&
                  (order.rating === undefined ? (
                    <Link
                      href={`/orders/${order.id}/rate`}
                      className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border-2 border-ink bg-leaf px-5 font-display text-sm font-bold text-cream transition-colors hover:bg-leaf-deep"
                    >
                      <Star className="h-4 w-4 fill-saffron text-saffron" />
                      Rate your rescue
                    </Link>
                  ) : (
                    <p className="flex items-center justify-center gap-1.5 rounded-full border-2 border-ink/10 bg-leaf-tint px-4 py-2.5 text-xs font-extrabold text-leaf-deep">
                      <CheckCircle className="h-4 w-4" />
                      Thanks for rating — {order.rating}/5 stars
                    </p>
                  ))}
                <Link
                  href="/orders"
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border-2 border-ink bg-paper px-5 font-display text-sm font-bold text-ink transition-colors hover:bg-cream-deep"
                >
                  View all my rescues
                </Link>
              </div>
            </section>

            <section className="rounded-[1.5rem] border-2 border-ink/10 bg-leaf-tint p-5">
              <p className="flex items-center gap-2 font-display text-sm font-extrabold text-leaf-deep">
                <ShieldCheck className="h-4 w-4" />
                Changed your mind?
              </p>
              <p className="mt-1.5 text-xs font-semibold leading-relaxed text-leaf-deep">
                {active
                  ? "You can cancel from the tracking screen before you collect. Your boxes go straight back to today’s deals and you won’t be charged."
                  : "Questions about this order? Reply to your confirmation or talk to the team at the counter."}
              </p>
            </section>

            <Link
              href="/account"
              className="flex items-center justify-between gap-3 rounded-[1.5rem] border-2 border-ink bg-ink p-5 text-cream shadow-pop-sm transition-colors hover:bg-leaf-deep"
            >
              <span>
                <span className="block text-[0.65rem] font-extrabold uppercase tracking-[0.14em] text-saffron">
                  Foodie dashboard
                </span>
                <span className="mt-0.5 block font-display text-base font-extrabold">
                  Track savings & rescues
                </span>
              </span>
              <ArrowRight className="h-5 w-5 shrink-0 text-saffron" />
            </Link>
          </aside>
        </div>
      </div>
    </div>
  );
}
