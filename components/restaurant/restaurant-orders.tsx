"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Check,
  CheckCircle,
  Clock,
  MapPin,
  Package,
  Phone,
  Receipt,
  RefreshCw,
  Utensils,
} from "@/components/icons";
import {
  Avatar,
  EmptyState,
  FilterTabs,
  Modal,
  PageIntro,
  Pill,
  SearchField,
  StatCard,
  Toast,
  cn,
  type PillTone,
} from "@/components/dashboard-ui";
import { formatRs } from "@/lib/data";
import { apiRequest } from "@/lib/api-client";
import type {
  PartnerListing,
  PartnerOrder,
  PartnerOrderStatus,
} from "@/lib/restaurant-data";

const statusMeta: Record<
  PartnerOrderStatus,
  { label: string; tone: PillTone; description: string }
> = {
  new: {
    label: "New order",
    tone: "saffron",
    description: "Reserved by a foodie — confirm and start packing.",
  },
  preparing: {
    label: "Being packed",
    tone: "chili-soft",
    description: "Packing now — mark ready when it’s at the counter.",
  },
  ready: {
    label: "Ready for pickup",
    tone: "leaf",
    description: "Waiting for the foodie to collect before the window closes.",
  },
  collected: {
    label: "Collected",
    tone: "neutral",
    description: "Handed over. This one’s rescued.",
  },
  cancelled: {
    label: "Cancelled",
    tone: "neutral",
    description: "Cancelled before pickup — no payout for this order.",
  },
};

const nextAction: Partial<
  Record<
    PartnerOrderStatus,
    { next: PartnerOrderStatus; label: string; toast: string }
  >
> = {
  new: {
    next: "preparing",
    label: "Start packing",
    toast: "is now being packed.",
  },
  preparing: {
    next: "ready",
    label: "Mark ready",
    toast: "is ready for pickup.",
  },
  ready: {
    next: "collected",
    label: "Mark collected",
    toast: "marked as collected. Nice one!",
  },
};

type FilterId = "all" | PartnerOrderStatus;
type OrdersToast = { message: string; tone: "good" | "warn" };

