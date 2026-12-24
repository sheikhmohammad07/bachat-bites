import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { OrderRateClient } from "@/components/customer/order-rate-client";
import { SitePageLoading } from "@/components/site-page-loading";
import { ArrowLeft, Star } from "@/components/icons";
import { getCurrentCustomerId } from "@/lib/server/customers";
import { getOrderById } from "@/lib/server/orders";

type RatePageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({
  params,
}: RatePageProps): Promise<Metadata> {
  const { id } = await params;
  const customerId = await getCurrentCustomerId();
  const order = await getOrderById(customerId, id);
  return {
    title: order
      ? `Rate order ${order.code} — Bachat Bites`
      : "Rate your rescue — Bachat Bites",
    description:
      "Rate your collected rescue, leave a note for the kitchen and see how much food and money you saved.",
  };
}

export default function RateOrderPage(props: RatePageProps) {
  return (
    <Suspense fallback={<SitePageLoading label="Loading your order…" />}>
      <RateOrderContent {...props} />
    </Suspense>
  );
}

async function RateOrderContent({ params }: RatePageProps) {
  const { id } = await params;
  const customerId = await getCurrentCustomerId();
  const order = await getOrderById(customerId, id);
  if (!order) notFound();
  if (order.status !== "collected") {
    redirect(`/orders/${order.id}`);
  }

  return (
    <div className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="dot-grid pointer-events-none absolute inset-x-0 top-0 h-80 opacity-35"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-12 h-72 w-72 rounded-full bg-saffron/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-0 h-72 w-72 rounded-full bg-leaf/15 blur-3xl"
      />

      <div className="wrap relative pb-20 pt-8 sm:pt-10">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <Link
              href={`/orders/${order.id}`}
              className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.12em] text-leaf transition-colors hover:text-ink"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to order {order.code}
            </Link>
            <p className="eyebrow mt-5 text-leaf">
              <Star className="h-4 w-4 fill-ink" />
              Rate & complete
            </p>
            <h1 className="mt-3 font-display text-4xl font-extrabold leading-[1.03] tracking-tight sm:text-5xl">
              How was your{" "}
              <span className="font-serif text-[1.08em] font-medium italic text-leaf">
                rescue?
              </span>
            </h1>
            <p className="mt-4 text-base leading-relaxed text-ink-soft sm:text-lg">
              You collected {order.items[0]?.title ?? "your box"} from{" "}
              {order.items[0]?.restaurant ?? "the kitchen"}. Give them a star
              rating and a quick note — it takes about 20 seconds.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-leaf-tint px-4 py-2 text-xs font-extrabold text-leaf-deep">
              <Star className="h-4 w-4 fill-ink" />
              {order.rating !== undefined
                ? `Rated ${order.rating}/5`
                : "Not rated yet"}
            </span>
            <Link
              href="/orders"
              className="inline-flex h-12 items-center gap-2 rounded-full border-2 border-ink bg-paper px-5 font-display text-sm font-bold text-ink transition-colors hover:bg-cream-deep"
            >
              All orders
            </Link>
          </div>
        </div>

        <div className="mt-10">
          <OrderRateClient order={order} />
        </div>
      </div>
    </div>
  );
}
