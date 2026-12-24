"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle,
  Clock,
  Flag,
  Mail,
  ShieldCheck,
  Sparkle,
} from "@/components/icons";
import {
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
import { adminAlertAction } from "@/app/actions/admin";
import type {
  AdminActivity,
  AdminAlert,
  AlertCategory,
  AlertSeverity,
  AlertStatus,
} from "@/lib/admin-data";
import type { AlertAction } from "@/lib/server/admin";

const severityMeta: Record<
  AlertSeverity,
  { label: string; tone: PillTone }
> = {
  high: { label: "High priority", tone: "chili" },
  medium: { label: "Medium", tone: "saffron" },
  low: { label: "Low", tone: "leaf-soft" },
};

const categoryMeta: Record<
  AlertCategory,
  { label: string; tone: PillTone }
> = {
  safety: { label: "Food safety", tone: "chili" },
  refund: { label: "Refund", tone: "saffron" },
  ops: { label: "Operations", tone: "neutral" },
  compliance: { label: "Compliance", tone: "chili-soft" },
  quality: { label: "Quality", tone: "leaf-soft" },
};

const statusMeta: Record<AlertStatus, { label: string; tone: PillTone }> = {
  open: { label: "Open", tone: "chili" },
  investigating: { label: "Investigating", tone: "saffron" },
  resolved: { label: "Resolved", tone: "leaf" },
};

type TabId = "open" | "investigating" | "resolved" | "all";

export function AdminAlerts({
  initialAlerts,
  activity,
}: {
  initialAlerts: AdminAlert[];
  activity: AdminActivity[];
}) {
  const router = useRouter();
  const [alerts, setAlerts] = useState<AdminAlert[]>(initialAlerts);
  const [tab, setTab] = useState<TabId>("open");
  const [category, setCategory] = useState<"all" | AlertCategory>("all");
  const [query, setQuery] = useState("");
  const [resolvingId, setResolvingId] = useState<string | null>(null);
  const [resolutionNote, setResolutionNote] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const counts = useMemo(
    () => ({
      all: alerts.length,
      open: alerts.filter((alert) => alert.status === "open").length,
      investigating: alerts.filter(
        (alert) => alert.status === "investigating",
      ).length,
      resolved: alerts.filter((alert) => alert.status === "resolved").length,
      highActive: alerts.filter(
        (alert) => alert.severity === "high" && alert.status !== "resolved",
      ).length,
    }),
    [alerts],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return alerts.filter((alert) => {
      const matchesTab = tab === "all" || alert.status === tab;
      const matchesCategory =
        category === "all" || alert.category === category;
      const matchesQuery =
        q === "" ||
        alert.title.toLowerCase().includes(q) ||
        alert.body.toLowerCase().includes(q) ||
        (alert.partner?.toLowerCase().includes(q) ?? false) ||
        (alert.orderCode?.toLowerCase().includes(q) ?? false);
      return matchesTab && matchesCategory && matchesQuery;
    });
  }, [alerts, tab, category, query]);

  const resolving = alerts.find((alert) => alert.id === resolvingId) ?? null;
  const openSafety = alerts.filter(
    (alert) => alert.category === "safety" && alert.status !== "resolved",
  );

  const runAction = async (
    alert: AdminAlert,
    action: AlertAction,
    message: string,
    note?: string,
  ) => {
    if (busy) return false;
    setBusy(true);
    try {
      const result = await adminAlertAction(alert.id, action, note);
      if (!result.ok) {
        setToast(result.error);
        return false;
      }
      setAlerts(result.data);
      router.refresh();
      setToast(message);
      return true;
    } finally {
      setBusy(false);
    }
  };

  const startInvestigating = (alert: AdminAlert) =>
    runAction(
      alert,
      "investigate",
      `${alert.title} — moved to investigating. Payouts frozen if needed.`,
    );

  const openResolve = (alert: AdminAlert) => {
    setResolvingId(alert.id);
    setResolutionNote("");
  };

  const confirmResolve = async () => {
    if (!resolving) return;
    const note = resolutionNote.trim() || "Resolved by admin after review.";
    const ok = await runAction(
      resolving,
      "resolve",
      `${resolving.title} resolved and logged.`,
      note,
    );
    if (ok) {
      setResolvingId(null);
      setResolutionNote("");
    }
  };

  const reopen = (alert: AdminAlert) =>
    runAction(alert, "reopen", `${alert.title} reopened for review.`);

  const tabs = [
    { id: "open", label: "Open", count: counts.open, tone: "chili" as const },
    {
      id: "investigating",
      label: "Investigating",
      count: counts.investigating,
      tone: "saffron" as const,
    },
    {
      id: "resolved",
      label: "Resolved",
      count: counts.resolved,
      tone: "leaf" as const,
    },
    { id: "all", label: "All", count: counts.all },
  ];

  return (
    <div className="space-y-6">
      <PageIntro
        eyebrow="Alerts"
        eyebrowIcon={AlertTriangle}
        title={
          <>
            Trust &amp; safety,{" "}
            <span className="font-serif text-[1.08em] font-medium italic text-leaf">
              on watch.
            </span>
          </>
        }
        description="Food-safety reports, refund requests, compliance expiries and quality dips across Karachi — triage, investigate and resolve with a clear audit trail."
        actions={
          <a
            href="mailto:trust@bachatbites.pk?subject=Urgent%20marketplace%20alert"
            className="inline-flex h-11 items-center gap-2 rounded-full border-2 border-ink bg-ink px-5 font-display text-sm font-extrabold text-cream transition-colors hover:bg-chili"
          >
            <Mail className="h-4 w-4" />
            Escalate to trust team
          </a>
        }
      />

      <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Open alerts"
          value={counts.open}
          trend={counts.highActive > 0 ? `${counts.highActive} high priority` : "No high-priority"}
          trendTone={counts.highActive > 0 ? "chili" : "leaf"}
          note="need triage"
          icon={AlertTriangle}
          tint="chili"
        />
        <StatCard
          label="Investigating"
          value={counts.investigating}
          trend="Active cases"
          note="assigned across ops & trust"
          icon={Clock}
          tint="saffron"
        />
        <StatCard
          label="Resolved"
          value={counts.resolved}
          trend="Logged with resolution"
          note="audit trail preserved"
          icon={CheckCircle}
          tint="leaf"
        />
        <StatCard
          label="Open safety reports"
          value={openSafety.length}
          trend={
            openSafety.length > 0 ? "Payout auto-held" : "No active reports"
          }
          trendTone={openSafety.length > 0 ? "chili" : "leaf"}
          note={
            openSafety[0]
              ? `${openSafety[0].partner ?? "Marketplace"}${openSafety[0].orderCode ? ` · ${openSafety[0].orderCode}` : ""}`
              : "Trust & safety clear"
          }
          icon={ShieldCheck}
          tint="ink"
        />
      </dl>

      <div className="space-y-3">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <FilterTabs
            tabs={tabs}
            value={tab}
            onChange={(id) => setTab(id as TabId)}
            ariaLabel="Filter alerts by status"
          />
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <label className="relative block">
              <span className="sr-only">Filter alerts by category</span>
              <select
                value={category}
                onChange={(event) =>
                  setCategory(event.target.value as "all" | AlertCategory)
                }
                className="h-11 w-full rounded-full border-2 border-ink/15 bg-paper px-4 text-sm font-bold text-ink outline-none transition-colors focus:border-ink focus:ring-2 focus:ring-saffron/50 sm:w-44"
              >
                <option value="all">All categories</option>
                <option value="safety">Food safety</option>
                <option value="refund">Refund</option>
                <option value="ops">Operations</option>
                <option value="compliance">Compliance</option>
                <option value="quality">Quality</option>
              </select>
            </label>
            <SearchField
              value={query}
              onChange={setQuery}
              placeholder="Search alert, kitchen, order…"
              ariaLabel="Search alerts"
              className="w-full sm:w-64"
            />
          </div>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.45fr_0.75fr]">
        <div>
          {filtered.length === 0 ? (
            <EmptyState
              icon={CheckCircle}
              title={
                tab === "open"
                  ? "Inbox zero on alerts"
                  : "No alerts match this view"
              }
              body={
                tab === "open"
                  ? "Nothing is waiting for triage right now. New trust and safety reports will land here instantly."
                  : "Try another tab, category or clear the search to see all alerts."
              }
              action={
                <button
                  type="button"
                  onClick={() => {
                    setTab("all");
                    setCategory("all");
                    setQuery("");
                  }}
                  className="inline-flex h-10 items-center rounded-full border-2 border-ink bg-paper px-4 font-display text-xs font-extrabold transition-colors hover:bg-saffron"
                >
                  View all alerts
                </button>
              }
            />
          ) : (
            <ul className="space-y-4">
              {filtered.map((alert) => {
                const severity = severityMeta[alert.severity];
                const cat = categoryMeta[alert.category];
                const status = statusMeta[alert.status];
                return (
                  <li
                    key={alert.id}
                    className={`animate-rise rounded-[1.6rem] border-2 border-ink p-5 shadow-pop-sm sm:p-6 ${
                      alert.status === "resolved"
                        ? "bg-cream"
                        : alert.severity === "high"
                          ? "bg-paper"
                          : "bg-paper"
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <Pill tone={severity.tone}>
                            <Flag className="h-3 w-3" />
                            {severity.label}
                          </Pill>
                          <Pill tone={cat.tone}>{cat.label}</Pill>
                          <Pill tone={status.tone}>{status.label}</Pill>
                        </div>
                        <h2 className="mt-2.5 font-display text-xl font-extrabold leading-snug tracking-tight">
                          {alert.title}
                        </h2>
                      </div>
                      <span className="inline-flex items-center gap-1.5 text-[0.68rem] font-bold text-ink-soft">
                        <Clock className="h-3.5 w-3.5" />
                        {alert.time}
                      </span>
                    </div>

                    <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                      {alert.body}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.68rem] font-bold text-ink-soft">
                      {alert.partner && (
                        <span>
                          Kitchen:{" "}
                          <span className="font-extrabold text-ink">
                            {alert.partner}
                          </span>
                        </span>
                      )}
                      {alert.orderCode && (
                        <span>
                          Order:{" "}
                          <span className="font-mono font-extrabold text-ink">
                            {alert.orderCode}
                          </span>
                        </span>
                      )}
                      {alert.assignee && (
                        <span>
                          Assigned:{" "}
                          <span className="font-extrabold text-ink">
                            {alert.assignee}
                          </span>
                        </span>
                      )}
                    </div>

                    {alert.status === "resolved" && alert.resolution && (
                      <div className="mt-3 flex items-start gap-2 rounded-2xl border-2 border-ink/10 bg-leaf-tint px-4 py-3 text-xs font-semibold leading-relaxed text-leaf-deep">
                        <CheckCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>
                          <span className="block font-extrabold uppercase tracking-wider">
                            Resolution
                          </span>
                          {alert.resolution}
                        </span>
                      </div>
                    )}

                    <div className="mt-4 flex flex-wrap items-center gap-2 border-t-2 border-dashed border-ink/10 pt-4">
                      {alert.status === "open" && (
                        <>
                          <button
                            type="button"
                            onClick={() => startInvestigating(alert)}
                            className="inline-flex h-10 items-center gap-2 rounded-full border-2 border-ink bg-ink px-4 font-display text-xs font-extrabold text-cream transition-colors hover:bg-leaf"
                          >
                            <ArrowRight className="h-4 w-4" />
                            Start investigating
                          </button>
                          <button
                            type="button"
                            onClick={() => openResolve(alert)}
                            className="inline-flex h-10 items-center gap-2 rounded-full border-2 border-ink bg-paper px-4 font-display text-xs font-extrabold text-ink transition-colors hover:bg-saffron"
                          >
                            <Check className="h-4 w-4" strokeWidth={2.8} />
                            Resolve
                          </button>
                        </>
                      )}
                      {alert.status === "investigating" && (
                        <>
                          <button
                            type="button"
                            onClick={() => openResolve(alert)}
                            className="inline-flex h-10 items-center gap-2 rounded-full border-2 border-ink bg-leaf px-4 font-display text-xs font-extrabold text-cream transition-colors hover:bg-ink"
                          >
                            <Check className="h-4 w-4" strokeWidth={2.8} />
                            Mark resolved
                          </button>
                          <button
                            type="button"
                            onClick={() => reopen(alert)}
                            className="inline-flex h-10 items-center rounded-full border-2 border-ink/20 bg-paper px-4 font-display text-xs font-extrabold text-ink-soft transition-colors hover:border-ink hover:bg-cream-deep hover:text-ink"
                          >
                            Move back to open
                          </button>
                        </>
                      )}
                      {alert.status === "resolved" && (
                        <button
                          type="button"
                          onClick={() => reopen(alert)}
                          className="inline-flex h-10 items-center gap-2 rounded-full border-2 border-ink bg-paper px-4 font-display text-xs font-extrabold text-ink transition-colors hover:bg-saffron"
                        >
                          <Sparkle className="h-4 w-4" />
                          Reopen alert
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Side column */}
        <div className="space-y-5">
          <section className="rounded-[1.75rem] border-2 border-ink bg-ink p-5 text-cream shadow-pop-sm sm:p-6">
            <p className="eyebrow text-saffron">
              <ShieldCheck className="h-4 w-4" />
              Response playbook
            </p>
            <h2 className="mt-2 font-display text-xl font-extrabold tracking-tight">
              When a safety report lands.
            </h2>
            <ol className="mt-4 space-y-3.5">
              {[
                {
                  title: "Acknowledge within 15 minutes",
                  body: "Contact the foodie, apologise and confirm the box details.",
                },
                {
                  title: "Freeze the partner payout",
                  body: "Safety reports auto-hold the kitchen’s next settlement.",
                },
                {
                  title: "Loop in the kitchen",
                  body: "Share photos and notes; request a written response.",
                },
                {
                  title: "Refund or replace, then log",
                  body: "Record the resolution here so trust can spot patterns.",
                },
              ].map((step, index) => (
                <li key={step.title} className="flex gap-3">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 border-ink bg-saffron font-display text-[0.65rem] font-extrabold text-ink">
                    {index + 1}
                  </span>
                  <div>
                    <p className="text-sm font-extrabold">{step.title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-cream/60">
                      {step.body}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="mt-4 rounded-2xl border-2 border-cream/15 bg-cream/[0.06] px-3.5 py-3 text-xs font-semibold leading-relaxed text-cream/65">
              Every resolution is timestamped and attributed to the admin who
              closed it. Food-safety reports also trigger a spot audit within
              30 days.
            </p>
          </section>

          <section className="rounded-[1.75rem] border-2 border-ink bg-paper p-5 shadow-pop-sm sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-extrabold tracking-tight">
                  Ops activity
                </h2>
                <p className="text-xs font-semibold text-ink-soft">
                  Latest actions across the city
                </p>
              </div>
              <Pill tone="neutral">
                <Sparkle className="h-3.5 w-3.5" />
                Today
              </Pill>
            </div>
            <ol className="mt-4 space-y-3.5">
              {activity.length === 0 ? (
                <li className="rounded-2xl border-2 border-dashed border-cream/15 bg-cream/[0.06] px-3.5 py-4 text-xs font-semibold leading-relaxed text-cream/65">
                  No ops activity yet. Alert actions will be logged here.
                </li>
              ) : (
                activity.map((item) => (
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
                ))
              )}
            </ol>
          </section>
        </div>
      </div>

      {/* Resolve modal */}
      <Modal
        open={resolving !== null}
        onClose={() => setResolvingId(null)}
        eyebrow="Resolve alert"
        title={resolving?.title ?? ""}
        description="Add a short note for the audit trail. This is visible to the trust team, not the customer."
        size="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setResolvingId(null)}
              className="inline-flex h-11 items-center rounded-full border-2 border-ink bg-paper px-5 font-display text-sm font-extrabold text-ink transition-colors hover:bg-cream-deep"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={confirmResolve}
              className="inline-flex h-11 items-center gap-2 rounded-full border-2 border-ink bg-leaf px-5 font-display text-sm font-extrabold text-cream shadow-pop-sm transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none"
            >
              <Check className="h-4 w-4" strokeWidth={2.8} />
              Mark resolved
            </button>
          </>
        }
      >
        {resolving && (
          <div className="space-y-4">
            <div className="rounded-2xl border-2 border-ink/10 bg-cream p-4 text-sm leading-relaxed text-ink-soft">
              {resolving.body}
            </div>
            <div>
              <label
                htmlFor="resolution-note"
                className="mb-1.5 block text-xs font-extrabold text-ink"
              >
                Resolution note
              </label>
              <textarea
                id="resolution-note"
                rows={4}
                value={resolutionNote}
                onChange={(event) => setResolutionNote(event.target.value)}
                placeholder="e.g. Spoke to the kitchen — box was replaced and foodie is happy. No further action needed."
                className="w-full rounded-2xl border-2 border-ink/15 bg-cream px-3.5 py-2.5 text-sm font-semibold text-ink outline-none transition-colors placeholder:font-medium placeholder:text-ink-soft/55 focus:border-ink focus:ring-2 focus:ring-saffron/50"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {[
                "Refund issued to foodie.",
                "Replacement box arranged with kitchen.",
                "Kitchen warned; spot audit scheduled.",
                "False alarm — no action needed.",
              ].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setResolutionNote(preset)}
                  className="inline-flex h-8 items-center rounded-full border-2 border-ink/15 bg-paper px-3 text-[0.68rem] font-bold text-ink-soft transition-colors hover:border-ink hover:bg-saffron hover:text-ink"
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>
        )}
      </Modal>

      {toast && (
        <Toast message={toast} tone="good" onClose={() => setToast(null)} />
      )}
    </div>
  );
}
