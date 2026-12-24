"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle,
  Clock,
  MapPin,
  Receipt,
  TrendingUp,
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
  type PillTone,
} from "@/components/dashboard-ui";
import { formatRs } from "@/lib/data";
import { adminOrderAction } from "@/app/actions/admin";
import type {
  AdminOrder,
  AdminOrderStatus,
} from "@/lib/admin-data";
import type { AdminOrderAction } from "@/lib/server/admin";

const statusMeta: Record<
  AdminOrderStatus,
  { label: string; tone: PillTone }
> = {
  new: { label: "New", tone: "saffron" },
  preparing: { label: "Packing", tone: "chili-soft" },
  ready: { label: "Ready", tone: "leaf" },
  collected: { label: "Collected", tone: "neutral" },
  cancelled: { label: "Cancelled", tone: "neutral" },
  flagged: { label: "Flagged", tone: "chili" },
};

type FilterId = "all" | AdminOrderStatus;

const timelineSteps = ["Reserved", "Packing", "Ready", "Collected"] as const;

const timelineIndex: Partial<Record<AdminOrderStatus, number>> = {
  new: 0,
  preparing: 1,
  ready: 2,
  collected: 3,
};

export function AdminOrders({
  initialOrders,
}: {
  initialOrders: AdminOrder[];
}) {
  const router = useRouter();
  const [orders, setOrders] = useState<AdminOrder[]>(initialOrders);
  const [filter, setFilter] = useState<FilterId>("all");
  const [area, setArea] = useState("all");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const areas = useMemo(
    () => Array.from(new Set(orders.map((order) => order.area))).sort(),
    [orders],
  );

  const counts = useMemo(
    () => ({
      all: orders.length,
      new: orders.filter((order) => order.status === "new").length,
      preparing: orders.filter((order) => order.status === "preparing").length,
      ready: orders.filter((order) => order.status === "ready").length,
      collected: orders.filter((order) => order.status === "collected").length,
      cancelled: orders.filter((order) => order.status === "cancelled").length,
      flagged: orders.filter((order) => order.status === "flagged").length,
    }),
    [orders],
  );

  const activeOrders = counts.new + counts.preparing + counts.ready;
  const boardOrders = useMemo(
    () => orders.filter((order) => order.status !== "cancelled"),
    [orders],
  );
  const boardGmv = boardOrders.reduce((sum, order) => sum + order.amount, 0);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((order) => {
      const matchesStatus = filter === "all" || order.status === filter;
      const matchesArea = area === "all" || order.area === area;
      const matchesQuery =
        q === "" ||
        order.code.toLowerCase().includes(q) ||
        order.customer.toLowerCase().includes(q) ||
        order.kitchen.toLowerCase().includes(q) ||
        order.item.toLowerCase().includes(q) ||
        order.area.toLowerCase().includes(q);
      return matchesStatus && matchesArea && matchesQuery;
    });
  }, [orders, filter, area, query]);

  const selected = orders.find((order) => order.id === selectedId) ?? null;

  const runOrderAction = async (
    order: AdminOrder,
    action: AdminOrderAction,
    message: string,
  ) => {
    if (busy) return;
    setBusy(true);
    try {
      const result = await adminOrderAction(order.id, action);
      if (!result.ok) {
        setToast(result.error);
        return;
      }
      setOrders(result.data);
      setSelectedId(null);
      router.refresh();
      setToast(message);
    } finally {
      setBusy(false);
    }
  };

  const tabs = [
    { id: "all", label: "All", count: counts.all },
    { id: "new", label: "New", count: counts.new, tone: "saffron" as const },
    {
      id: "preparing",
      label: "Packing",
      count: counts.preparing,
      tone: "saffron" as const,
    },
    { id: "ready", label: "Ready", count: counts.ready, tone: "leaf" as const },
    { id: "collected", label: "Collected", count: counts.collected },
    {
      id: "flagged",
      label: "Flagged",
      count: counts.flagged,
      tone: "chili" as const,
    },
    { id: "cancelled", label: "Cancelled", count: counts.cancelled },
  ];

  const timelinePosition = selected ? timelineIndex[selected.status] : undefined;

  return (
    <div className="space-y-6">
      <PageIntro
        eyebrow="Live orders"
        eyebrowIcon={Receipt}
        title={
          <>
            Every box in Karachi,{" "}
            <span className="font-serif text-[1.08em] font-medium italic text-leaf">
              on one board.
            </span>
          </>
        }
        description="Watch reservations move from kitchen to pickup across all neighbourhoods. Step in on flagged orders, issue refunds and keep the city’s dinner moving."
        actions={
          <>
            <button
              type="button"
              onClick={() => {
                router.refresh();
                setToast("Live order feed refreshed — all caught up.");
              }}
              className="inline-flex h-11 items-center gap-2 rounded-full border-2 border-ink bg-paper px-4 font-display text-sm font-extrabold text-ink transition-colors hover:bg-saffron"
            >
              <Clock className="h-4 w-4" />
              Refresh feed
            </button>
            <a
              href="mailto:ops@bachatbites.pk?subject=Live%20orders%20escalation"
              className="inline-flex h-11 items-center gap-2 rounded-full border-2 border-ink bg-ink px-4 font-display text-sm font-extrabold text-cream transition-colors hover:bg-leaf"
            >
              Escalate to ops
            </a>
          </>
        }
      />

      <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Orders loaded"
          value={orders.length}
          trend={`${counts.collected} collected`}
          note="latest first across Karachi"
          icon={Receipt}
          tint="saffron"
        />
        <StatCard
          label="Active right now"
          value={activeOrders}
          note={`${counts.new} new · ${counts.preparing} packing · ${counts.ready} ready`}
          icon={Clock}
          tint="paper"
        />
        <StatCard
          label="Flagged for review"
          value={counts.flagged}
          trend={counts.flagged > 0 ? "Needs action" : "All clear"}
          trendTone={counts.flagged > 0 ? "chili" : "leaf"}
          note="food safety or refund issues"
          icon={AlertTriangle}
          tint={counts.flagged > 0 ? "chili" : "leaf"}
        />
        <StatCard
          label="GMV on board"
          value={`Rs ${formatRs(boardGmv)}`}
          trend={`${boardOrders.length} open or collected`}
          note="after refunds"
          icon={TrendingUp}
          tint="ink"
        />
      </dl>

      <div className="space-y-3">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <FilterTabs
            tabs={tabs}
            value={filter}
            onChange={(id) => setFilter(id as FilterId)}
            ariaLabel="Filter orders by status"
          />
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <label className="relative block">
              <span className="sr-only">Filter by neighbourhood</span>
              <select
                value={area}
                onChange={(event) => setArea(event.target.value)}
                className="h-11 w-full rounded-full border-2 border-ink/15 bg-paper px-4 text-sm font-bold text-ink outline-none transition-colors focus:border-ink focus:ring-2 focus:ring-saffron/50 sm:w-48"
              >
                <option value="all">All neighbourhoods</option>
                {areas.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
            <SearchField
              value={query}
              onChange={setQuery}
              placeholder="Search code, kitchen, foodie…"
              ariaLabel="Search orders"
              className="w-full sm:w-64"
            />
          </div>
        </div>
        <p className="text-xs font-semibold text-ink-soft">
          Showing{" "}
          <span className="font-extrabold text-ink">{filtered.length}</span> of{" "}
          {orders.length} latest orders
          {area !== "all" && ` in ${area}`}.
        </p>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title="No orders match this view"
          body="Try clearing the filters or searching for a different pickup code, kitchen or foodie."
          action={
            <button
              type="button"
              onClick={() => {
                setFilter("all");
                setArea("all");
                setQuery("");
              }}
              className="inline-flex h-10 items-center rounded-full border-2 border-ink bg-paper px-4 font-display text-xs font-extrabold transition-colors hover:bg-saffron"
            >
              Clear all filters
            </button>
          }
        />
      ) : (
        <ul className="space-y-3">
          {filtered.map((order) => {
            const meta = statusMeta[order.status];
            return (
              <li
                key={order.id}
                className={`animate-rise rounded-[1.5rem] border-2 p-4 shadow-pop-sm transition-shadow hover:shadow-pop sm:p-5 ${
                  order.status === "flagged"
                    ? "border-ink bg-chili-soft"
                    : "border-ink bg-paper"
                }`}
              >
                <div className="grid gap-4 md:grid-cols-[1.05fr_1.35fr_0.65fr_auto] md:items-center">
                  {/* Code + customer */}
                  <div className="flex min-w-0 items-center gap-3">
                    <Avatar
                      initials={order.customerInitials}
                      tint="cream"
                      size="h-11 w-11 text-xs"
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-sm font-extrabold tracking-[0.04em]">
                          {order.code}
                        </span>
                        <Pill tone={meta.tone}>{meta.label}</Pill>
                      </div>
                      <p className="mt-0.5 truncate text-sm font-bold">
                        {order.customer}
                      </p>
                      <p className="text-[0.68rem] font-semibold text-ink-soft">
                        {order.payment}
                      </p>
                    </div>
                  </div>

                  {/* Item + kitchen */}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-extrabold">
                      {order.item}
                    </p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-semibold text-ink-soft">
                      <span className="inline-flex items-center gap-1 text-leaf-deep">
                        <MapPin className="h-3.5 w-3.5" />
                        {order.area}
                      </span>
                      <span aria-hidden="true" className="text-ink/25">
                        ·
                      </span>
                      <span>{order.kitchen}</span>
                    </p>
                    {order.flagReason && (
                      <p className="mt-1.5 inline-flex items-start gap-1.5 rounded-lg border-2 border-ink bg-paper px-2.5 py-1.5 text-[0.68rem] font-bold leading-snug text-ink">
                        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-chili" />
                        {order.flagReason}
                      </p>
                    )}
                  </div>

                  {/* Amount + time */}
                  <div>
                    <p className="font-display text-lg font-extrabold leading-none">
                      Rs {formatRs(order.amount)}
                    </p>
                    <p className="mt-1 text-[0.68rem] font-semibold text-ink-soft">
                      {order.placedAt} · Pickup {order.pickup}
                    </p>
                  </div>

                  {/* Action */}
                  <button
                    type="button"
                    onClick={() => setSelectedId(order.id)}
                    className={`inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full border-2 border-ink px-4 font-display text-xs font-extrabold transition-colors ${
                      order.status === "flagged"
                        ? "bg-ink text-cream hover:bg-leaf"
                        : "bg-paper text-ink hover:bg-saffron"
                    }`}
                  >
                    {order.status === "flagged" ? "Review flag" : "View order"}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <Modal
        open={selected !== null}
        onClose={() => setSelectedId(null)}
        eyebrow="Order detail"
        title={
          selected ? (
            <span className="flex flex-wrap items-center gap-3">
              {selected.code}
              <Pill tone={statusMeta[selected.status].tone}>
                {statusMeta[selected.status].label}
              </Pill>
            </span>
          ) : (
            ""
          )
        }
        description={
          selected
            ? `${selected.customer} · ${selected.kitchen} · ${selected.area}, Karachi`
            : undefined
        }
        size="lg"
        footer={
          selected ? (
            <>
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                className="inline-flex h-11 items-center rounded-full border-2 border-ink bg-paper px-5 font-display text-sm font-extrabold text-ink transition-colors hover:bg-cream-deep"
              >
                Close
              </button>
              {selected.status === "flagged" && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      runOrderAction(
                        selected,
                        "cancel",
                        `${selected.code} refunded in full and closed. Partner has been notified.`,
                      )
                    }
                    className="inline-flex h-11 items-center gap-2 rounded-full border-2 border-ink bg-paper px-5 font-display text-sm font-extrabold text-ink transition-colors hover:bg-chili hover:text-cream"
                  >
                    Refund &amp; close
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      runOrderAction(
                        selected,
                        "resolve_flag",
                        `${selected.code} flag resolved — order restored to ready for pickup.`,
                      )
                    }
                    className="inline-flex h-11 items-center gap-2 rounded-full border-2 border-ink bg-leaf px-5 font-display text-sm font-extrabold text-cream shadow-pop-sm transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none"
                  >
                    <Check className="h-4 w-4" strokeWidth={2.8} />
                    Resolve &amp; restore
                  </button>
                </>
              )}
              {(selected.status === "new" ||
                selected.status === "preparing" ||
                selected.status === "ready") && (
                <button
                  type="button"
                  onClick={() =>
                    runOrderAction(
                      selected,
                      "cancel",
                      `${selected.code} cancelled and refunded. Foodie and kitchen notified.`,
                    )
                  }
                  className="inline-flex h-11 items-center gap-2 rounded-full border-2 border-ink bg-chili px-5 font-display text-sm font-extrabold text-cream transition-colors hover:bg-ink"
                >
                  <AlertTriangle className="h-4 w-4" />
                  Cancel &amp; refund
                </button>
              )}
              {selected.status === "collected" && (
                <button
                  type="button"
                  disabled={selected.refunded || busy}
                  onClick={() =>
                    runOrderAction(
                      selected,
                      "refund",
                      `Goodwill refund of Rs ${formatRs(selected.amount)} issued for ${selected.code}.`,
                    )
                  }
                  className="inline-flex h-11 items-center gap-2 rounded-full border-2 border-ink bg-saffron px-5 font-display text-sm font-extrabold text-ink transition-colors hover:bg-paper disabled:cursor-default disabled:bg-leaf-tint disabled:text-leaf-deep disabled:hover:bg-leaf-tint"
                >
                  {selected.refunded ? (
                    <>
                      <Check className="h-4 w-4" strokeWidth={2.8} />
                      Goodwill refund issued
                    </>
                  ) : (
                    "Issue goodwill refund"
                  )}
                </button>
              )}
            </>
          ) : null
        }
      >
        {selected && (
          <div className="space-y-5">
            {selected.flagReason && (
              <p className="flex items-start gap-2.5 rounded-2xl border-2 border-ink bg-chili-soft px-4 py-3 text-xs font-bold leading-relaxed text-ink">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  <span className="block font-extrabold uppercase tracking-wider">
                    Flag reason
                  </span>
                  {selected.flagReason}
                </span>
              </p>
            )}

            <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-2xl border-2 border-ink/10 bg-cream px-3.5 py-3">
                <dt className="text-[0.6rem] font-extrabold uppercase tracking-wider text-ink-soft">
                  Foodie
                </dt>
                <dd className="mt-1 text-sm font-extrabold">
                  {selected.customer}
                </dd>
              </div>
              <div className="rounded-2xl border-2 border-ink/10 bg-cream px-3.5 py-3">
                <dt className="text-[0.6rem] font-extrabold uppercase tracking-wider text-ink-soft">
                  Amount
                </dt>
                <dd className="mt-1 font-display text-base font-extrabold">
                  Rs {formatRs(selected.amount)}
                </dd>
              </div>
              <div className="rounded-2xl border-2 border-ink/10 bg-cream px-3.5 py-3">
                <dt className="text-[0.6rem] font-extrabold uppercase tracking-wider text-ink-soft">
                  Payment
                </dt>
                <dd className="mt-1 text-sm font-extrabold">
                  {selected.payment}
                </dd>
              </div>
              <div className="rounded-2xl border-2 border-ink/10 bg-cream px-3.5 py-3">
                <dt className="text-[0.6rem] font-extrabold uppercase tracking-wider text-ink-soft">
                  Pickup
                </dt>
                <dd className="mt-1 text-sm font-extrabold">
                  {selected.pickup}
                </dd>
              </div>
            </dl>

            <div className="rounded-2xl border-2 border-ink/10 bg-cream p-4">
              <p className="text-[0.62rem] font-extrabold uppercase tracking-[0.14em] text-ink-soft">
                Box
              </p>
              <p className="mt-1 font-display text-lg font-extrabold tracking-tight">
                {selected.item}
              </p>
              <p className="mt-0.5 text-xs font-semibold text-ink-soft">
                {selected.kitchen} · {selected.area}, Karachi · placed{" "}
                {selected.placedAt}
              </p>
            </div>

            {timelinePosition !== undefined ? (
              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-[0.12em] text-ink-soft">
                  Order timeline
                </h3>
                <ol className="mt-3 flex items-center gap-1 sm:gap-2">
                  {timelineSteps.map((step, index) => {
                    const done = index < timelinePosition;
                    const current = index === timelinePosition;
                    return (
                      <li
                        key={step}
                        className="flex min-w-0 flex-1 items-center gap-1 sm:gap-2"
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <span
                            className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 border-ink text-[0.62rem] font-extrabold ${
                              done
                                ? "bg-leaf text-cream"
                                : current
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
                          <span
                            className={`hidden text-[0.7rem] font-bold sm:block ${
                              current
                                ? "text-ink"
                                : done
                                  ? "text-leaf-deep"
                                  : "text-ink-soft/60"
                            }`}
                          >
                            {step}
                          </span>
                        </div>
                        {index < timelineSteps.length - 1 && (
                          <span
                            aria-hidden="true"
                            className={`h-0.5 min-w-2 flex-1 rounded-full ${
                              index < timelinePosition ? "bg-leaf" : "bg-ink/15"
                            }`}
                          />
                        )}
                      </li>
                    );
                  })}
                </ol>
              </div>
            ) : (
              <p className="flex items-center gap-2 rounded-2xl border-2 border-ink/10 bg-cream px-4 py-3 text-xs font-semibold text-ink-soft">
                <CheckCircle className="h-4 w-4 shrink-0 text-leaf" />
                {selected.status === "cancelled"
                  ? "This order was cancelled — refund handling is recorded on the finance ledger."
                  : "This order is flagged. Resolve the issue or refund the foodie to close it."}
              </p>
            )}
          </div>
        )}
      </Modal>

      {toast && (
        <Toast message={toast} tone="good" onClose={() => setToast(null)} />
      )}
    </div>
  );
}
