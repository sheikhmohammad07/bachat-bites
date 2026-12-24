"use client";

import { useMemo, useState } from "react";
import {
  ArrowRight,
  Check,
  Clock,
  Download,
  Leaf,
  Mail,
  ShieldCheck,
  Sparkle,
  TrendingUp,
  Wallet,
} from "@/components/icons";
import {
  EmptyState,
  FilterTabs,
  Modal,
  PageIntro,
  Pill,
  StatCard,
  Toast,
  cn,
} from "@/components/dashboard-ui";
import { formatRs } from "@/lib/data";
import { apiRequest } from "@/lib/api-client";
import { downloadCsv } from "@/lib/csv";
import type { PartnerPayout, PartnerWorkspace } from "@/lib/restaurant-data";

type PayoutFilter = "all" | "paid" | "processing";

const statusMeta: Record<
  PartnerPayout["status"],
  { label: string; tone: "leaf" | "saffron" | "chili-soft" }
> = {
  paid: { label: "Paid", tone: "leaf" },
  processing: { label: "Processing", tone: "saffron" },
  on_hold: { label: "On hold", tone: "chili-soft" },
};

type PayoutToast = { message: string; tone: "good" | "warn" };

export function RestaurantPayouts({
  initialPayouts,
  initialWorkspace,
}: {
  initialPayouts: PartnerPayout[];
  initialWorkspace: PartnerWorkspace;
}) {
  const [workspace, setWorkspace] = useState(initialWorkspace);
  const [payouts, setPayouts] = useState<PartnerPayout[]>(initialPayouts);
  const [filter, setFilter] = useState<PayoutFilter>("all");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [toast, setToast] = useState<PayoutToast | null>(null);
  const [busy, setBusy] = useState(false);
  const balance = workspace.availableBalance;

  const counts = useMemo(
    () => ({
      all: payouts.length,
      paid: payouts.filter((payout) => payout.status === "paid").length,
      processing: payouts.filter((payout) => payout.status === "processing")
        .length,
    }),
    [payouts],
  );

  const filtered = payouts.filter(
    (payout) => filter === "all" || payout.status === filter,
  );

  const settledRecently = payouts
    .filter((payout) => payout.status === "paid" || payout.status === "processing")
    .reduce((sum, payout) => sum + payout.net, 0);

  const withdraw = async () => {
    if (balance <= 0 || busy) return;
    const amount = balance;
    const bankLabel = `${workspace.payoutAccount.bank} •••• ${workspace.payoutAccount.last4}`;
    setBusy(true);
    try {
      const data = await apiRequest<{
        ok: true;
        workspace: PartnerWorkspace;
        payouts: PartnerPayout[];
      }>("/api/partner/payouts", { method: "POST" });
      setWorkspace(data.workspace);
      setPayouts(data.payouts);
      setConfirmOpen(false);
      setFilter("all");
      setToast({
        message: `Rs ${formatRs(amount)} withdrawal initiated — on its way to ${bankLabel}.`,
        tone: "good",
      });
    } catch (error) {
      setToast({
        message:
          error instanceof Error
            ? error.message
            : "Could not request that payout. Please try again.",
        tone: "warn",
      });
    } finally {
      setBusy(false);
    }
  };

  const exportStatement = () => {
    const rows: Array<Array<string | number>> = [
      [
        "Date",
        "Reference",
        "Method",
        "Orders",
        "Gross (Rs)",
        "Commission (Rs)",
        "Net (Rs)",
        "Status",
      ],
      ...payouts.map((payout) => [
        payout.date,
        payout.reference,
        payout.method,
        payout.orders,
        payout.gross,
        payout.commission,
        payout.net,
        payout.status,
      ]),
    ];
    downloadCsv(
      `bachat-bites-statement-${workspace.initials.toLowerCase()}.csv`,
      rows,
    );
    setToast({ message: "Statement downloaded as CSV.", tone: "good" });
  };

  const tabs = [
    { id: "all", label: "All payouts", count: counts.all },
    { id: "paid", label: "Paid", count: counts.paid, tone: "leaf" as const },
    {
      id: "processing",
      label: "Processing",
      count: counts.processing,
      tone: "saffron" as const,
    },
  ];

  return (
    <div className="space-y-6">
      <PageIntro
        eyebrow="Payouts"
        eyebrowIcon={Wallet}
        title={
          <>
            Your money,{" "}
            <span className="font-serif text-[1.08em] font-medium italic text-leaf">
              settled daily.
            </span>
          </>
        }
        description={`Every sale is settled to your ${workspace.payoutAccount.bank} account within one working day. No listing fees — we only take a small commission when a box actually sells.`}
        actions={
          <>
            <button
              type="button"
              onClick={exportStatement}
              disabled={payouts.length === 0}
              className="inline-flex h-11 items-center gap-2 rounded-full border-2 border-ink bg-paper px-4 font-display text-sm font-extrabold text-ink transition-colors hover:bg-saffron"
            >
              <Download className="h-4 w-4" />
              Download statement
            </button>
            <button
              type="button"
              disabled={balance <= 0}
              onClick={() => setConfirmOpen(true)}
              className="inline-flex h-11 items-center gap-2 rounded-full border-2 border-ink bg-ink px-5 font-display text-sm font-extrabold text-cream shadow-pop-sm transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:bg-leaf hover:shadow-none disabled:cursor-not-allowed disabled:bg-ink/40 disabled:text-cream/60 disabled:shadow-none disabled:hover:translate-x-0 disabled:hover:translate-y-0"
            >
              <Wallet className="h-4 w-4" />
              {balance > 0 ? `Withdraw Rs ${formatRs(balance)}` : "Withdrawal in progress"}
            </button>
          </>
        }
      />

      <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Available to withdraw"
          value={`Rs ${formatRs(balance)}`}
          trend={balance > 0 ? "Ready now" : "Requested"}
          note={balance > 0 ? "Settles automatically tomorrow" : "Arriving within 2 hours"}
          icon={Wallet}
          tint="ink"
        />
        <StatCard
          label="Pending clearance"
          value={`Rs ${formatRs(workspace.pendingClearance)}`}
          trend="Clears 10:00 AM"
          note="online card payments"
          icon={Clock}
          tint="paper"
        />
        <StatCard
          label="Settled recently"
          value={`Rs ${formatRs(settledRecently)}`}
          trend="Last 6 settlements"
          note="after 15% commission"
          icon={TrendingUp}
          tint="leaf"
        />
        <StatCard
          label="Lifetime recovered"
          value={`Rs ${formatRs(workspace.lifetimeRecovered)}`}
          trend="+38% this month"
          note="since joining Aug 2026"
          icon={Leaf}
          tint="saffron"
        />
      </dl>

      {/* Next payout banner */}
      <section className="relative overflow-hidden rounded-[1.75rem] border-2 border-ink bg-saffron p-6 shadow-pop sm:p-7">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full border-[22px] border-ink/10"
        />
        <div
          aria-hidden="true"
          className="dot-grid pointer-events-none absolute inset-0 opacity-25 [mask-image:linear-gradient(to_left,black,transparent)]"
        />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <p className="eyebrow text-ink/70">
              <Sparkle className="h-4 w-4" />
              Next automatic payout
            </p>
            <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
              {balance > 0
                ? `Rs ${formatRs(balance)} lands tomorrow at 11:00 AM.`
                : `Rs ${formatRs(payouts[0]?.net ?? 0)} is on its way to your bank.`}
            </h2>
            <p className="mt-2 text-sm font-semibold leading-relaxed text-ink/75">
              {balance > 0
                ? `Want it sooner? Early withdrawal reaches your ${workspace.payoutAccount.bank} account within 2 hours — free while Bachat Bites is in preview.`
                : `Early withdrawal requested just now. You’ll get an SMS from ${workspace.payoutAccount.bank} once the transfer clears — usually within 2 hours.`}
            </p>
          </div>
          <div className="flex shrink-0 flex-col gap-2 sm:flex-row lg:flex-col">
            {balance > 0 ? (
              <button
                type="button"
                onClick={() => setConfirmOpen(true)}
                className="group inline-flex h-12 items-center justify-center gap-2 rounded-full border-2 border-ink bg-ink px-6 font-display text-sm font-extrabold text-cream shadow-[3px_3px_0_0_#fbf5e9] transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none"
              >
                Withdraw early
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>
            ) : (
              <span className="inline-flex h-12 items-center justify-center gap-2 rounded-full border-2 border-ink bg-leaf px-6 font-display text-sm font-extrabold text-cream">
                <Check className="h-4 w-4" strokeWidth={2.8} />
                Withdrawal requested
              </span>
            )}
            <span className="inline-flex h-11 items-center justify-center gap-2 rounded-full border-2 border-ink/20 bg-paper/70 px-5 text-xs font-extrabold text-ink">
              <ShieldCheck className="h-4 w-4 text-leaf" />
              {workspace.payoutAccount.bank} ••••{" "}
              {workspace.payoutAccount.last4}
            </span>
          </div>
        </div>
      </section>

      <div className="grid gap-5 xl:grid-cols-[1.45fr_0.85fr]">
        {/* History */}
        <section>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-xl font-extrabold tracking-tight">
                Payout history
              </h2>
              <p className="text-xs font-semibold text-ink-soft">
                Every settlement, commission and reference in one place.
              </p>
            </div>
            <FilterTabs
              tabs={tabs}
              value={filter}
              onChange={(id) => setFilter(id as PayoutFilter)}
              ariaLabel="Filter payout history"
            />
          </div>

          {filtered.length === 0 ? (
            <div className="mt-4">
              <EmptyState
                icon={Wallet}
                title="Nothing here yet"
                body="Payouts will show up as soon as your first boxes are collected."
                action={
                  <button
                    type="button"
                    onClick={() => setFilter("all")}
                    className="inline-flex h-10 items-center rounded-full border-2 border-ink bg-paper px-4 font-display text-xs font-extrabold transition-colors hover:bg-saffron"
                  >
                    Show all payouts
                  </button>
                }
              />
            </div>
          ) : (
            <ul className="mt-4 space-y-3">
              {filtered.map((payout) => {
                const meta = statusMeta[payout.status];
                return (
                  <li
                    key={payout.id}
                    className="animate-rise rounded-[1.4rem] border-2 border-ink bg-paper p-4 shadow-pop-sm sm:p-5"
                  >
                    <div className="grid gap-3 sm:grid-cols-[1.4fr_0.55fr_0.7fr_0.75fr_0.8fr_auto] sm:items-center sm:gap-2">
                      <div className="min-w-0">
                        <p className="font-display text-sm font-extrabold">
                          {payout.date}
                        </p>
                        <p className="mt-0.5 truncate text-[0.68rem] font-semibold text-ink-soft">
                          {payout.reference} · {payout.method}
                        </p>
                      </div>
                      <div>
                        <p className="text-[0.6rem] font-extrabold uppercase tracking-wider text-ink-soft sm:hidden">
                          Orders
                        </p>
                        <p className="text-xs font-bold">{payout.orders} orders</p>
                      </div>
                      <div>
                        <p className="text-[0.6rem] font-extrabold uppercase tracking-wider text-ink-soft sm:hidden">
                          Gross
                        </p>
                        <p className="text-xs font-bold">
                          Rs {formatRs(payout.gross)}
                        </p>
                      </div>
                      <div>
                        <p className="text-[0.6rem] font-extrabold uppercase tracking-wider text-ink-soft sm:hidden">
                          Commission
                        </p>
                        <p className="text-xs font-bold text-chili">
                          −Rs {formatRs(payout.commission)}
                        </p>
                      </div>
                      <div>
                        <p className="text-[0.6rem] font-extrabold uppercase tracking-wider text-ink-soft sm:hidden">
                          You received
                        </p>
                        <p className="font-display text-base font-extrabold">
                          Rs {formatRs(payout.net)}
                        </p>
                      </div>
                      <div className="sm:justify-self-end">
                        <Pill tone={meta.tone}>{meta.label}</Pill>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          <p className="mt-4 flex items-start gap-2 rounded-2xl border-2 border-ink/10 bg-cream px-4 py-3 text-xs font-semibold leading-relaxed text-ink-soft">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-leaf" />
            Commission is 15% of the selling price — never on the original menu
            price. Refunds and cancellations are reversed automatically before
            payout.
          </p>
        </section>

        {/* Side column */}
        <div className="space-y-5">
          <section className="rounded-[1.75rem] border-2 border-ink bg-paper p-5 shadow-pop-sm sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="eyebrow text-leaf">
                  <Wallet className="h-4 w-4" />
                  Payout account
                </p>
                <h2 className="mt-2 font-display text-xl font-extrabold tracking-tight">
                  {workspace.payoutAccount.bank}
                </h2>
              </div>
              <Pill tone="leaf-soft">
                <Check className="h-3.5 w-3.5" strokeWidth={2.8} />
                Verified
              </Pill>
            </div>
            <dl className="mt-4 space-y-2.5 rounded-2xl border-2 border-ink/10 bg-cream p-4 text-xs">
              <div className="flex justify-between gap-3">
                <dt className="font-semibold text-ink-soft">Account title</dt>
                <dd className="text-right font-extrabold">
                  {workspace.payoutAccount.title}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="font-semibold text-ink-soft">Account</dt>
                <dd className="font-extrabold">
                  •••• {workspace.payoutAccount.last4}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="font-semibold text-ink-soft">IBAN</dt>
                <dd className="font-mono text-[0.68rem] font-bold">
                  {workspace.payoutAccount.iban}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="font-semibold text-ink-soft">Schedule</dt>
                <dd className="text-right font-extrabold">
                  {workspace.payoutAccount.schedule}
                </dd>
              </div>
            </dl>
            <p className="mt-3 text-[0.68rem] font-semibold leading-relaxed text-ink-soft">
              To change your bank account, email{" "}
              <a
                href="mailto:partners@bachatbites.pk"
                className="font-extrabold text-leaf underline decoration-saffron decoration-2 underline-offset-2"
              >
                partners@bachatbites.pk
              </a>{" "}
              — changes need one-time re-verification.
            </p>
          </section>

          <section className="rounded-[1.75rem] border-2 border-ink bg-ink p-5 text-cream shadow-pop-sm sm:p-6">
            <p className="eyebrow text-saffron">
              <TrendingUp className="h-4 w-4" />
              Simple pricing
            </p>
            <h2 className="mt-2 font-display text-xl font-extrabold tracking-tight">
              You keep 85% of every box.
            </h2>
            <p className="mt-1.5 text-xs font-semibold leading-relaxed text-cream/60">
              Example: a box sold at Rs. 500
            </p>
            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-cream/70">Foodie pays</dt>
                <dd className="font-display font-extrabold">Rs. 500</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-cream/70">Bachat Bites commission (15%)</dt>
                <dd className="font-bold text-saffron">−Rs. 75</dd>
              </div>
              <div className="border-t-2 border-dashed border-cream/15 pt-2.5">
                <div className="flex items-center justify-between gap-3">
                  <dt className="font-bold">You receive</dt>
                  <dd className="font-display text-xl font-extrabold text-saffron">
                    Rs. 425
                  </dd>
                </div>
              </div>
            </dl>
            <div className="mt-4 flex h-3 overflow-hidden rounded-full border-2 border-cream/20">
              <span className="block w-[85%] bg-leaf" />
              <span className="block w-[15%] bg-saffron" />
            </div>
            <p className="mt-2 text-[0.68rem] font-semibold text-cream/50">
              85% yours · 15% platform
            </p>
          </section>

          <section className="rounded-[1.75rem] border-2 border-ink bg-paper p-5 shadow-pop-sm sm:p-6">
            <p className="eyebrow text-leaf">
              <Clock className="h-4 w-4" />
              How payouts work
            </p>
            <ol className="mt-4 space-y-3">
              {[
                {
                  title: "Foodie collects the box",
                  body: "The sale is marked complete and added to today’s batch.",
                },
                {
                  title: "Commission is deducted",
                  body: "15% platform fee comes off automatically — no invoices.",
                },
                {
                  title: "Next working day, 11 AM",
                  body: "Your net payout lands in your verified bank account.",
                },
              ].map((step, index) => (
                <li key={step.title} className="flex gap-3">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 border-ink bg-saffron font-display text-[0.65rem] font-extrabold">
                    {index + 1}
                  </span>
                  <div>
                    <p className="text-sm font-extrabold">{step.title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-ink-soft">
                      {step.body}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
            <a
              href="mailto:partners@bachatbites.pk?subject=Payout%20question"
              className="mt-5 inline-flex h-10 w-full items-center justify-center gap-2 rounded-full border-2 border-ink bg-cream px-4 font-display text-xs font-extrabold text-ink transition-colors hover:bg-saffron"
            >
              <Mail className="h-4 w-4" />
              Ask the finance team
            </a>
          </section>
        </div>
      </div>

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        eyebrow="Early withdrawal"
        title="Send payout now?"
        description="Requests usually arrive in under 2 hours during banking hours."
        size="sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => setConfirmOpen(false)}
              className="inline-flex h-11 items-center rounded-full border-2 border-ink bg-paper px-5 font-display text-sm font-extrabold text-ink transition-colors hover:bg-cream-deep"
            >
              Not now
            </button>
            <button
              type="button"
              onClick={() => void withdraw()}
              disabled={busy}
              className="inline-flex h-11 items-center gap-2 rounded-full border-2 border-ink bg-saffron px-5 font-display text-sm font-extrabold text-ink shadow-pop-sm transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none disabled:opacity-50"
            >
              <Wallet className="h-4 w-4" />
              Withdraw Rs {formatRs(balance)}
            </button>
          </>
        }
      >
        <dl className="space-y-2.5 rounded-2xl border-2 border-ink/10 bg-cream p-4 text-sm">
          <div className="flex justify-between gap-3">
            <dt className="font-semibold text-ink-soft">Amount</dt>
            <dd className="font-display text-lg font-extrabold">
              Rs {formatRs(balance)}
            </dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="font-semibold text-ink-soft">To</dt>
            <dd className="text-right font-extrabold">
              {workspace.payoutAccount.bank} ••••{" "}
              {workspace.payoutAccount.last4}
            </dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="font-semibold text-ink-soft">Early fee</dt>
            <dd className={cn("font-extrabold text-leaf")}>Rs. 0</dd>
          </div>
          <div className="flex justify-between gap-3 border-t-2 border-dashed border-ink/15 pt-2.5">
            <dt className="font-semibold text-ink-soft">You’ll receive</dt>
            <dd className="font-display text-lg font-extrabold">
              Rs {formatRs(balance)}
            </dd>
          </div>
        </dl>
        <p className="mt-3 text-xs font-semibold leading-relaxed text-ink-soft">
          Withdrawals are logged in your payout history instantly and appear on
          the admin settlement ledger with a bank reference once processed.
        </p>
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
