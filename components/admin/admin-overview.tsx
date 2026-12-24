"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle,
  Clock,
  Download,
  Globe,
  Leaf,
  MapPin,
  Receipt,
  ShieldCheck,
  Sparkle,
  Store,
  TrendingUp,
} from "@/components/icons";
import {
  Avatar,
  BarChart,
  Panel,
  Pill,
  ProgressBar,
  StatCard,
  Toast,
  type PillTone,
} from "@/components/dashboard-ui";
import { formatRs } from "@/lib/data";
import {
  adminActivityLog,
  adminAlerts,
  adminOrders,
  adminPartners,
  adminWeeklyBars,
  type AdminOrderStatus,
  type AlertSeverity,
} from "@/lib/admin-data";

const orderStatusMeta: Record<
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

const severityMeta: Record<
  AlertSeverity,
  { label: string; tone: PillTone }
> = {
  high: { label: "High", tone: "chili" },
  medium: { label: "Medium", tone: "saffron" },
  low: { label: "Low", tone: "leaf-soft" },
};

const neighbourhoods = [
  { area: "Bahadurabad", orders: 58 },
  { area: "Clifton", orders: 51 },
  { area: "Gulshan-e-Iqbal", orders: 44 },
  { area: "DHA Phase 6", orders: 40 },
  { area: "North Nazimabad", orders: 34 },
  { area: "Saddar", orders: 31 },
  { area: "PECHS", orders: 28 },
  { area: "Zamzama", orders: 26 },
];

