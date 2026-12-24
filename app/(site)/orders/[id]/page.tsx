import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { OrderDetailClient } from "@/components/customer/order-detail-client";
import { SitePageLoading } from "@/components/site-page-loading";
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  Receipt,
} from "@/components/icons";
import {
  orderBoxLabel,
  orderStatusMeta,
} from "@/lib/order-display";
import { formatRs } from "@/lib/data";
import { getCurrentCustomerId } from "@/lib/server/customers";
import { getOrderById } from "@/lib/server/orders";

type OrderPageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({
  params,
}: OrderPageProps): Promise<Metadata> {
  const { id } = await params;
  const customerId = await getCurrentCustomerId();
  const order = await getOrderById(customerId, id);
  if (!order) return { title: "Order not found — Bachat Bites" };
  return {
    title: `Order ${order.code} — Bachat Bites`,
    description: `Track pickup ${order.code}: ${orderBoxLabel(order.boxCount)} · Rs. ${formatRs(order.subtotal)} · ${orderStatusMeta[order.status].label}.`,
  };
}

export default function OrderDetailPage(props: OrderPageProps) {
  return (
    <Suspense fallback={<SitePageLoading label="Loading order…" />}>
      <OrderDetailContent {...props} />
    </Suspense>
  );
}

async function OrderDetailContent({ params }: OrderPageProps) {
  const { id } = await params;
  const customerId = await getCurrentCustomerId();
  const order = await getOrderById(customerId, id);
  if (!order) notFound();

  const meta = orderStatusMeta[order.status];
  const singleItem = order.items.length === 1 ? order.items[0] : null;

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
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold uppercase tracking-[0.12em] text-ink-soft">
              <Link
                href="/orders"
                className="inline-flex items-center gap-1.5 text-leaf transition-colors hover:text-ink"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                My orders
              </Link>
              <span aria-hidden="true" className="text-ink/20">
                /
              </span>
              <span>{order.code}</span>
            </div>
            <p className="eyebrow mt-5 text-leaf">
              <span className="h-2 w-2 rounded-full bg-chili" />
              Order tracking
            </p>
            <h1 className="mt-3 font-display text-4xl font-extrabold leading-[1.03] tracking-tight sm:text-5xl">
              Your rescue,{" "}
              <span className="font-serif text-[1.08em] font-medium italic text-leaf">
                step by step.
              </span>
            </h1>
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-semibold text-ink-soft">
              <span className="inline-flex items-center gap-1.5">
                <Receipt className="h-4 w-4 text-leaf" />
                Code <strong className="font-display text-ink">{order.code}</strong>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-leaf" />
                Placed {order.placedAt}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-leaf" />
                {orderBoxLabel(order.boxCount)}
              </span>
              {singleItem && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-leaf" />
                  {singleItem.restaurant}, {singleItem.area}
                </span>
              )}
            </div>
            <p className="mt-3 text-sm font-semibold text-ink-soft">
              Status:{" "}
              <span className="font-extrabold text-ink">{meta.label}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/orders"
              className="inline-flex h-12 items-center gap-2 rounded-full border-2 border-ink bg-paper px-5 font-display text-sm font-bold text-ink transition-colors hover:bg-cream-deep"
            >
              <ArrowLeft className="h-4 w-4" />
              All orders
            </Link>
            <Link
              href="/account"
              className="inline-flex h-12 items-center gap-2 rounded-full border-2 border-ink bg-saffron px-5 font-display text-sm font-bold text-ink shadow-pop-sm transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none"
            >
              My dashboard
            </Link>
          </div>
        </div>

        <div className="mt-10">
          <OrderDetailClient order={order} />
        </div>
      </div>
    </div>
  );
}
