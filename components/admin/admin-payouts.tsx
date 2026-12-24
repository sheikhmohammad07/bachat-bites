"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle,
  Clock,
  Download,
  Receipt,
  ShieldCheck,
  TrendingUp,
  Wallet,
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
import { formatRs } from "@/lib/data";
import { downloadCsv } from "@/lib/csv";
import {
  adminSettlementAction,
  adminSettleAllSettlementsAction,
} from "@/app/actions/admin";
import type {
  AdminSettlement,
  SettlementStatus,
} from "@/lib/admin-data";
import type { SettlementAction } from "@/lib/server/admin";

const statusMeta: Record<
  SettlementStatus,
  { label: string; tone: PillTone }
> = {
  pending: { label: "Pending", tone: "saffron" },
  processing: { label: "Processing", tone: "chili-soft" },
  paid: { label: "Paid", tone: "leaf" },
  on_hold: { label: "On hold", tone: "chili" },
};

type TabId = "all" | SettlementStatus;

const avatarTints = [
  "bg-saffron text-ink",
  "bg-leaf text-cream",
  "bg-chili text-cream",
  "bg-cream-deep text-ink",
];

export function AdminPayouts({
  initialSettlements,
}: {
  initialSettlements: AdminSettlement[];
}) {
  const router = useRouter();
  const [settlements, setSettlements] =
    useState<AdminSettlement[]>(initialSettlements);
  const [tab, setTab] = useState<TabId>("pending");
  const [query, setQuery] = useState("");
  const [receiptId, setReceiptId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const counts = useMemo(
    () => ({
      all: settlements.length,
      pending: settlements.filter((item) => item.status === "pending").length,
      processing: settlements.filter((item) => item.status === "processing")
        .length,
      paid: settlements.filter((item) => item.status === "paid").length,
      on_hold: settlements.filter((item) => item.status === "on_hold").length,
    }),
    [settlements],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return settlements.filter((item) => {
      const matchesTab = tab === "all" || item.status === tab;
      const matchesQuery =
        q === "" ||
        item.partner.toLowerCase().includes(q) ||
        item.area.toLowerCase().includes(q) ||
        item.method.toLowerCase().includes(q) ||
        (item.reference?.toLowerCase().includes(q) ?? false);
      return matchesTab && matchesQuery;
    });
  }, [settlements, tab, query]);

  const awaiting = settlements.filter(
    (item) => item.status === "pending" || item.status === "processing",
  );
  const awaitingTotal = awaiting.reduce((sum, item) => sum + item.net, 0);
  const paidTotal = settlements
    .filter((item) => item.status === "paid")
    .reduce((sum, item) => sum + item.net, 0);
  const commissionTotal = settlements
    .filter((item) => item.status !== "on_hold")
    .reduce((sum, item) => sum + item.commission, 0);
  const onHoldTotal = settlements
    .filter((item) => item.status === "on_hold")
    .reduce((sum, item) => sum + item.net, 0);
  const receipt =
    settlements.find((item) => item.id === receiptId) ?? null;

  const runAction = async (
    item: AdminSettlement,
    action: SettlementAction,
    message: string,
  ) => {
    if (busy) return;
    setBusy(true);
    try {
      const result = await adminSettlementAction(item.id, action);
      if (!result.ok) {
        setToast(result.error);
        return;
      }
      setSettlements(result.data);
      router.refresh();
      setToast(message);
    } finally {
      setBusy(false);
    }
  };

  const settle = (item: AdminSettlement) =>
    runAction(
      item,
      "settle",
      `Rs ${formatRs(item.net)} settled to ${item.partner} · ${item.method}.`,
    );

  const markPaid = (item: AdminSettlement) =>
    runAction(item, "mark_paid", `${item.partner} payout marked as paid.`);

  const hold = (item: AdminSettlement) =>
    runAction(item, "hold", `${item.partner} payout put on hold.`);

  const release = (item: AdminSettlement) =>
    runAction(
      item,
      "release",
      `${item.partner} hold released — payout is back in the queue.`,
    );

  const settleAll = async () => {
    if (awaiting.length === 0 || busy) return;
    const pendingCount = awaiting.length;
    const pendingTotal = awaitingTotal;
    setBusy(true);
    try {
      const result = await adminSettleAllSettlementsAction();
      if (!result.ok) {
        setToast(result.error);
        return;
      }
      setSettlements(result.data);
      router.refresh();
      setToast(
        `${pendingCount} payouts settled · Rs ${formatRs(pendingTotal)} sent to partners.`,
      );
    } finally {
      setBusy(false);
    }
  };

  const exportLedger = () => {
    downloadCsv("bachat-bites-payout-ledger.csv", [
      [
        "Partner",
        "Area",
        "Period",
        "Orders",
        "Gross (Rs)",
        "Commission (Rs)",
        "Net (Rs)",
        "Status",
        "Method",
        "Reference",
        "Requested at",
      ],
      ...settlements.map((item) => [
        item.partner,
        item.area,
        item.period,
        item.orders,
        item.gross,
        item.commission,
        item.net,
        item.status,
        item.method,
        item.reference ?? "",
        item.requestedAt,
      ]),
    ]);
    setToast(`Exported ${settlements.length} settlements to CSV.`);
  };

  const tabs = [
    {
      id: "pending",
      label: "Pending",
      count: counts.pending,
      tone: "saffron" as const,
    },
    {
      id: "processing",
      label: "Processing",
      count: counts.processing,
      tone: "saffron" as const,
    },
    { id: "paid", label: "Paid", count: counts.paid, tone: "leaf" as const },
    {
      id: "on_hold",
      label: "On hold",
      count: counts.on_hold,
      tone: "chili" as const,
    },
    { id: "all", label: "All", count: counts.all },
  ];

  return (
    <div className="space-y-6">
      <PageIntro
        eyebrow="Payouts"
        eyebrowIcon={Wallet}
        title={
          <>
            Partner settlements,{" "}
            <span className="font-serif text-[1.08em] font-medium italic text-leaf">
              squared away daily.
            </span>
          </>
        }
        description="Approve pending payouts, release held settlements and keep the commission ledger clean. Every partner is paid within one working day."
        actions={
          <>
            <button
              type="button"
              onClick={exportLedger}
              className="inline-flex h-11 items-center gap-2 rounded-full border-2 border-ink bg-paper px-4 font-display text-sm font-extrabold text-ink transition-colors hover:bg-saffron"
            >
              <Download className="h-4 w-4" />
              Export ledger
            </button>
            <button
              type="button"
              disabled={awaiting.length === 0 || busy}
              onClick={settleAll}
              className="inline-flex h-11 items-center gap-2 rounded-full border-2 border-ink bg-leaf px-5 font-display text-sm font-extrabold text-cream shadow-pop-sm transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none disabled:cursor-not-allowed disabled:bg-ink/40 disabled:text-cream/60 disabled:shadow-none disabled:hover:translate-x-0 disabled:hover:translate-y-0"
            >
              <Check className="h-4 w-4" strokeWidth={2.8} />
              {awaiting.length > 0
                ? `Settle all eligible (${awaiting.length})`
                : "All settled"}
            </button>
          </>
        }
      />

      <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Awaiting settlement"
          value={`Rs ${formatRs(awaitingTotal)}`}
          trend={`${awaiting.length} payouts queued`}
          note="pending + processing"
          icon={Wallet}
          tint="saffron"
        />
        <StatCard
          label="Paid out (loaded)"
          value={`Rs ${formatRs(paidTotal)}`}
          trend={`${counts.paid} settlements`}
          note="bank & wallet transfers"
          icon={CheckCircle}
          tint="leaf"
        />
        <StatCard
          label="Platform commission"
          value={`Rs ${formatRs(commissionTotal)}`}
          trend="15% of gross"
          note="after refunds"
          icon={TrendingUp}
          tint="ink"
        />
        <StatCard
          label="On hold"
          value={`Rs ${formatRs(onHoldTotal)}`}
          trend={`${counts.on_hold} payouts paused`}
          trendTone="chili"
          note="safety or hygiene review"
          icon={AlertTriangle}
          tint="chili"
        />
      </dl>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <FilterTabs
          tabs={tabs}
          value={tab}
          onChange={(id) => setTab(id as TabId)}
          ariaLabel="Filter settlements by status"
        />
        <SearchField
          value={query}
          onChange={setQuery}
          placeholder="Search partner, area, reference…"
          ariaLabel="Search settlements"
          className="w-full lg:w-72"
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Wallet}
          title="No settlements in this view"
          body={
            tab === "pending"
              ? "The payout queue is clear. New partner settlements will land here after tomorrow’s cutoff."
              : "Try another tab or clear the search to see the full payout ledger."
          }
          action={
            <button
              type="button"
              onClick={() => {
                setTab("all");
                setQuery("");
              }}
              className="inline-flex h-10 items-center rounded-full border-2 border-ink bg-paper px-4 font-display text-xs font-extrabold transition-colors hover:bg-saffron"
            >
              View all settlements
            </button>
          }
        />
      ) : (
        <ul className="space-y-4">
          {filtered.map((item, index) => {
            const meta = statusMeta[item.status];
            return (
              <li
                key={item.id}
                className="animate-rise rounded-[1.6rem] border-2 border-ink bg-paper p-4 shadow-pop-sm sm:p-5"
              >
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div className="flex min-w-0 items-start gap-3.5">
                    <span
                      className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl border-2 border-ink font-display text-xs font-extrabold ${
                        avatarTints[index % avatarTints.length]
                      }`}
                    >
                      {item.partnerInitials}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-display text-lg font-extrabold leading-tight tracking-tight">
                          {item.partner}
                        </h2>
                        <Pill tone={meta.tone}>{meta.label}</Pill>
                      </div>
                      <p className="mt-1 text-xs font-semibold text-ink-soft">
                        {item.area}, Karachi · {item.period} batch ·{" "}
                        {item.requestedAt}
                      </p>
                      <p className="mt-0.5 text-[0.68rem] font-semibold text-ink-soft">
                        {item.method}
                        {item.reference && (
                          <>
                            {" "}
                            · Ref{" "}
                            <span className="font-mono font-bold text-ink">
                              {item.reference}
                            </span>
                          </>
                        )}
                      </p>
                    </div>
                  </div>
                  <div className="shrink-0 md:text-right">
                    <p className="text-[0.6rem] font-extrabold uppercase tracking-[0.14em] text-ink-soft">
                      Net payout
                    </p>
                    <p className="font-display text-2xl font-extrabold leading-tight tracking-tight">
                      Rs {formatRs(item.net)}
                    </p>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2.5">
                  <div className="rounded-xl border-2 border-ink/10 bg-cream px-3 py-2.5">
                    <p className="text-[0.6rem] font-extrabold uppercase tracking-wider text-ink-soft">
                      Orders
                    </p>
                    <p className="mt-0.5 text-sm font-extrabold">
                      {item.orders}
                    </p>
                  </div>
                  <div className="rounded-xl border-2 border-ink/10 bg-cream px-3 py-2.5">
                    <p className="text-[0.6rem] font-extrabold uppercase tracking-wider text-ink-soft">
                      Gross sales
                    </p>
                    <p className="mt-0.5 text-sm font-extrabold">
                      Rs {formatRs(item.gross)}
                    </p>
                  </div>
                  <div className="rounded-xl border-2 border-ink/10 bg-cream px-3 py-2.5">
                    <p className="text-[0.6rem] font-extrabold uppercase tracking-wider text-ink-soft">
                      Commission (15%)
                    </p>
                    <p className="mt-0.5 text-sm font-extrabold text-chili">
                      −Rs {formatRs(item.commission)}
                    </p>
                  </div>
                </div>

                {item.note && (
                  <p
                    className={`mt-3 flex items-start gap-2 rounded-2xl border-2 px-3.5 py-2.5 text-xs font-semibold leading-relaxed ${
                      item.status === "on_hold"
                        ? "border-ink bg-chili-soft text-ink"
                        : "border-ink/10 bg-cream text-ink-soft"
                    }`}
                  >
                    {item.status === "on_hold" && (
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                    )}
                    {item.note}
                  </p>
                )}

                <div className="mt-4 flex flex-wrap items-center gap-2 border-t-2 border-dashed border-ink/10 pt-4">
                  {item.status === "pending" && (
                    <>
                      <button
                        type="button"
                        onClick={() => settle(item)}
                        className="inline-flex h-10 items-center gap-2 rounded-full border-2 border-ink bg-leaf px-4 font-display text-xs font-extrabold text-cream transition-colors hover:bg-ink"
                      >
                        <Check className="h-4 w-4" strokeWidth={2.8} />
                        Settle now
                      </button>
                      <button
                        type="button"
                        onClick={() => hold(item)}
                        className="inline-flex h-10 items-center rounded-full border-2 border-ink/20 bg-paper px-4 font-display text-xs font-extrabold text-ink-soft transition-colors hover:border-ink hover:bg-chili-soft hover:text-ink"
                      >
                        Put on hold
                      </button>
                    </>
                  )}
                  {item.status === "processing" && (
                    <>
                      <button
                        type="button"
                        onClick={() => markPaid(item)}
                        className="inline-flex h-10 items-center gap-2 rounded-full border-2 border-ink bg-leaf px-4 font-display text-xs font-extrabold text-cream transition-colors hover:bg-ink"
                      >
                        <CheckCircle className="h-4 w-4" />
                        Mark as paid
                      </button>
                      <button
                        type="button"
                        onClick={() => hold(item)}
                        className="inline-flex h-10 items-center rounded-full border-2 border-ink/20 bg-paper px-4 font-display text-xs font-extrabold text-ink-soft transition-colors hover:border-ink hover:bg-chili-soft hover:text-ink"
                      >
                        Put on hold
                      </button>
                    </>
                  )}
                  {item.status === "on_hold" && (
                    <button
                      type="button"
                      onClick={() => release(item)}
                      className="inline-flex h-10 items-center gap-2 rounded-full border-2 border-ink bg-saffron px-4 font-display text-xs font-extrabold text-ink transition-colors hover:bg-paper"
                    >
                      <ArrowRight className="h-4 w-4" />
                      Release hold
                    </button>
                  )}
                  {item.status === "paid" && (
                    <button
                      type="button"
                      onClick={() => setReceiptId(item.id)}
                      className="inline-flex h-10 items-center gap-2 rounded-full border-2 border-ink bg-paper px-4 font-display text-xs font-extrabold text-ink transition-colors hover:bg-saffron"
                    >
                      <Receipt className="h-4 w-4" />
                      View receipt
                    </button>
                  )}
                  <span className="ml-auto inline-flex items-center gap-1.5 text-[0.65rem] font-bold text-ink-soft">
                    <ShieldCheck className="h-3.5 w-3.5 text-leaf" />
                    KYC verified · payout to {item.method.split(" ")[0]}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {/* Receipt modal */}
      <Modal
        open={receipt !== null}
        onClose={() => setReceiptId(null)}
        eyebrow="Payout receipt"
        title={receipt ? `${receipt.partner} · ${receipt.period}` : ""}
        description={
          receipt
            ? `Reference ${receipt.reference ?? "—"} · ${receipt.method}`
            : undefined
        }
        size="sm"
        footer={
          receipt ? (
            <>
              <button
                type="button"
                onClick={() => setReceiptId(null)}
                className="inline-flex h-11 items-center rounded-full border-2 border-ink bg-paper px-5 font-display text-sm font-extrabold text-ink transition-colors hover:bg-cream-deep"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  setReceiptId(null);
                  window.print();
                }}
                className="inline-flex h-11 items-center gap-2 rounded-full border-2 border-ink bg-saffron px-5 font-display text-sm font-extrabold text-ink shadow-pop-sm transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none"
              >
                <Download className="h-4 w-4" />
                Print / save PDF
              </button>
            </>
          ) : null
        }
      >
        {receipt && (
          <div>
            <div className="rounded-2xl border-2 border-dashed border-ink bg-cream p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[0.6rem] font-extrabold uppercase tracking-[0.14em] text-ink-soft">
                    Paid to
                  </p>
                  <p className="mt-0.5 font-display text-lg font-extrabold">
                    {receipt.partner}
                  </p>
                  <p className="text-xs font-semibold text-ink-soft">
                    {receipt.area}, Karachi
                  </p>
                </div>
                <Pill tone="leaf">
                  <CheckCircle className="h-3.5 w-3.5" />
                  Paid
                </Pill>
              </div>
              <div className="my-4 border-t-2 border-dashed border-ink/15" />
              <dl className="space-y-2.5 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-soft">Orders in batch</dt>
                  <dd className="font-bold">{receipt.orders}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-soft">Gross sales</dt>
                  <dd className="font-bold">Rs {formatRs(receipt.gross)}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-soft">Platform commission (15%)</dt>
                  <dd className="font-bold text-chili">
                    −Rs {formatRs(receipt.commission)}
                  </dd>
                </div>
                <div className="flex justify-between gap-3 border-t-2 border-dashed border-ink/15 pt-2.5">
                  <dt className="font-extrabold">Net transfer</dt>
                  <dd className="font-display text-xl font-extrabold">
                    Rs {formatRs(receipt.net)}
                  </dd>
                </div>
              </dl>
              <div className="mt-4 flex items-center gap-2 rounded-xl bg-leaf-tint px-3 py-2 text-[0.68rem] font-bold text-leaf-deep">
                <Clock className="h-3.5 w-3.5 shrink-0" />
                Transferred {receipt.requestedAt} · {receipt.method}
              </div>
            </div>
            <p className="mt-3 text-center text-[0.68rem] font-semibold text-ink-soft">
              Bachat Bites (Pvt) Ltd · Karachi, Pakistan · Settlement receipt
            </p>
          </div>
        )}
      </Modal>

      {toast && (
        <Toast message={toast} tone="good" onClose={() => setToast(null)} />
      )}
    </div>
  );
}