export function RestaurantOrders({
  initialOrders,
  listings,
}: {
  initialOrders: PartnerOrder[];
  listings: PartnerListing[];
}) {
  const router = useRouter();
  const [orders, setOrders] = useState<PartnerOrder[]>(initialOrders);
  const [filter, setFilter] = useState<FilterId>("all");
  const [query, setQuery] = useState("");
  const [cancelId, setCancelId] = useState<string | null>(null);
  const [toast, setToast] = useState<OrdersToast | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const listingById = useMemo(
    () => new Map(listings.map((listing) => [listing.id, listing])),
    [listings],
  );

  const totalOf = (order: PartnerOrder) => {
    const listing = listingById.get(order.listingId);
    return order.amount ?? (listing ? listing.price * order.qty : 0);
  };

  const counts = useMemo(
    () => ({
      all: orders.length,
      new: orders.filter((order) => order.status === "new").length,
      preparing: orders.filter((order) => order.status === "preparing").length,
      ready: orders.filter((order) => order.status === "ready").length,
      collected: orders.filter((order) => order.status === "collected").length,
      cancelled: orders.filter((order) => order.status === "cancelled").length,
    }),
    [orders],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((order) => {
      const listing = listingById.get(order.listingId);
      const matchesStatus = filter === "all" || order.status === filter;
      const matchesQuery =
        q === "" ||
        order.code.toLowerCase().includes(q) ||
        order.customer.toLowerCase().includes(q) ||
        order.customerPhone.toLowerCase().includes(q) ||
        (listing?.title.toLowerCase().includes(q) ?? false);
      return matchesStatus && matchesQuery;
    });
  }, [orders, filter, query, listingById]);

  const activeOrders = orders.filter(
    (order) =>
      order.status === "new" ||
      order.status === "preparing" ||
      order.status === "ready",
  );
  const activeValue = activeOrders.reduce(
    (sum, order) => sum + totalOf(order),
    0,
  );
  const collectedValue = orders
    .filter((order) => order.status === "collected")
    .reduce((sum, order) => sum + totalOf(order), 0);

  const advance = async (order: PartnerOrder) => {
    const action = nextAction[order.status];
    if (!action || busy) return;
    setBusy(order.id);
    try {
      const data = await apiRequest<{ ok: true; orders: PartnerOrder[] }>(
        `/api/partner/orders/${order.id}`,
        { method: "PATCH", body: { status: action.next } },
      );
      setOrders(data.orders);
      setToast({
        message: `${order.code} ${action.toast}`,
        tone: "good",
      });
      router.refresh();
    } catch (error) {
      setToast({
        message:
          error instanceof Error
            ? error.message
            : "Could not update that order. Please try again.",
        tone: "warn",
      });
    } finally {
      setBusy(null);
    }
  };

  const confirmCancel = async () => {
    if (!cancelId || busy) return;
    const target = orders.find((order) => order.id === cancelId);
    setBusy(cancelId);
    try {
      const data = await apiRequest<{ ok: true; orders: PartnerOrder[] }>(
        `/api/partner/orders/${cancelId}`,
        { method: "PATCH", body: { status: "cancelled" } },
      );
      setOrders(data.orders);
      setToast({
        message: `${target?.code ?? "Order"} cancelled — the foodie can see it was cancelled and the box is back on sale.`,
        tone: "good",
      });
      setCancelId(null);
      router.refresh();
    } catch (error) {
      setToast({
        message:
          error instanceof Error
            ? error.message
            : "Could not cancel that order. Please try again.",
        tone: "warn",
      });
    } finally {
      setBusy(null);
    }
  };

  const cancelTarget = orders.find((order) => order.id === cancelId) ?? null;
  const cancelListing = cancelTarget
    ? listingById.get(cancelTarget.listingId)
    : null;

  const tabs = [
    { id: "all", label: "All", count: counts.all },
    { id: "new", label: "New", count: counts.new, tone: "chili" as const },
    {
      id: "preparing",
      label: "Packing",
      count: counts.preparing,
      tone: "saffron" as const,
    },
    { id: "ready", label: "Ready", count: counts.ready, tone: "leaf" as const },
    { id: "collected", label: "Collected", count: counts.collected },
    { id: "cancelled", label: "Cancelled", count: counts.cancelled },
  ];

  return (
    <div className="space-y-6">
      <PageIntro
        eyebrow="Orders"
        eyebrowIcon={Receipt}
        title={
          <>
            Incoming orders,{" "}
            <span className="font-serif text-[1.08em] font-medium italic text-leaf">
              without the chaos.
            </span>
          </>
        }
        description="Every box reserved tonight in one queue. Confirm new orders, mark boxes ready and hand them over with the pickup code."
        actions={
          <>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex h-11 items-center gap-2 rounded-full border-2 border-ink bg-paper px-4 font-display text-sm font-extrabold text-ink transition-colors hover:bg-saffron"
            >
              <Receipt className="h-4 w-4" />
              Print pickup sheet
            </button>
            <Link
              href="/restaurant/listings"
              className="inline-flex h-11 items-center gap-2 rounded-full border-2 border-ink bg-ink px-4 font-display text-sm font-extrabold text-cream transition-colors hover:bg-leaf"
            >
              <Package className="h-4 w-4" />
              Manage listings
            </Link>
          </>
        }
      />

      <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="New orders"
          value={counts.new}
          note="waiting to be confirmed"
          icon={RefreshCw}
          tint="saffron"
        />
        <StatCard
          label="Being packed"
          value={counts.preparing}
          note="in the kitchen right now"
          icon={Utensils}
          tint="paper"
        />
        <StatCard
          label="Ready for pickup"
          value={counts.ready}
          note="at the counter"
          icon={CheckCircle}
          tint="leaf"
        />
        <StatCard
          label="Collected tonight"
          value={`Rs ${formatRs(collectedValue)}`}
          trend={`${activeOrders.length} active · Rs ${formatRs(activeValue)} pending`}
          note="paid at pickup or online"
          icon={Receipt}
          tint="ink"
        />
      </dl>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <FilterTabs
          tabs={tabs}
          value={filter}
          onChange={(id) => setFilter(id as FilterId)}
          ariaLabel="Filter orders by status"
        />
        <SearchField
          value={query}
          onChange={setQuery}
          placeholder="Search code, customer, box…"
          ariaLabel="Search orders"
          className="w-full lg:w-72"
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title="No orders in this view"
          body="Nothing matches this filter right now. New reservations from foodies will appear here automatically."
          action={
            <button
              type="button"
              onClick={() => {
                setFilter("all");
                setQuery("");
              }}
              className="inline-flex h-10 items-center rounded-full border-2 border-ink bg-paper px-4 font-display text-xs font-extrabold transition-colors hover:bg-saffron"
            >
              Show all orders
            </button>
          }
        />
      ) : (
        <ul className="space-y-4">
          {filtered.map((order) => {
            const listing = listingById.get(order.listingId);
            const meta = statusMeta[order.status];
            const action = nextAction[order.status];
            const total = totalOf(order);
            const canCancel =
              order.status === "new" || order.status === "preparing";
            return (
              <li
                key={order.id}
                className={cn(
                  "animate-rise overflow-hidden rounded-[1.75rem] border-2 border-ink bg-paper shadow-pop-sm",
                  order.status === "new" && "shadow-pop",
                )}
              >
                <div className="flex flex-col gap-5 p-5 lg:flex-row lg:items-stretch sm:p-6">
                  {/* Main info */}
                  <div className="flex min-w-0 flex-1 gap-4">
                    {listing && (
                      <Link
                        href="/restaurant/listings"
                        aria-label={`View ${listing.title} in listings`}
                        className="relative hidden h-24 w-24 shrink-0 overflow-hidden rounded-2xl border-2 border-ink bg-cream-deep sm:block"
                      >
                        <Image
                          src={listing.image}
                          alt={listing.imageAlt}
                          fill
                          sizes="96px"
                          className="object-cover"
                        />
                      </Link>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Pill tone={meta.tone}>
                          {order.status === "ready" && (
                            <span className="h-1.5 w-1.5 rounded-full bg-cream motion-safe:animate-pulse" />
                          )}
                          {meta.label}
                        </Pill>
                        <span className="font-display text-sm font-extrabold tracking-[0.06em]">
                          {order.code}
                        </span>
                        <span className="text-[0.68rem] font-bold text-ink-soft">
                          {order.placedAt}
                        </span>
                      </div>
                      <h2 className="mt-2 font-display text-xl font-extrabold leading-snug tracking-tight">
                        {order.qty} × {listing?.title ?? "Surplus box"}
                      </h2>
                      <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-ink-soft">
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5 text-leaf" />
                          Pickup {order.pickup}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5" />
                          Pickup counter
                        </span>
                      </p>

                      <div className="mt-3 flex flex-wrap items-center gap-2.5">
                        <Avatar
                          initials={order.customerInitials}
                          tint={order.customerTint}
                          size="h-8 w-8 text-[0.65rem]"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-extrabold">
                            {order.customer}
                          </p>
                          <a
                            href={`tel:${order.customerPhone.replace(/\s/g, "")}`}
                            className="inline-flex items-center gap-1 text-[0.68rem] font-semibold text-ink-soft transition-colors hover:text-leaf"
                          >
                            <Phone className="h-3 w-3" />
                            {order.customerPhone}
                          </a>
                        </div>
                      </div>

                      {order.note && (
                        <p className="mt-3 rounded-2xl border-2 border-ink/10 bg-saffron-soft px-3.5 py-2.5 text-xs font-semibold leading-relaxed text-ink">
                          <span className="font-extrabold">Note from foodie: </span>
                          {order.note}
                        </p>
                      )}
                      <p className="mt-2 text-[0.68rem] font-semibold text-ink-soft">
                        {meta.description}
                      </p>
                    </div>
                  </div>

                  {/* Payment + actions */}
                  <div className="flex w-full shrink-0 flex-col justify-between gap-4 rounded-2xl border-2 border-dashed border-ink bg-cream p-4 lg:w-64">
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-[0.62rem] font-extrabold uppercase tracking-[0.14em] text-ink-soft">
                          Order total
                        </span>
                        <Pill
                          tone={
                            order.payment === "Paid online" ? "leaf-soft" : "neutral"
                          }
                        >
                          {order.payment}
                        </Pill>
                      </div>
                      <p className="mt-1.5 font-display text-3xl font-extrabold leading-none tracking-tight">
                        Rs {formatRs(total)}
                      </p>
                      <p className="mt-1.5 text-[0.68rem] font-semibold text-ink-soft">
                        {order.payment === "Paid online"
                          ? order.paymentDetail ?? "Paid online — collect only."
                          : "Collect cash at the counter."}
                      </p>
                      <div className="my-3 border-t-2 border-dashed border-ink/15" />
                      <div className="text-center">
                        <p className="text-[0.6rem] font-extrabold uppercase tracking-[0.16em] text-ink-soft">
                          Pickup code
                        </p>
                        <p className="mt-0.5 font-display text-2xl font-extrabold leading-none tracking-[0.08em]">
                          {order.code}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      {action && (
                        <button
                          type="button"
                          onClick={() => void advance(order)}
                          disabled={busy === order.id}
                          className={cn(
                            "inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border-2 border-ink px-4 font-display text-sm font-extrabold transition-colors disabled:opacity-50",
                            action.next === "ready"
                              ? "bg-saffron text-ink hover:bg-paper"
                              : action.next === "collected"
                                ? "bg-leaf text-cream hover:bg-ink"
                                : "bg-ink text-cream hover:bg-leaf",
                          )}
                        >
                          <Check className="h-4 w-4" strokeWidth={2.8} />
                          {action.label}
                        </button>
                      )}
                      {order.status === "collected" && (
                        <p className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-full border-2 border-ink bg-leaf-tint px-3 text-xs font-extrabold text-leaf-deep">
                          <CheckCircle className="h-4 w-4" />
                          Handed over & rescued
                        </p>
                      )}
                      {order.status === "cancelled" && (
                        <p className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-full border-2 border-ink/20 bg-paper px-3 text-xs font-extrabold text-ink-soft">
                          <AlertTriangle className="h-4 w-4" />
                          Cancelled
                        </p>
                      )}
                      {canCancel && (
                        <button
                          type="button"
                          onClick={() => setCancelId(order.id)}
                          disabled={busy === order.id}
                          className="inline-flex h-9 w-full items-center justify-center rounded-full border-2 border-ink/20 bg-paper px-4 font-display text-xs font-extrabold text-ink-soft transition-colors hover:border-ink hover:bg-chili-soft hover:text-ink disabled:opacity-50"
                        >
                          Cancel order
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <Modal
        open={cancelId !== null}
        onClose={() => setCancelId(null)}
        eyebrow="Cancel order"
        title="Cancel this reservation?"
        description="The foodie is notified immediately and the box goes back on sale if stock allows."
        size="sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => setCancelId(null)}
              className="inline-flex h-11 items-center rounded-full border-2 border-ink bg-paper px-5 font-display text-sm font-extrabold text-ink transition-colors hover:bg-cream-deep"
            >
              Keep order
            </button>
            <button
              type="button"
              onClick={() => void confirmCancel()}
              disabled={busy !== null}
              className="inline-flex h-11 items-center gap-2 rounded-full border-2 border-ink bg-chili px-5 font-display text-sm font-extrabold text-cream transition-colors hover:bg-ink disabled:opacity-50"
            >
              <AlertTriangle className="h-4 w-4" />
              Cancel order
            </button>
          </>
        }
      >
        {cancelTarget && (
          <div className="space-y-3 text-sm leading-relaxed text-ink-soft">
            <p>
              You’re about to cancel{" "}
              <span className="font-extrabold text-ink">
                {cancelTarget.code}
              </span>{" "}
              for{" "}
              <span className="font-extrabold text-ink">
                {cancelTarget.customer}
              </span>{" "}
              — {cancelTarget.qty} ×{" "}
              {cancelListing?.title ?? "Surplus box"} (Rs.{" "}
              {formatRs(
                cancelTarget.amount ??
                  (cancelListing
                    ? cancelListing.price * cancelTarget.qty
                    : 0),
              )}
              ).
            </p>
            <div className="rounded-2xl border-2 border-ink/10 bg-saffron-soft px-3.5 py-3 text-xs font-semibold leading-relaxed text-ink">
              If the order was paid online, a refund is queued automatically on
              the admin ledger and the stock goes back on sale. Frequent
              cancellations affect your partner rating.
            </div>
          </div>
        )}
      </Modal>

      {toast && (
        <Toast
          message={toast.message}
          tone={toast.tone}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}
