"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Check,
  Heart,
  Leaf,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Star,
  TrendingUp,
  Users,
  Wallet,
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
import { downloadCsv } from "@/lib/csv";
import { adminCustomerAction } from "@/app/actions/admin";
import type {
  AdminCustomer,
  CustomerStatus,
} from "@/lib/admin-data";
import type { CustomerAction } from "@/lib/server/admin";

const statusMeta: Record<CustomerStatus, { label: string; tone: PillTone }> = {
  active: { label: "Active", tone: "leaf" },
  new: { label: "New", tone: "saffron" },
  "at-risk": { label: "At risk", tone: "chili-soft" },
  blocked: { label: "Blocked", tone: "chili" },
};

type TabId = "all" | CustomerStatus;

export function AdminCustomers({
  initialCustomers,
}: {
  initialCustomers: AdminCustomer[];
}) {
  const router = useRouter();
  const [customers, setCustomers] =
    useState<AdminCustomer[]>(initialCustomers);
  const [tab, setTab] = useState<TabId>("all");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [creditedIds, setCreditedIds] = useState<string[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const counts = useMemo(
    () => ({
      all: customers.length,
      active: customers.filter((item) => item.status === "active").length,
      new: customers.filter((item) => item.status === "new").length,
      "at-risk": customers.filter((item) => item.status === "at-risk").length,
      blocked: customers.filter((item) => item.status === "blocked").length,
    }),
    [customers],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return customers.filter((customer) => {
      const matchesTab = tab === "all" || customer.status === tab;
      const matchesQuery =
        q === "" ||
        customer.name.toLowerCase().includes(q) ||
        customer.phone.toLowerCase().includes(q) ||
        customer.email.toLowerCase().includes(q) ||
        customer.area.toLowerCase().includes(q) ||
        customer.favouriteKitchen.toLowerCase().includes(q);
      return matchesTab && matchesQuery;
    });
  }, [customers, tab, query]);

  const selected =
    customers.find((customer) => customer.id === selectedId) ?? null;

  const setStatus = async (customer: AdminCustomer, status: CustomerStatus) => {
    if (busy) return;
    const action: CustomerAction = status === "blocked" ? "block" : "unblock";
    setBusy(true);
    try {
      const result = await adminCustomerAction(customer.id, action);
      if (!result.ok) {
        setToast(result.error);
        return;
      }
      setCustomers(result.data);
      setSelectedId(null);
      router.refresh();
      setToast(
        status === "blocked"
          ? `${customer.name} blocked — they can’t reserve boxes until unblocked.`
          : `${customer.name} unblocked and can rescue boxes again.`,
      );
    } finally {
      setBusy(false);
    }
  };

  const sendCredit = async (customer: AdminCustomer) => {
    if (busy) return;
    setBusy(true);
    try {
      const result = await adminCustomerAction(customer.id, "credit");
      if (!result.ok) {
        setToast(result.error);
        return;
      }
      setCustomers(result.data);
      setCreditedIds((prev) =>
        prev.includes(customer.id) ? prev : [...prev, customer.id],
      );
      router.refresh();
      setToast(`Rs 200 goodwill credit added to ${customer.name}’s wallet.`);
    } finally {
      setBusy(false);
    }
  };

  const exportFoodies = () => {
    downloadCsv("bachat-bites-foodies.csv", [
      [
        "Name",
        "Email",
        "Phone",
        "Area",
        "Status",
        "Orders",
        "Meals",
        "Saved (Rs)",
        "Joined",
        "Last order",
        "Favourite kitchen",
      ],
      ...customers.map((customer) => [
        customer.name,
        customer.email,
        customer.phone,
        customer.area,
        customer.status,
        customer.orders,
        customer.meals,
        customer.saved,
        customer.joined,
        customer.lastOrder,
        customer.favouriteKitchen,
      ]),
    ]);
    setToast(`Exported ${customers.length} foodies to CSV.`);
  };

  const totalSaved = customers.reduce((sum, item) => sum + item.saved, 0);
  const totalOrders = customers.reduce((sum, item) => sum + item.orders, 0);
  const totalMeals = customers.reduce((sum, item) => sum + item.meals, 0);
  const avgRescues =
    customers.length === 0 ? 0 : totalOrders / customers.length;
  const areasCount = new Set(customers.map((item) => item.area)).size;

  const tabs = [
    { id: "all", label: "All foodies", count: counts.all },
    { id: "active", label: "Active", count: counts.active, tone: "leaf" as const },
    { id: "new", label: "New", count: counts.new, tone: "saffron" as const },
    {
      id: "at-risk",
      label: "At risk",
      count: counts["at-risk"],
      tone: "chili" as const,
    },
    { id: "blocked", label: "Blocked", count: counts.blocked, tone: "chili" as const },
  ];

  return (
    <div className="space-y-6">
      <PageIntro
        eyebrow="Customers"
        eyebrowIcon={Users}
        title={
          <>
            The foodies behind{" "}
            <span className="font-serif text-[1.08em] font-medium italic text-leaf">
              every rescue.
            </span>
          </>
        }
        description="Know who’s rescuing, who’s drifting away and who needs a nudge. Search foodies, review their history and step in on blocked accounts."
        actions={
          <button
            type="button"
            onClick={exportFoodies}
            className="inline-flex h-11 items-center gap-2 rounded-full border-2 border-ink bg-paper px-4 font-display text-sm font-extrabold text-ink transition-colors hover:bg-saffron"
          >
            <Users className="h-4 w-4" />
            Export foodies
          </button>
        }
      />

      <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total foodies"
          value={customers.length}
          trend={`${counts.new} new`}
          note={`across ${areasCount} ${areasCount === 1 ? "neighbourhood" : "neighbourhoods"}`}
          icon={Users}
          tint="saffron"
        />
        <StatCard
          label="Rescues per foodie"
          value={avgRescues.toFixed(1)}
          trend={`${totalOrders} rescues logged`}
          note="all-time average"
          icon={TrendingUp}
          tint="paper"
        />
        <StatCard
          label="At-risk foodies"
          value={counts["at-risk"]}
          trend="Flagged by account status"
          trendTone="chili"
          note="win-back candidates"
          icon={AlertTriangle}
          tint="chili"
        />
        <StatCard
          label="Foodie savings"
          value={`Rs ${formatRs(totalSaved)}`}
          trend={
            customers.length > 0
              ? `Rs ${formatRs(Math.round(totalSaved / customers.length))} average`
              : "No savings yet"
          }
          note="vs. menu prices"
          icon={Wallet}
          tint="ink"
        />
      </dl>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <FilterTabs
          tabs={tabs}
          value={tab}
          onChange={(id) => setTab(id as TabId)}
          ariaLabel="Filter customers by status"
        />
        <SearchField
          value={query}
          onChange={setQuery}
          placeholder="Search name, phone, area…"
          ariaLabel="Search customers"
          className="w-full lg:w-72"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-ink-soft">
        <p>
          Showing{" "}
          <span className="font-extrabold text-ink">{filtered.length}</span> of{" "}
          {customers.length} foodies in this directory.
        </p>
        <p>
          Loaded foodies rescued{" "}
          <span className="font-extrabold text-leaf">{totalMeals} meals</span>{" "}
          and saved{" "}
          <span className="font-extrabold text-leaf">
            Rs {formatRs(totalSaved)}
          </span>
          .
        </p>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No foodies found"
          body="Try clearing the search or choosing another status tab to see the full customer directory."
          action={
            <button
              type="button"
              onClick={() => {
                setTab("all");
                setQuery("");
              }}
              className="inline-flex h-10 items-center rounded-full border-2 border-ink bg-paper px-4 font-display text-xs font-extrabold transition-colors hover:bg-saffron"
            >
              Clear filters
            </button>
          }
        />
      ) : (
        <ul className="space-y-3">
          {filtered.map((customer) => {
            const meta = statusMeta[customer.status];
            return (
              <li
                key={customer.id}
                className="animate-rise rounded-[1.5rem] border-2 border-ink bg-paper p-4 shadow-pop-sm transition-shadow hover:shadow-pop sm:p-5"
              >
                <div className="grid gap-4 md:grid-cols-[1.4fr_1.15fr_auto] md:items-center">
                  <div className="flex min-w-0 items-start gap-3.5">
                    <Avatar
                      initials={customer.initials}
                      tint={customer.tint}
                      size="h-12 w-12 text-sm"
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-display text-lg font-extrabold leading-tight tracking-tight">
                          {customer.name}
                        </h2>
                        <Pill tone={meta.tone}>{meta.label}</Pill>
                      </div>
                      <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[0.68rem] font-semibold text-ink-soft">
                        <span className="inline-flex items-center gap-1">
                          <Phone className="h-3 w-3" />
                          {customer.phone}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3 w-3 text-leaf" />
                          {customer.area}
                        </span>
                      </p>
                      <p className="mt-0.5 truncate text-[0.68rem] font-semibold text-ink-soft">
                        Last rescue: {customer.lastOrder} · loves{" "}
                        {customer.favouriteKitchen}
                      </p>
                    </div>
                  </div>

                  <dl className="grid grid-cols-3 gap-2">
                    <div className="rounded-xl border-2 border-ink/10 bg-cream px-2.5 py-2">
                      <dt className="text-[0.58rem] font-extrabold uppercase tracking-wider text-ink-soft">
                        Orders
                      </dt>
                      <dd className="mt-0.5 font-display text-base font-extrabold leading-none">
                        {customer.orders}
                      </dd>
                    </div>
                    <div className="rounded-xl border-2 border-ink/10 bg-cream px-2.5 py-2">
                      <dt className="text-[0.58rem] font-extrabold uppercase tracking-wider text-ink-soft">
                        Meals
                      </dt>
                      <dd className="mt-0.5 font-display text-base font-extrabold leading-none">
                        {customer.meals}
                      </dd>
                    </div>
                    <div className="rounded-xl border-2 border-ink/10 bg-cream px-2.5 py-2">
                      <dt className="text-[0.58rem] font-extrabold uppercase tracking-wider text-ink-soft">
                        Saved
                      </dt>
                      <dd className="mt-0.5 font-display text-sm font-extrabold leading-none">
                        Rs {formatRs(customer.saved)}
                      </dd>
                    </div>
                  </dl>

                  <button
                    type="button"
                    onClick={() => setSelectedId(customer.id)}
                    className="inline-flex h-10 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-paper px-4 font-display text-xs font-extrabold text-ink transition-colors hover:bg-saffron"
                  >
                    View profile
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {/* Customer profile modal */}
      <Modal
        open={selected !== null}
        onClose={() => setSelectedId(null)}
        eyebrow="Foodie profile"
        title={
          selected ? (
            <span className="flex flex-wrap items-center gap-3">
              {selected.name}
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
            ? `${selected.area}, Karachi · joined ${selected.joined}`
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
              {selected.status === "blocked" ? (
                <button
                  type="button"
                  onClick={() => setStatus(selected, "active")}
                  className="inline-flex h-11 items-center gap-2 rounded-full border-2 border-ink bg-leaf px-5 font-display text-sm font-extrabold text-cream shadow-pop-sm transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none"
                >
                  <Check className="h-4 w-4" strokeWidth={2.8} />
                  Unblock foodie
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => sendCredit(selected)}
                    disabled={creditedIds.includes(selected.id)}
                    className="inline-flex h-11 items-center gap-2 rounded-full border-2 border-ink bg-paper px-5 font-display text-sm font-extrabold text-ink transition-colors hover:bg-saffron disabled:cursor-default disabled:bg-leaf-tint disabled:text-leaf-deep"
                  >
                    {creditedIds.includes(selected.id) ? (
                      <>
                        <Check className="h-4 w-4" strokeWidth={2.8} />
                        Rs 200 credit sent
                      </>
                    ) : (
                      <>
                        <Wallet className="h-4 w-4" />
                        Send Rs 200 credit
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setStatus(selected, "blocked")}
                    className="inline-flex h-11 items-center gap-2 rounded-full border-2 border-ink bg-chili px-5 font-display text-sm font-extrabold text-cream transition-colors hover:bg-ink"
                  >
                    <AlertTriangle className="h-4 w-4" />
                    Block foodie
                  </button>
                </>
              )}
            </>
          ) : null
        }
      >
        {selected && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-4 rounded-2xl border-2 border-ink/10 bg-cream p-4">
              <Avatar
                initials={selected.initials}
                tint={selected.tint}
                size="h-14 w-14 text-base"
              />
              <div className="min-w-0 flex-1 space-y-1 text-xs font-semibold text-ink-soft">
                <a
                  href={`tel:${selected.phone.replace(/\s/g, "")}`}
                  className="flex items-center gap-2 transition-colors hover:text-leaf"
                >
                  <Phone className="h-3.5 w-3.5 text-leaf" />
                  {selected.phone}
                </a>
                <a
                  href={`mailto:${selected.email}`}
                  className="flex items-center gap-2 transition-colors hover:text-leaf"
                >
                  <Mail className="h-3.5 w-3.5 text-leaf" />
                  {selected.email}
                </a>
                <p className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 text-leaf" />
                  {selected.area}, Karachi
                </p>
              </div>
            </div>

            <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-2xl border-2 border-ink/10 bg-cream px-3.5 py-3">
                <dt className="text-[0.6rem] font-extrabold uppercase tracking-wider text-ink-soft">
                  Rescues
                </dt>
                <dd className="mt-1 font-display text-xl font-extrabold leading-none">
                  {selected.orders}
                </dd>
              </div>
              <div className="rounded-2xl border-2 border-ink/10 bg-cream px-3.5 py-3">
                <dt className="text-[0.6rem] font-extrabold uppercase tracking-wider text-ink-soft">
                  Meals rescued
                </dt>
                <dd className="mt-1 font-display text-xl font-extrabold leading-none">
                  {selected.meals}
                </dd>
              </div>
              <div className="rounded-2xl border-2 border-ink/10 bg-cream px-3.5 py-3">
                <dt className="text-[0.6rem] font-extrabold uppercase tracking-wider text-ink-soft">
                  Saved vs. menu
                </dt>
                <dd className="mt-1 font-display text-lg font-extrabold leading-none">
                  Rs {formatRs(selected.saved)}
                </dd>
              </div>
              <div className="rounded-2xl border-2 border-ink/10 bg-cream px-3.5 py-3">
                <dt className="text-[0.6rem] font-extrabold uppercase tracking-wider text-ink-soft">
                  Joined
                </dt>
                <dd className="mt-1 text-sm font-extrabold">{selected.joined}</dd>
              </div>
            </dl>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border-2 border-ink/10 bg-cream p-4">
                <p className="flex items-center gap-2 text-[0.62rem] font-extrabold uppercase tracking-[0.12em] text-ink-soft">
                  <Heart className="h-3.5 w-3.5 text-chili" />
                  Favourite kitchen
                </p>
                <p className="mt-1.5 font-display text-base font-extrabold">
                  {selected.favouriteKitchen}
                </p>
                <p className="mt-0.5 flex items-center gap-1 text-xs font-semibold text-ink-soft">
                  <Star className="h-3.5 w-3.5 fill-saffron text-ink" />
                  Ordered recently · {selected.lastOrder}
                </p>
              </div>
              <div className="rounded-2xl border-2 border-ink/10 bg-cream p-4">
                <p className="flex items-center gap-2 text-[0.62rem] font-extrabold uppercase tracking-[0.12em] text-ink-soft">
                  <Leaf className="h-3.5 w-3.5 text-leaf" />
                  Impact snapshot
                </p>
                <p className="mt-1.5 text-xs font-semibold leading-relaxed text-ink-soft">
                  About{" "}
                  <span className="font-extrabold text-ink">
                    {(selected.meals * 0.8).toFixed(1)} kg
                  </span>{" "}
                  of food kept out of the bin — roughly{" "}
                  <span className="font-extrabold text-ink">
                    {(selected.meals * 2).toFixed(1)} kg CO₂e
                  </span>{" "}
                  avoided.
                </p>
              </div>
            </div>

            {selected.notes && (
              <p className="flex items-start gap-2.5 rounded-2xl border-2 border-ink bg-saffron-soft px-4 py-3 text-xs font-semibold leading-relaxed text-ink">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                {selected.notes}
              </p>
            )}

            <p className="flex items-start gap-2 rounded-2xl border-2 border-ink/10 bg-leaf-tint px-4 py-3 text-xs font-semibold leading-relaxed text-leaf-deep">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
              Account changes apply immediately. Blocking signs the foodie out
              of all active sessions so they can’t reserve boxes until
              unblocked.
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
