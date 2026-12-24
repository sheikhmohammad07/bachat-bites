"use client";

import { useMemo, useState, type FormEvent } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Clock,
  Package,
  Pencil,
  Plus,
  Tag,
  Trash,
  TrendingUp,
  Wallet,
} from "@/components/icons";
import {
  EmptyState,
  FilterTabs,
  Modal,
  PageIntro,
  Pill,
  ProgressBar,
  SearchField,
  StatCard,
  Toast,
  cn,
  type PillTone,
} from "@/components/dashboard-ui";
import { formatRs } from "@/lib/data";
import { apiRequest } from "@/lib/api-client";
import type { ListingStatus, PartnerListing } from "@/lib/restaurant-data";

const statusMeta: Record<ListingStatus, { label: string; tone: PillTone }> = {
  live: { label: "Live", tone: "leaf" },
  sold_out: { label: "Sold out", tone: "neutral" },
  paused: { label: "Paused", tone: "chili-soft" },
  scheduled: { label: "Scheduled", tone: "saffron" },
};

const cuisines = ["Desi", "BBQ", "Fast Food", "Bakery", "Healthy"] as const;

const pickupOptions = [
  "1:00 – 3:00 PM",
  "6:00 – 8:00 PM",
  "6:00 – 9:00 PM",
  "7:00 – 9:00 PM",
  "8:00 – 10:00 PM",
  "8:30 – 10:30 PM",
  "9:00 – 11:00 PM",
  "9:30 – 11:30 PM",
];

const inputClass =
  "h-11 w-full rounded-2xl border-2 border-ink/15 bg-cream px-3.5 text-sm font-semibold text-ink outline-none transition-colors placeholder:font-medium placeholder:text-ink-soft/55 focus:border-ink focus:ring-2 focus:ring-saffron/50";
const labelClass = "mb-1.5 block text-xs font-extrabold text-ink";

type FormState = {
  title: string;
  cuisine: string;
  description: string;
  price: string;
  originalPrice: string;
  unitsTotal: string;
  pickup: string;
  publishNow: boolean;
};

type ModalState =
  | { mode: "create" }
  | { mode: "edit"; listing: PartnerListing }
  | { mode: "delete"; listing: PartnerListing }
  | null;

const emptyForm: FormState = {
  title: "",
  cuisine: "Desi",
  description: "",
  price: "",
  originalPrice: "",
  unitsTotal: "10",
  pickup: "9:00 – 11:00 PM",
  publishNow: true,
};

function discountOf(price: number, originalPrice: number) {
  if (!originalPrice || originalPrice <= 0) return 0;
  return Math.max(0, Math.round((1 - price / originalPrice) * 100));
}

type ManagerToast = { message: string; tone: "good" | "warn" };

