"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle,
  Clock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Star,
  Store,
  TrendingUp,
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
import { adminPartnerAction } from "@/app/actions/admin";
import type {
  AdminPartner,
  PartnerStatus,
} from "@/lib/admin-data";
import type { PartnerAction } from "@/lib/server/admin";

const statusMeta: Record<PartnerStatus, { label: string; tone: PillTone }> = {
  live: { label: "Live", tone: "leaf" },
  pending: { label: "Pending review", tone: "saffron" },
  suspended: { label: "Suspended", tone: "chili" },
};

type TabId = "all" | PartnerStatus;

export function AdminPartners({
  initialPartners,
}: {
  initialPartners: AdminPartner[];
}) {
  const router = useRouter();
  const [partners, setPartners] =
    useState<AdminPartner[]>(initialPartners);
  const [tab, setTab] = useState<TabId>("pending");
  const [query, setQuery] = useState("");
  const [profileId, setProfileId] = useState<string | null>(null);
  const [reviewNote, setReviewNote] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const counts = useMemo(
    () => ({
      all: partners.length,
      pending: partners.filter((item) => item.status === "pending").length,
      live: partners.filter((item) => item.status === "live").length,
      suspended: partners.filter((item) => item.status === "suspended").length,
    }),
    [partners],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return partners.filter((partner) => {
      const matchesTab = tab === "all" || partner.status === tab;
      const matchesQuery =
        q === "" ||
        partner.name.toLowerCase().includes(q) ||
        partner.owner.toLowerCase().includes(q) ||
        partner.area.toLowerCase().includes(q) ||
        partner.cuisine.toLowerCase().includes(q);
      return matchesTab && matchesQuery;
    });
  }, [partners, tab, query]);

  const totalGmv = partners
    .filter((partner) => partner.status !== "pending")
    .reduce((sum, partner) => sum + partner.gmv, 0);
  const activeProfile =
    partners.find((partner) => partner.id === profileId) ?? null;

  const openProfile = (partner: AdminPartner) => {
    setProfileId(partner.id);
    setReviewNote("");
  };

  const closeProfile = () => {
    setProfileId(null);
    setReviewNote("");
  };

  const runAction = async (
    partner: AdminPartner,
    action: PartnerAction,
    message: string,
    note?: string,
  ) => {
    if (busy) return;
    setBusy(true);
    try {
      const result = await adminPartnerAction(partner.id, action, note);
      if (!result.ok) {
        setToast(result.error);
        return;
      }
      setPartners(result.data);
      closeProfile();
      router.refresh();
      setToast(message);
    } finally {
      setBusy(false);
    }
  };

  const approve = (partner: AdminPartner) =>
    runAction(
      partner,
      "approve",
      `${partner.name} approved — kitchen is live and can start listing boxes tonight.`,
    );

  const decline = (partner: AdminPartner) =>
    runAction(
      partner,
      "decline",
      `${partner.name} application declined — owner notified with document checklist.`,
    );

  const requestChanges = (partner: AdminPartner) =>
    runAction(
      partner,
      "request_changes",
      `Change request sent to ${partner.owner} at ${partner.name}.`,
      reviewNote.trim() || undefined,
    );

  const setStatus = (partner: AdminPartner, status: PartnerStatus) =>
    runAction(
      partner,
      status === "suspended" ? "suspend" : "reinstate",
      status === "suspended"
        ? `${partner.name} suspended — listings hidden and payouts paused.`
        : `${partner.name} reinstated — listings are live again.`,
    );

  const tabs = [
    {
      id: "pending",
      label: "Verification",
      count: counts.pending,
      tone: "saffron" as const,
    },
    { id: "live", label: "Live kitchens", count: counts.live, tone: "leaf" as const },
    { id: "suspended", label: "Suspended", count: counts.suspended },
    { id: "all", label: "All", count: counts.all },
  ];

  return (
    <div className="space-y-6">
      <PageIntro
        eyebrow="Partners"
        eyebrowIcon={Store}
        title={
          <>
            Kitchens of Karachi,{" "}
            <span className="font-serif text-[1.08em] font-medium italic text-leaf">
              verified with care.
            </span>
          </>
        }
        description="Review new applications, check halal and food-safety documents, and keep the live partner directory healthy."
        actions={
          <a
            href="mailto:partners@bachatbites.pk?subject=Partner%20verification%20guidelines"
            className="inline-flex h-11 items-center gap-2 rounded-full border-2 border-ink bg-paper px-4 font-display text-sm font-extrabold text-ink transition-colors hover:bg-saffron"
          >
            <ShieldCheck className="h-4 w-4" />
            Verification guidelines
          </a>
        }
      />

      <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Awaiting verification"
          value={counts.pending}
          trend={`${partners.filter((p) => p.status === "pending" && p.docs?.some((d) => !d.uploaded)).length} need documents`}
          note="avg. wait 3.5 hrs"
          icon={Store}
          tint="saffron"
        />
        <StatCard
          label="Live kitchens"
          value={counts.live}
          trend="+2 this week"
          note="on the loaded directory"
          icon={CheckCircle}
          tint="leaf"
        />
        <StatCard
          label="Suspended"
          value={counts.suspended}
          trend="Payouts on hold"
          note="pending hygiene review"
          icon={AlertTriangle}
          tint="chili"
        />
        <StatCard
          label="Partner GMV"
          value={`Rs ${formatRs(totalGmv)}`}
          trend="All-time loaded partners"
          note="15% platform commission"
          icon={TrendingUp}
          tint="ink"
        />
      </dl>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <FilterTabs
          tabs={tabs}
          value={tab}
          onChange={(id) => setTab(id as TabId)}
          ariaLabel="Filter partners by status"
        />
        <SearchField
          value={query}
          onChange={setQuery}
          placeholder="Search kitchen, owner, area…"
          ariaLabel="Search partners"
          className="w-full lg:w-72"
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Store}
          title={tab === "pending" ? "Verification queue is clear" : "No kitchens found"}
          body={
            tab === "pending"
              ? "Every application has been reviewed. New partner applications will appear here automatically."
              : "Try another tab or clear your search to see the full partner directory."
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
              View all partners
            </button>
          }
        />
      ) : (
        <ul className="grid gap-5 lg:grid-cols-2">
          {filtered.map((partner) => {
            const meta = statusMeta[partner.status];
            const uploaded =
              partner.docs?.filter((doc) => doc.uploaded).length ?? 0;
            const totalDocs = partner.docs?.length ?? 0;
            return (
              <li
                key={partner.id}
                className="animate-rise flex flex-col rounded-[1.75rem] border-2 border-ink bg-paper p-5 shadow-pop-sm transition-shadow hover:shadow-pop sm:p-6"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex min-w-0 items-start gap-3.5">
                    <span
                      className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl border-2 border-ink font-display text-base font-extrabold ${
                        partner.tint === "saffron"
                          ? "bg-saffron text-ink"
                          : partner.tint === "leaf"
                            ? "bg-leaf text-cream"
                            : partner.tint === "chili"
                              ? "bg-chili text-cream"
                              : "bg-cream-deep text-ink"
                      }`}
                    >
                      {partner.initials}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-display text-xl font-extrabold leading-tight tracking-tight">
                          {partner.name}
                        </h2>
                        <Pill tone={meta.tone}>{meta.label}</Pill>
                      </div>
                      <p className="mt-1 text-xs font-semibold text-ink-soft">
                        {partner.owner} · {partner.cuisine}
                      </p>
                      <p className="mt-0.5 inline-flex items-center gap-1.5 text-xs font-semibold text-ink-soft">
                        <MapPin className="h-3.5 w-3.5 text-leaf" />
                        {partner.area}, Karachi
                      </p>
                    </div>
                  </div>
                  {partner.rating !== null && (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full border-2 border-ink bg-cream px-2.5 py-1 text-xs font-extrabold">
                      <Star className="h-3.5 w-3.5 fill-saffron" />
                      {partner.rating}
                    </span>
                  )}
                </div>

                {partner.status === "pending" ? (
                  <>
                    <div className="mt-4 grid grid-cols-3 gap-2.5">
                      <div className="rounded-xl border-2 border-ink/10 bg-cream px-3 py-2.5">
                        <p className="text-[0.6rem] font-extrabold uppercase tracking-wider text-ink-soft">
                          Submitted
                        </p>
                        <p className="mt-0.5 text-xs font-extrabold">
                          {partner.submitted}
                        </p>
                      </div>
                      <div className="rounded-xl border-2 border-ink/10 bg-cream px-3 py-2.5">
                        <p className="text-[0.6rem] font-extrabold uppercase tracking-wider text-ink-soft">
                          Documents
                        </p>
                        <p
                          className={`mt-0.5 text-xs font-extrabold ${
                            uploaded === totalDocs ? "text-leaf" : "text-chili"
                          }`}
                        >
                          {uploaded}/{totalDocs} uploaded
                        </p>
                      </div>
                      <div className="rounded-xl border-2 border-ink/10 bg-cream px-3 py-2.5">
                        <p className="text-[0.6rem] font-extrabold uppercase tracking-wider text-ink-soft">
                          Expected
                        </p>
                        <p className="mt-0.5 text-xs font-extrabold">
                          {partner.expectedBoxes ?? "—"} boxes/day
                        </p>
                      </div>
                    </div>
                    {partner.note && (
                      <p className="mt-3 rounded-2xl border-2 border-ink/10 bg-cream px-3.5 py-2.5 text-xs font-semibold leading-relaxed text-ink-soft">
                        {partner.note}
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={() => openProfile(partner)}
                      className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border-2 border-ink bg-saffron px-5 font-display text-sm font-extrabold text-ink shadow-pop-sm transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none"
                    >
                      Review application
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </>
                ) : (
                  <>
                    <div className="mt-4 grid grid-cols-3 gap-2.5">
                      <div className="rounded-xl border-2 border-ink/10 bg-cream px-3 py-2.5">
                        <p className="text-[0.6rem] font-extrabold uppercase tracking-wider text-ink-soft">
                          Orders
                        </p>
                        <p className="mt-0.5 font-display text-lg font-extrabold leading-none">
                          {partner.orders}
                        </p>
                      </div>
                      <div className="rounded-xl border-2 border-ink/10 bg-cream px-3 py-2.5">
                        <p className="text-[0.6rem] font-extrabold uppercase tracking-wider text-ink-soft">
                          GMV
                        </p>
                        <p className="mt-0.5 font-display text-lg font-extrabold leading-none">
                          Rs {formatRs(partner.gmv)}
                        </p>
                      </div>
                      <div className="rounded-xl border-2 border-ink/10 bg-cream px-3 py-2.5">
                        <p className="text-[0.6rem] font-extrabold uppercase tracking-wider text-ink-soft">
                          Commission
                        </p>
                        <p className="mt-0.5 font-display text-lg font-extrabold leading-none">
                          Rs {formatRs(partner.commission)}
                        </p>
                      </div>
                    </div>
                    <p className="mt-3 text-[0.68rem] font-semibold text-ink-soft">
                      Joined {partner.joined} · {partner.phone}
                    </p>
                    {partner.note && (
                      <p
                        className={`mt-3 flex items-start gap-2 rounded-2xl border-2 px-3.5 py-2.5 text-xs font-semibold leading-relaxed ${
                          partner.status === "suspended"
                            ? "border-ink bg-chili-soft text-ink"
                            : "border-ink/10 bg-saffron-soft text-ink"
                        }`}
                      >
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                        {partner.note}
                      </p>
                    )}
                    <div className="mt-4 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => openProfile(partner)}
                        className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-full border-2 border-ink bg-paper px-4 font-display text-xs font-extrabold text-ink transition-colors hover:bg-cream-deep"
                      >
                        View profile
                      </button>
                      {partner.status === "live" ? (
                        <button
                          type="button"
                          onClick={() => setStatus(partner, "suspended")}
                          className="inline-flex h-10 items-center justify-center gap-2 rounded-full border-2 border-ink bg-paper px-4 font-display text-xs font-extrabold text-ink-soft transition-colors hover:bg-chili hover:text-cream"
                        >
                          Suspend
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setStatus(partner, "live")}
                          className="inline-flex h-10 items-center justify-center gap-2 rounded-full border-2 border-ink bg-saffron px-4 font-display text-xs font-extrabold text-ink transition-colors hover:bg-paper"
                        >
                          Reinstate
                        </button>
                      )}
                    </div>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {/* Profile / review modal */}
      <Modal
        open={activeProfile !== null}
        onClose={closeProfile}
        eyebrow={
          activeProfile?.status === "pending"
            ? "Application review"
            : "Partner profile"
        }
        title={
          activeProfile ? (
            <span className="flex flex-wrap items-center gap-3">
              {activeProfile.name}
              <Pill tone={statusMeta[activeProfile.status].tone}>
                {statusMeta[activeProfile.status].label}
              </Pill>
            </span>
          ) : (
            ""
          )
        }
        description={
          activeProfile
            ? `${activeProfile.owner} · ${activeProfile.cuisine} · ${activeProfile.area}, Karachi`
            : undefined
        }
        size="lg"
        footer={
          activeProfile?.status === "pending" ? (
            <>
              <button
                type="button"
                onClick={() => activeProfile && decline(activeProfile)}
                className="inline-flex h-11 items-center rounded-full border-2 border-ink bg-paper px-5 font-display text-sm font-extrabold text-ink transition-colors hover:bg-chili hover:text-cream"
              >
                Decline
              </button>
              <button
                type="button"
                onClick={() => activeProfile && requestChanges(activeProfile)}
                className="inline-flex h-11 items-center rounded-full border-2 border-ink bg-paper px-5 font-display text-sm font-extrabold text-ink transition-colors hover:bg-saffron"
              >
                Request changes
              </button>
              <button
                type="button"
                onClick={() => activeProfile && approve(activeProfile)}
                className="inline-flex h-11 items-center gap-2 rounded-full border-2 border-ink bg-leaf px-5 font-display text-sm font-extrabold text-cream shadow-pop-sm transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none"
              >
                <Check className="h-4 w-4" strokeWidth={2.8} />
                Approve &amp; go live
              </button>
            </>
          ) : activeProfile ? (
            <>
              <button
                type="button"
                onClick={closeProfile}
                className="inline-flex h-11 items-center rounded-full border-2 border-ink bg-paper px-5 font-display text-sm font-extrabold text-ink transition-colors hover:bg-cream-deep"
              >
                Close
              </button>
              {activeProfile.status === "live" ? (
                <button
                  type="button"
                  onClick={() => setStatus(activeProfile, "suspended")}
                  className="inline-flex h-11 items-center gap-2 rounded-full border-2 border-ink bg-chili px-5 font-display text-sm font-extrabold text-cream transition-colors hover:bg-ink"
                >
                  <AlertTriangle className="h-4 w-4" />
                  Suspend kitchen
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setStatus(activeProfile, "live")}
                  className="inline-flex h-11 items-center gap-2 rounded-full border-2 border-ink bg-saffron px-5 font-display text-sm font-extrabold text-ink transition-colors hover:bg-paper"
                >
                  <Check className="h-4 w-4" strokeWidth={2.8} />
                  Reinstate kitchen
                </button>
              )}
            </>
          ) : null
        }
      >
        {activeProfile && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <span
                className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl border-2 border-ink font-display text-base font-extrabold ${
                  activeProfile.tint === "saffron"
                    ? "bg-saffron text-ink"
                    : activeProfile.tint === "leaf"
                      ? "bg-leaf text-cream"
                      : activeProfile.tint === "chili"
                        ? "bg-chili text-cream"
                        : "bg-cream-deep text-ink"
                }`}
              >
                {activeProfile.initials}
              </span>
              <div className="grid flex-1 gap-1 text-xs font-semibold text-ink-soft sm:grid-cols-2">
                <a
                  href={`tel:${activeProfile.phone.replace(/\s/g, "")}`}
                  className="inline-flex items-center gap-2 transition-colors hover:text-leaf"
                >
                  <Phone className="h-3.5 w-3.5 text-leaf" />
                  {activeProfile.phone}
                </a>
                <a
                  href={`mailto:${activeProfile.email}`}
                  className="inline-flex items-center gap-2 transition-colors hover:text-leaf"
                >
                  <Mail className="h-3.5 w-3.5 text-leaf" />
                  {activeProfile.email}
                </a>
              </div>
            </div>

            <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-2xl border-2 border-ink/10 bg-cream px-3.5 py-3">
                <dt className="text-[0.6rem] font-extrabold uppercase tracking-wider text-ink-soft">
                  Status
                </dt>
                <dd className="mt-1 text-sm font-extrabold">
                  {statusMeta[activeProfile.status].label}
                </dd>
              </div>
              <div className="rounded-2xl border-2 border-ink/10 bg-cream px-3.5 py-3">
                <dt className="text-[0.6rem] font-extrabold uppercase tracking-wider text-ink-soft">
                  {activeProfile.status === "pending" ? "Submitted" : "Joined"}
                </dt>
                <dd className="mt-1 text-sm font-extrabold">
                  {activeProfile.status === "pending"
                    ? activeProfile.submitted
                    : activeProfile.joined}
                </dd>
              </div>
              <div className="rounded-2xl border-2 border-ink/10 bg-cream px-3.5 py-3">
                <dt className="text-[0.6rem] font-extrabold uppercase tracking-wider text-ink-soft">
                  Orders
                </dt>
                <dd className="mt-1 text-sm font-extrabold">
                  {activeProfile.orders}
                </dd>
              </div>
              <div className="rounded-2xl border-2 border-ink/10 bg-cream px-3.5 py-3">
                <dt className="text-[0.6rem] font-extrabold uppercase tracking-wider text-ink-soft">
                  GMV
                </dt>
                <dd className="mt-1 text-sm font-extrabold">
                  Rs {formatRs(activeProfile.gmv)}
                </dd>
              </div>
            </dl>

            {activeProfile.note && (
              <p className="flex items-start gap-2 rounded-2xl border-2 border-ink/10 bg-saffron-soft px-4 py-3 text-xs font-semibold leading-relaxed text-ink">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                {activeProfile.note}
              </p>
            )}

            {activeProfile.docs && (
              <div>
                <h3 className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.12em] text-ink-soft">
                  <ShieldCheck className="h-4 w-4 text-leaf" />
                  Verification documents
                </h3>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                  {activeProfile.docs.map((doc) => (
                    <li
                      key={doc.label}
                      className={`flex items-center justify-between gap-3 rounded-xl border-2 px-3.5 py-2.5 text-xs font-bold ${
                        doc.uploaded
                          ? "border-ink/10 bg-leaf-tint text-leaf-deep"
                          : "border-ink bg-chili-soft text-ink"
                      }`}
                    >
                      <span>{doc.label}</span>
                      <span className="inline-flex shrink-0 items-center gap-1 text-[0.65rem] font-extrabold uppercase">
                        {doc.uploaded ? (
                          <>
                            <Check className="h-3.5 w-3.5" strokeWidth={2.8} />
                            Received
                          </>
                        ) : (
                          <>
                            <Clock className="h-3.5 w-3.5" />
                            Missing
                          </>
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {activeProfile.status === "pending" && (
              <div>
                <label
                  htmlFor="review-note"
                  className="mb-1.5 block text-xs font-extrabold"
                >
                  Reviewer note <span className="font-semibold text-ink-soft">(optional)</span>
                </label>
                <textarea
                  id="review-note"
                  rows={3}
                  value={reviewNote}
                  onChange={(event) => setReviewNote(event.target.value)}
                  placeholder="e.g. Halal certificate verified. Kitchen photos look clean — approved for dinner boxes."
                  className="w-full rounded-2xl border-2 border-ink/15 bg-cream px-3.5 py-2.5 text-sm font-semibold text-ink outline-none transition-colors placeholder:font-medium placeholder:text-ink-soft/55 focus:border-ink focus:ring-2 focus:ring-saffron/50"
                />
                <p className="mt-1.5 text-[0.68rem] font-semibold text-ink-soft">
                  Approval makes the kitchen live immediately. Food-safety
                  checks are spot-audited within 30 days.
                </p>
              </div>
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