export function AdminOverview() {
  const [toast, setToast] = useState<string | null>(null);

  const pendingPartners = adminPartners.filter(
    (partner) => partner.status === "pending",
  );
  const livePartners = adminPartners.filter(
    (partner) => partner.status === "live",
  );
  const activeAlerts = adminAlerts.filter(
    (alert) => alert.status !== "resolved",
  );
  const recentOrders = adminOrders.slice(0, 6);
  const topKitchens = [...livePartners]
    .sort((a, b) => b.gmv - a.gmv)
    .slice(0, 4);
  const maxNeighbourhood = Math.max(...neighbourhoods.map((n) => n.orders));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="eyebrow text-leaf">
            <span className="h-2 w-2 rounded-full bg-chili motion-safe:animate-pulse" />
            City overview · Live in Karachi · Friday, 25 Dec
          </p>
          <h1 className="mt-2.5 font-display text-3xl font-extrabold leading-[1.05] tracking-tight sm:text-4xl">
            Salaam, Ayesha.{" "}
            <span className="font-serif text-[1.08em] font-medium italic text-leaf">
              Karachi is eating well tonight.
            </span>
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-soft sm:text-base">
            {adminOrders.length * 26} orders rescued today across 8
            neighbourhoods. {pendingPartners.length} kitchens are waiting for
            verification and {activeAlerts.length} alerts need a look.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setToast("City report exported as CSV (demo).")}
            className="inline-flex h-11 items-center gap-2 rounded-full border-2 border-ink bg-paper px-4 font-display text-sm font-extrabold text-ink transition-colors hover:bg-saffron"
          >
            <Download className="h-4 w-4" />
            Export report
          </button>
          <Link
            href="/admin/partners"
            className="group inline-flex h-11 items-center gap-2 rounded-full border-2 border-ink bg-ink px-5 font-display text-sm font-extrabold text-cream shadow-pop-sm transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:bg-leaf hover:shadow-none"
          >
            <Store className="h-4 w-4" />
            Review kitchens
            <span className="grid h-5.5 min-w-5.5 place-items-center rounded-full border-2 border-ink bg-saffron px-1.5 text-[0.62rem] font-extrabold text-ink">
              {pendingPartners.length}
            </span>
          </Link>
        </div>
      </div>

      {/* KPI row */}
      <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="GMV today"
          value={`Rs ${formatRs(186400)}`}
          trend="+18% vs last Fri"
          note="after refunds"
          icon={TrendingUp}
          tint="ink"
        />
        <StatCard
          label="Orders today"
          value="312"
          trend="+42 vs last Friday"
          note={`${livePartners.length + 38} kitchens live`}
          icon={Receipt}
          tint="saffron"
        />
        <StatCard
          label="Meals rescued today"
          value="318"
          trend="12,480 all-time"
          note="≈ 254 kg waste diverted"
          icon={Leaf}
          tint="leaf"
        />
        <StatCard
          label="Pending verifications"
          value={pendingPartners.length}
          trend="2 need documents"
          note="avg. wait 3.5 hrs"
          icon={Store}
          tint="chili"
        />
      </dl>

      <div className="grid gap-5 xl:grid-cols-[1.35fr_0.95fr]">
        {/* Left column */}
        <div className="space-y-5">
          <Panel
            title="GMV this week"
            description="Gross merchandise value across Karachi · peak on Saturday"
            action={
              <Pill tone="leaf-soft">
                <TrendingUp className="h-3.5 w-3.5" />
                Rs 12.3 lakh total
              </Pill>
            }
          >
            <div className="rounded-2xl border-2 border-ink/10 bg-cream p-4 sm:p-5">
              <BarChart
                data={adminWeeklyBars}
                highlightIndex={6}
                heightClass="h-40"
                ariaLabel="Bar chart of gross merchandise value by day across Karachi, peaking Saturday at Rs 224,300"
              />
            </div>
            <div className="mt-4 grid grid-cols-3 gap-3">
              <div className="rounded-xl border-2 border-ink/10 bg-cream px-3 py-2.5">
                <p className="text-[0.6rem] font-extrabold uppercase tracking-wider text-ink-soft">
                  Order success
                </p>
                <p className="mt-0.5 font-display text-lg font-extrabold">
                  97.9%
                </p>
              </div>
              <div className="rounded-xl border-2 border-ink/10 bg-cream px-3 py-2.5">
                <p className="text-[0.6rem] font-extrabold uppercase tracking-wider text-ink-soft">
                  Avg. basket
                </p>
                <p className="mt-0.5 font-display text-lg font-extrabold">
                  Rs. 598
                </p>
              </div>
              <div className="rounded-xl border-2 border-ink/10 bg-cream px-3 py-2.5">
                <p className="text-[0.6rem] font-extrabold uppercase tracking-wider text-ink-soft">
                  Cancellations
                </p>
                <p className="mt-0.5 font-display text-lg font-extrabold">
                  2.1%
                </p>
              </div>
            </div>
          </Panel>

          <Panel
            title="Live orders across Karachi"
            description="Newest reservations from foodies in every neighbourhood"
            action={
              <Link
                href="/admin/orders"
                className="inline-flex items-center gap-1 text-xs font-extrabold text-leaf underline decoration-saffron decoration-2 underline-offset-4 transition-colors hover:text-ink"
              >
                All live orders
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            }
          >
            <ul className="divide-y-2 divide-dashed divide-ink/10">
              {recentOrders.map((order) => {
                const meta = orderStatusMeta[order.status];
                return (
                  <li
                    key={order.id}
                    className="flex flex-wrap items-center gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <Avatar
                      initials={order.customerInitials}
                      tint="cream"
                      size="h-9 w-9 text-[0.65rem]"
                    />
                    <div className="min-w-0 flex-1 basis-48">
                      <p className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-sm font-extrabold">
                          {order.code}
                        </span>
                        <Pill tone={meta.tone}>{meta.label}</Pill>
                      </p>
                      <p className="mt-0.5 truncate text-xs font-semibold text-ink-soft">
                        {order.customer} · {order.item}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1 text-[0.65rem] font-bold text-ink-soft/80">
                        <MapPin className="h-3 w-3" />
                        {order.kitchen} · {order.area}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-display text-sm font-extrabold">
                        Rs. {formatRs(order.amount)}
                      </p>
                      <p className="text-[0.65rem] font-semibold text-ink-soft">
                        {order.placedAt}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </Panel>

          <div className="grid gap-5 md:grid-cols-2">
            <Panel
              title="Orders by neighbourhood"
              description="Today · 312 boxes across 8 areas"
            >
              <ul className="space-y-3">
                {neighbourhoods.map((item, index) => (
                  <li key={item.area}>
                    <div className="mb-1 flex items-center justify-between text-xs font-bold">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="grid h-5 w-5 place-items-center rounded-full border-2 border-ink bg-cream text-[0.55rem] font-extrabold">
                          {index + 1}
                        </span>
                        {item.area}
                      </span>
                      <span className="text-ink-soft">{item.orders}</span>
                    </div>
                    <ProgressBar
                      value={item.orders}
                      max={maxNeighbourhood}
                      tone={index === 0 ? "saffron" : "leaf"}
                      label={`${item.orders} orders in ${item.area}`}
                    />
                  </li>
                ))}
              </ul>
            </Panel>

            <Panel
              title="Top kitchens today"
              description="Ranked by recovered revenue"
              action={
                <Link
                  href="/admin/partners"
                  className="text-xs font-extrabold text-leaf underline decoration-saffron decoration-2 underline-offset-4 hover:text-ink"
                >
                  All partners
                </Link>
              }
            >
              <ul className="space-y-3">
                {topKitchens.map((kitchen) => (
                  <li
                    key={kitchen.id}
                    className="flex items-center gap-3 rounded-2xl border-2 border-ink/10 bg-cream p-3"
                  >
                    <Avatar
                      initials={kitchen.initials}
                      tint={kitchen.tint}
                      size="h-10 w-10 text-xs"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-extrabold">
                        {kitchen.name}
                      </p>
                      <p className="text-[0.68rem] font-semibold text-ink-soft">
                        {kitchen.area} · {kitchen.orders} orders · ★{" "}
                        {kitchen.rating}
                      </p>
                    </div>
                    <p className="shrink-0 font-display text-sm font-extrabold">
                      Rs {formatRs(kitchen.gmv)}
                    </p>
                  </li>
                ))}
              </ul>
              <p className="mt-4 flex items-start gap-2 rounded-2xl border-2 border-ink/10 bg-leaf-tint px-3.5 py-3 text-xs font-semibold leading-relaxed text-leaf-deep">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
                Average food-safety score across live kitchens: 4.8 / 5 — one
                safety report open for review.
              </p>
            </Panel>
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-5">
          {/* Pending verifications */}
          <Panel
            title="Kitchens awaiting verification"
            description="Review documents, inspect and approve to go live"
            action={
              <Link
                href="/admin/partners"
                className="inline-flex items-center gap-1 text-xs font-extrabold text-leaf underline decoration-saffron decoration-2 underline-offset-4 hover:text-ink"
              >
                Review all
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            }
          >
            <ul className="space-y-2.5">
              {pendingPartners.slice(0, 3).map((partner) => {
                const uploaded =
                  partner.docs?.filter((doc) => doc.uploaded).length ?? 0;
                const total = partner.docs?.length ?? 5;
                const complete = uploaded === total;
                return (
                  <li
                    key={partner.id}
                    className="flex items-center gap-3 rounded-2xl border-2 border-ink/10 bg-cream p-3"
                  >
                    <Avatar
                      initials={partner.initials}
                      tint={partner.tint}
                      size="h-11 w-11 text-xs"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-extrabold">
                        {partner.name}
                      </p>
                      <p className="text-[0.68rem] font-semibold text-ink-soft">
                        {partner.cuisine} · {partner.area} · {partner.submitted}
                      </p>
                      <p
                        className={`mt-1 inline-flex items-center gap-1 text-[0.65rem] font-extrabold ${
                          complete ? "text-leaf" : "text-chili"
                        }`}
                      >
                        {complete ? (
                          <CheckCircle className="h-3 w-3" />
                        ) : (
                          <AlertTriangle className="h-3 w-3" />
                        )}
                        {uploaded}/{total} documents uploaded
                      </p>
                    </div>
                    <Link
                      href="/admin/partners"
                      className="grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-ink bg-paper transition-colors hover:bg-saffron"
                      aria-label={`Review ${partner.name}`}
                    >
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </Panel>

          {/* Alerts */}
          <Panel
            title="Alerts needing attention"
            description={`${activeAlerts.length} open or under investigation`}
            action={
              <Link
                href="/admin/alerts"
                className="inline-flex items-center gap-1 text-xs font-extrabold text-leaf underline decoration-saffron decoration-2 underline-offset-4 hover:text-ink"
              >
                All alerts
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            }
          >
            <ul className="space-y-2.5">
              {activeAlerts.slice(0, 3).map((alert) => {
                const severity = severityMeta[alert.severity];
                return (
                  <li
                    key={alert.id}
                    className="rounded-2xl border-2 border-ink/10 bg-cream p-3.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-sm font-extrabold leading-snug">
                        {alert.title}
                      </p>
                      <Pill tone={severity.tone}>{severity.label}</Pill>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-ink-soft">
                      {alert.body}
                    </p>
                    <p className="mt-2 flex items-center gap-1.5 text-[0.65rem] font-bold text-ink-soft/70">
                      <Clock className="h-3 w-3" />
                      {alert.time}
                      {alert.status === "investigating" && " · Investigating"}
                    </p>
                  </li>
                );
              })}
            </ul>
          </Panel>

          {/* Activity log */}
          <Panel
            title="Ops activity"
            description="Latest actions across trust, finance and operations"
            action={
              <Pill tone="neutral">
                <Sparkle className="h-3.5 w-3.5" />
                Today
              </Pill>
            }
          >
            <ol className="space-y-3.5">
              {adminActivityLog.map((item) => (
                <li key={item.id} className="flex gap-3">
                  <span
                    className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full border-2 border-ink ${
                      item.tone === "warn"
                        ? "bg-chili"
                        : item.tone === "good"
                          ? "bg-leaf"
                          : "bg-saffron"
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold leading-relaxed text-ink">
                      <span className="font-extrabold">{item.actor}</span>{" "}
                      {item.action}
                    </p>
                    <p className="mt-0.5 text-[0.62rem] font-bold uppercase tracking-wider text-ink-soft/60">
                      {item.time}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </Panel>

          <div className="rounded-[1.75rem] border-2 border-ink bg-saffron p-5 shadow-pop-sm">
            <p className="eyebrow text-ink/70">
              <Globe className="h-4 w-4" />
              Marketplace health
            </p>
            <h2 className="mt-2 font-display text-xl font-extrabold tracking-tight">
              Karachi-only, by design.
            </h2>
            <p className="mt-1.5 text-xs font-semibold leading-relaxed text-ink/75">
              Going deep in one city keeps pickup windows tight and partner
              quality high. Next neighbourhood launch: Korangi &amp; Malir.
            </p>
            <div className="mt-4 grid grid-cols-3 gap-2.5">
              {[
                { value: "8", label: "Areas" },
                { value: "46", label: "Live kitchens" },
                { value: "4.8", label: "Avg. rating" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl border-2 border-ink bg-paper px-2.5 py-2"
                >
                  <p className="font-display text-lg font-extrabold leading-none">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-[0.6rem] font-bold text-ink-soft">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {toast && (
        <Toast message={toast} tone="good" onClose={() => setToast(null)} />
      )}
    </div>
  );
}