export function ListingsManager({
  initialListings,
  kitchenName,
  canPublish,
}: {
  initialListings: PartnerListing[];
  kitchenName: string;
  canPublish: boolean;
}) {
  const router = useRouter();
  const [listings, setListings] = useState<PartnerListing[]>(initialListings);
  const [filter, setFilter] = useState<"all" | ListingStatus>("all");
  const [query, setQuery] = useState("");
  const [modal, setModal] = useState<ModalState>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<ManagerToast | null>(null);
  const [busy, setBusy] = useState(false);

  const counts = useMemo(
    () => ({
      all: listings.length,
      live: listings.filter((item) => item.status === "live").length,
      sold_out: listings.filter((item) => item.status === "sold_out").length,
      paused: listings.filter((item) => item.status === "paused").length,
      scheduled: listings.filter((item) => item.status === "scheduled").length,
    }),
    [listings],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return listings.filter((listing) => {
      const matchesStatus = filter === "all" || listing.status === filter;
      const matchesQuery =
        q === "" ||
        listing.title.toLowerCase().includes(q) ||
        listing.cuisine.toLowerCase().includes(q) ||
        listing.description.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [listings, filter, query]);

  const liveOrScheduled = listings.filter(
    (listing) => listing.status === "live" || listing.status === "scheduled",
  );
  const boxesLeft = liveOrScheduled.reduce(
    (sum, listing) => sum + listing.unitsLeft,
    0,
  );
  const potentialRevenue = liveOrScheduled.reduce(
    (sum, listing) => sum + listing.unitsLeft * listing.price,
    0,
  );
  const soldValue = listings.reduce(
    (sum, listing) =>
      sum + (listing.unitsTotal - listing.unitsLeft) * listing.price,
    0,
  );

  const openCreate = () => {
    setForm(emptyForm);
    setError(null);
    setModal({ mode: "create" });
  };

  const openEdit = (listing: PartnerListing) => {
    setForm({
      title: listing.title,
      cuisine: listing.cuisine,
      description: listing.description,
      price: String(listing.price),
      originalPrice: String(listing.originalPrice),
      unitsTotal: String(listing.unitsTotal),
      pickup: listing.pickup,
      publishNow: listing.status === "live" || listing.status === "scheduled",
    });
    setError(null);
    setModal({ mode: "edit", listing });
  };

  const closeModal = () => {
    setModal(null);
    setError(null);
  };

  const quickAction = async (listing: PartnerListing) => {
    if (busy) return;
    setBusy(true);
    try {
      const data = await apiRequest<{ ok: true; listings: PartnerListing[] }>(
        "/api/partner/listings",
        { method: "PATCH", body: { id: listing.id } },
      );
      setListings(data.listings);
      let message: string;
      if (listing.status === "live") {
        message = `${listing.title} paused.`;
      } else if (listing.status === "paused" && listing.unitsLeft > 0) {
        message = `${listing.title} is live again.`;
      } else if (listing.status === "scheduled") {
        message = `${listing.title} is now live.`;
      } else {
        message = `Restocked 5 boxes and set ${listing.title} live.`;
      }
      setToast({ message, tone: "good" });
      router.refresh();
    } catch (err) {
      setToast({
        message:
          err instanceof Error
            ? err.message
            : "Could not update that listing. Please try again.",
        tone: "warn",
      });
    } finally {
      setBusy(false);
    }
  };

  const quickActionLabel = (status: ListingStatus) => {
    if (status === "live") return "Pause";
    if (status === "paused") return "Go live";
    if (status === "scheduled") return canPublish ? "Publish now" : "Awaiting approval";
    return "Restock +5";
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    const title = form.title.trim();
    const description = form.description.trim();
    const price = Number(form.price);
    const originalPrice = Number(form.originalPrice);
    const unitsTotal = Math.floor(Number(form.unitsTotal));

    if (title.length < 3) {
      setError("Give your box a clear title (at least 3 characters).");
      return;
    }
    if (description.length < 10) {
      setError("Add a short description so foodies know what’s inside.");
      return;
    }
    if (!Number.isFinite(price) || price <= 0) {
      setError("Enter a selling price above zero.");
      return;
    }
    if (!Number.isFinite(originalPrice) || originalPrice <= price) {
      setError("The original menu price should be higher than your selling price.");
      return;
    }
    const discount = discountOf(price, originalPrice);
    if (discount > 75) {
      setError("Keep the discount at 75% or below — that’s the platform cap.");
      return;
    }
    if (!Number.isFinite(unitsTotal) || unitsTotal < 1 || unitsTotal > 100) {
      setError("Number of boxes should be between 1 and 100.");
      return;
    }
    if (!form.pickup) {
      setError("Choose a pickup window.");
      return;
    }

    const editingId = modal?.mode === "edit" ? modal.listing.id : undefined;
    const publishNow = canPublish && form.publishNow;
    setBusy(true);
    setError(null);
    try {
      const data = await apiRequest<{ ok: true; listings: PartnerListing[] }>(
        "/api/partner/listings",
        {
          method: "POST",
          body: {
            ...(editingId ? { id: editingId } : {}),
            title,
            cuisine: form.cuisine,
            description,
            price,
            originalPrice,
            unitsTotal,
            pickup: form.pickup,
            publishNow,
          },
        },
      );
      setListings(data.listings);
      if (editingId) {
        setToast({ message: `${title} updated.`, tone: "good" });
      } else if (publishNow) {
        setToast({
          message: `${title} is live for Karachi foodies.`,
          tone: "good",
        });
      } else if (!canPublish) {
        setToast({
          message: `${title} saved — it goes live once your kitchen is approved.`,
          tone: "good",
        });
      } else {
        setToast({ message: `${title} saved and scheduled.`, tone: "good" });
      }
      setModal(null);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not save that listing. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  };

  const confirmDelete = async () => {
    if (modal?.mode !== "delete" || busy) return;
    const target = modal.listing;
    setBusy(true);
    try {
      const data = await apiRequest<{ ok: true; listings: PartnerListing[] }>(
        `/api/partner/listings?id=${encodeURIComponent(target.id)}`,
        { method: "DELETE" },
      );
      setListings(data.listings);
      setToast({ message: `${target.title} deleted.`, tone: "good" });
      setModal(null);
      router.refresh();
    } catch (err) {
      setToast({
        message:
          err instanceof Error
            ? err.message
            : "Could not delete that listing. Please try again.",
        tone: "warn",
      });
    } finally {
      setBusy(false);
    }
  };

  const formDiscount = discountOf(
    Number(form.price) || 0,
    Number(form.originalPrice) || 0,
  );

  const tabs = [
    { id: "all", label: "All", count: counts.all },
    { id: "live", label: "Live", count: counts.live, tone: "leaf" as const },
    {
      id: "sold_out",
      label: "Sold out",
      count: counts.sold_out,
    },
    { id: "paused", label: "Paused", count: counts.paused },
    { id: "scheduled", label: "Scheduled", count: counts.scheduled },
  ];

  return (
    <div className="space-y-6">
      <PageIntro
        eyebrow="Listings"
        eyebrowIcon={Package}
        title={
          <>
            Today’s boxes,{" "}
            <span className="font-serif text-[1.08em] font-medium italic text-leaf">
              in your hands.
            </span>
          </>
        }
        description="List extra trays in under two minutes. Set the quantity, price and pickup window — pause or restock anytime."
        actions={
          <button
            type="button"
            onClick={openCreate}
            className="group inline-flex h-12 items-center gap-2 rounded-full border-2 border-ink bg-saffron px-5 font-display text-sm font-extrabold text-ink shadow-pop-sm transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none"
          >
            <Plus className="h-4.5 w-4.5" />
            New listing
          </button>
        }
      />

      <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Live right now"
          value={counts.live}
          note={`${counts.scheduled} scheduled · ${counts.paused} paused`}
          icon={Tag}
          tint="saffron"
        />
        <StatCard
          label="Boxes left tonight"
          value={boxesLeft}
          note="across live & scheduled boxes"
          icon={Package}
          tint="paper"
        />
        <StatCard
          label="Potential revenue"
          value={`Rs ${formatRs(potentialRevenue)}`}
          note="if every box sells"
          icon={TrendingUp}
          tint="leaf"
        />
        <StatCard
          label="Sold so far"
          value={`Rs ${formatRs(soldValue)}`}
          note="before platform commission"
          icon={Wallet}
          tint="ink"
        />
      </dl>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <FilterTabs
          tabs={tabs}
          value={filter}
          onChange={(id) => setFilter(id as "all" | ListingStatus)}
          ariaLabel="Filter listings by status"
        />
        <SearchField
          value={query}
          onChange={setQuery}
          placeholder="Search boxes, cuisine…"
          ariaLabel="Search listings"
          className="w-full lg:w-72"
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No boxes match that view"
          body="Try a different status or clear your search. You can also list a fresh box for tonight."
          action={
            <button
              type="button"
              onClick={() => {
                setFilter("all");
                setQuery("");
              }}
              className="inline-flex h-10 items-center rounded-full border-2 border-ink bg-paper px-4 font-display text-xs font-extrabold transition-colors hover:bg-saffron"
            >
              Clear filters
            </button>
          }
        />
      ) : (
        <ul className="grid gap-5 md:grid-cols-2">
          {filtered.map((listing) => {
            const meta = statusMeta[listing.status];
            const sold = listing.unitsTotal - listing.unitsLeft;
            const discount = discountOf(listing.price, listing.originalPrice);
            const soldOut = listing.unitsLeft === 0;
            return (
              <li
                key={listing.id}
                className="animate-rise flex flex-col overflow-hidden rounded-[1.75rem] border-2 border-ink bg-paper shadow-pop-sm transition-shadow hover:shadow-pop"
              >
                <div className="relative h-40 w-full overflow-hidden border-b-2 border-ink bg-cream-deep">
                  <Image
                    src={listing.image}
                    alt={listing.imageAlt}
                    fill
                    sizes="(min-width: 768px) 420px, 100vw"
                    className={cn(
                      "object-cover transition-transform duration-500 hover:scale-105",
                      listing.status === "paused" && "grayscale",
                    )}
                  />
                  <div className="absolute left-3 top-3 flex flex-wrap gap-2">
                    <Pill tone={meta.tone}>{meta.label}</Pill>
                    <Pill tone="ink">−{discount}%</Pill>
                  </div>
                  <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-paper px-2.5 py-1 text-[0.65rem] font-extrabold text-ink">
                    <Clock className="h-3.5 w-3.5 text-leaf" />
                    {listing.pickup}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[0.62rem] font-extrabold uppercase tracking-[0.14em] text-leaf">
                        {listing.cuisine}
                      </p>
                      <h2 className="mt-0.5 font-display text-xl font-extrabold leading-snug tracking-tight">
                        {listing.title}
                      </h2>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="font-display text-xl font-extrabold">
                        Rs. {formatRs(listing.price)}
                      </p>
                      <p className="text-[0.7rem] font-semibold text-ink-soft line-through">
                        Rs. {formatRs(listing.originalPrice)}
                      </p>
                    </div>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                    {listing.description}
                  </p>

                  <div className="mt-4">
                    <div className="mb-1.5 flex items-center justify-between text-[0.7rem] font-bold">
                      <span className="text-ink-soft">
                        {soldOut
                          ? "Sold out"
                          : `${listing.unitsLeft} of ${listing.unitsTotal} boxes left`}
                      </span>
                      <span className="text-leaf">{sold} sold</span>
                    </div>
                    <ProgressBar
                      value={sold}
                      max={listing.unitsTotal}
                      tone={soldOut ? "saffron" : "leaf"}
                      label={`${sold} of ${listing.unitsTotal} boxes sold`}
                    />
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t-2 border-dashed border-ink/10 pt-4">
                    <button
                      type="button"
                      onClick={() => void quickAction(listing)}
                      disabled={busy}
                      className={cn(
                        "inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full border-2 border-ink px-4 font-display text-xs font-extrabold transition-colors disabled:opacity-50",
                        listing.status === "live"
                          ? "bg-paper text-ink hover:bg-chili-soft"
                          : "bg-saffron text-ink hover:bg-paper",
                      )}
                    >
                      {quickActionLabel(listing.status)}
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(listing)}
                      className="inline-flex h-10 items-center gap-1.5 rounded-full border-2 border-ink bg-paper px-4 font-display text-xs font-extrabold text-ink transition-colors hover:bg-cream-deep"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setModal({ mode: "delete", listing })}
                      aria-label={`Delete ${listing.title}`}
                      className="grid h-10 w-10 place-items-center rounded-full border-2 border-ink bg-paper text-ink-soft transition-colors hover:bg-chili hover:text-cream"
                    >
                      <Trash className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {/* Create / edit modal */}
      <Modal
        open={modal?.mode === "create" || modal?.mode === "edit"}
        onClose={closeModal}
        eyebrow={modal?.mode === "edit" ? "Edit listing" : "New listing"}
        title={
          modal?.mode === "edit" ? "Tune today’s box" : "List today’s surplus"
        }
        description={`Foodies see this exactly as you write it under ${kitchenName}. Keep it clear, appetising and priced to sell.`}
        size="lg"
        footer={
          <>
            <button
              type="button"
              onClick={closeModal}
              className="inline-flex h-11 items-center rounded-full border-2 border-ink bg-paper px-5 font-display text-sm font-extrabold text-ink transition-colors hover:bg-cream-deep"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="listing-form"
              disabled={busy}
              className="inline-flex h-11 items-center gap-2 rounded-full border-2 border-ink bg-saffron px-6 font-display text-sm font-extrabold text-ink shadow-pop-sm transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none disabled:opacity-50"
            >
              {modal?.mode === "edit"
                ? "Save changes"
                : canPublish
                  ? "Publish listing"
                  : "Save listing"}
            </button>
          </>
        }
      >
        <form
          id="listing-form"
          onSubmit={onSubmit}
          noValidate
          className="space-y-4"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="listing-title" className={labelClass}>
                Box title
              </label>
              <input
                id="listing-title"
                type="text"
                value={form.title}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, title: event.target.value }))
                }
                placeholder="e.g. Chicken Biryani Jumbo Box"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="listing-cuisine" className={labelClass}>
                Cuisine
              </label>
              <select
                id="listing-cuisine"
                value={form.cuisine}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, cuisine: event.target.value }))
                }
                className={inputClass}
              >
                {cuisines.map((cuisine) => (
                  <option key={cuisine} value={cuisine}>
                    {cuisine}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="listing-pickup" className={labelClass}>
                Pickup window
              </label>
              <select
                id="listing-pickup"
                value={form.pickup}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, pickup: event.target.value }))
                }
                className={inputClass}
              >
                {pickupOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="listing-description" className={labelClass}>
                What’s inside?
              </label>
              <textarea
                id="listing-description"
                rows={3}
                value={form.description}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    description: event.target.value,
                  }))
                }
                placeholder="Aromatic Sindhi-style chicken biryani with raita and salan."
                className={`${inputClass} h-auto py-2.5 leading-relaxed`}
              />
            </div>
            <div>
              <label htmlFor="listing-price" className={labelClass}>
                Your price (Rs.)
              </label>
              <input
                id="listing-price"
                type="number"
                min={1}
                inputMode="numeric"
                value={form.price}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, price: event.target.value }))
                }
                placeholder="499"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="listing-original" className={labelClass}>
                Original menu price (Rs.)
              </label>
              <input
                id="listing-original"
                type="number"
                min={1}
                inputMode="numeric"
                value={form.originalPrice}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    originalPrice: event.target.value,
                  }))
                }
                placeholder="1200"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="listing-units" className={labelClass}>
                Number of boxes
              </label>
              <input
                id="listing-units"
                type="number"
                min={1}
                max={100}
                inputMode="numeric"
                value={form.unitsTotal}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    unitsTotal: event.target.value,
                  }))
                }
                className={inputClass}
              />
            </div>
            <div className="flex items-end">
              <div className="flex h-11 w-full items-center justify-between rounded-2xl border-2 border-ink/15 bg-cream px-3.5">
                <span className="text-[0.68rem] font-extrabold uppercase tracking-wider text-ink-soft">
                  Foodie saving
                </span>
                <span
                  className={cn(
                    "rounded-full border-2 border-ink px-2.5 py-0.5 font-display text-sm font-extrabold",
                    formDiscount > 0 ? "bg-leaf text-cream" : "bg-cream-deep",
                  )}
                >
                  {formDiscount > 0 ? `−${formDiscount}%` : "—"}
                </span>
              </div>
            </div>
          </div>

          {modal?.mode === "create" &&
            (canPublish ? (
              <label className="flex cursor-pointer items-start gap-3 rounded-2xl border-2 border-ink/10 bg-cream px-4 py-3">
                <input
                  type="checkbox"
                  checked={form.publishNow}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      publishNow: event.target.checked,
                    }))
                  }
                  className="mt-0.5 h-4.5 w-4.5 accent-[#1b6b4a]"
                />
                <span>
                  <span className="block text-sm font-extrabold">
                    Publish to foodies right away
                  </span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-ink-soft">
                    Uncheck to save it as scheduled — you can publish it from
                    your listings whenever you’re ready.
                  </span>
                </span>
              </label>
            ) : (
              <p className="flex items-start gap-2.5 rounded-2xl border-2 border-ink/10 bg-saffron-soft px-4 py-3 text-xs font-semibold leading-relaxed text-ink">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                Your kitchen is awaiting verification. New boxes are saved in
                scheduled mode and go live for foodies as soon as an admin
                approves your application.
              </p>
            ))}

          {error && (
            <p
              role="alert"
              className="flex items-start gap-2 rounded-xl border-2 border-ink bg-chili-soft px-3.5 py-2.5 text-xs font-bold leading-relaxed text-ink"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              {error}
            </p>
          )}
        </form>
      </Modal>

      {/* Delete confirm */}
      <Modal
        open={modal?.mode === "delete"}
        onClose={closeModal}
        eyebrow="Remove listing"
        title="Delete this box?"
        size="sm"
        footer={
          <>
            <button
              type="button"
              onClick={closeModal}
              className="inline-flex h-11 items-center rounded-full border-2 border-ink bg-paper px-5 font-display text-sm font-extrabold text-ink transition-colors hover:bg-cream-deep"
            >
              Keep it
            </button>
            <button
              type="button"
              onClick={() => void confirmDelete()}
              disabled={busy}
              className="inline-flex h-11 items-center gap-2 rounded-full border-2 border-ink bg-chili px-5 font-display text-sm font-extrabold text-cream transition-colors hover:bg-ink disabled:opacity-50"
            >
              <Trash className="h-4 w-4" />
              Delete listing
            </button>
          </>
        }
      >
        {modal?.mode === "delete" && (
          <p className="text-sm leading-relaxed text-ink-soft">
            <span className="font-extrabold text-ink">
              {modal.listing.title}
            </span>{" "}
            will be removed from your listing board and from the customer
            marketplace. Existing paid orders stay in your orders list.
          </p>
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
