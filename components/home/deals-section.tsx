"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { useCart } from "@/components/cart-provider";
import {
  ArrowRight,
  Check,
  Clock,
  Close,
  Heart,
  MapPin,
  Search,
  Star,
  Store,
} from "@/components/icons";
import {
  categories,
  cities,
  dealsByCity,
  formatRs,
  type Category,
  type City,
  type Deal,
} from "@/lib/data";

function DealCard({
  deal,
  saved,
  onToggleSave,
}: {
  deal: Deal;
  saved: boolean;
  onToggleSave: (id: string) => void;
}) {
  const { add } = useCart();
  const discount = Math.round((1 - deal.price / deal.originalPrice) * 100);
  const claimed = Math.round(
    ((deal.unitsTotal - deal.unitsLeft) / deal.unitsTotal) * 100,
  );
  const lowStock = deal.unitsLeft <= 4;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[1.75rem] border-2 border-ink bg-paper shadow-[6px_6px_0_0_rgba(20,35,27,0.92)] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[10px_10px_0_0_#14231b]">
      {/* Photo */}
      <div className="relative h-52 overflow-hidden border-b-2 border-ink bg-cream-deep">
        <Image
          src={deal.image}
          alt={deal.imageAlt}
          fill
          sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-700 group-hover:scale-[1.06]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-ink/45 via-transparent to-ink/10"
        />

        <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
          <span className="rounded-full border-2 border-ink bg-chili px-2.5 py-1 text-xs font-extrabold text-cream">
            −{discount}%
          </span>
          {deal.badge && (
            <span className="rounded-full border-2 border-ink bg-saffron px-2.5 py-1 text-xs font-extrabold text-ink">
              {deal.badge}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => onToggleSave(deal.id)}
          aria-pressed={saved}
          aria-label={
            saved
              ? `Remove ${deal.title} from your saved boxes`
              : `Save ${deal.title} for later`
          }
          className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full border-2 border-ink bg-paper transition-colors hover:bg-chili-soft"
        >
          <Heart
            className={`h-5 w-5 transition-colors ${
              saved ? "fill-chili text-chili" : "text-ink"
            }`}
          />
        </button>

        <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-cream/95 px-3 py-1 text-[0.7rem] font-extrabold text-ink backdrop-blur-sm">
          <Clock className="h-3.5 w-3.5 shrink-0" />
          Pickup {deal.pickup}
        </span>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-3 text-xs font-semibold text-ink-soft">
          <span className="flex min-w-0 items-center gap-1.5">
            <Store className="h-3.5 w-3.5 shrink-0 text-leaf" />
            <span className="truncate font-bold text-ink">
              {deal.restaurant}
            </span>
            <span
              role="img"
              aria-label="Verified partner"
              className="grid h-4 w-4 shrink-0 place-items-center rounded-full bg-leaf text-cream"
            >
              <Check className="h-2.5 w-2.5" strokeWidth={3.2} />
            </span>
          </span>
          <span className="inline-flex shrink-0 items-center gap-1">
            <Star className="h-3.5 w-3.5 text-ink" />
            {deal.rating}
            <span className="font-medium text-ink-soft/75">
              ({deal.reviews})
            </span>
          </span>
        </div>

        <div className="mt-2.5 flex items-start justify-between gap-3">
          <h3 className="font-display text-xl font-extrabold leading-snug tracking-tight">
            {deal.title}
          </h3>
          <span className="mt-0.5 shrink-0 rounded-full bg-leaf-tint px-2.5 py-1 text-[0.68rem] font-extrabold text-leaf-deep">
            {deal.cuisine}
          </span>
        </div>

        <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
          {deal.description}
        </p>

        <p className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-ink-soft">
          <MapPin className="h-3.5 w-3.5 shrink-0" />
          {deal.area} · {deal.distanceKm} km away
        </p>

        {/* Stock */}
        <div className="mt-4">
          <div className="flex items-center justify-between gap-2 text-xs font-bold">
            <span className={lowStock ? "text-chili" : "text-leaf"}>
              {lowStock
                ? `Hurry — only ${deal.unitsLeft} left`
                : `${deal.unitsLeft} of ${deal.unitsTotal} left`}
            </span>
            <span className="text-ink-soft">{claimed}% claimed</span>
          </div>
          <div className="mt-1.5 h-2.5 overflow-hidden rounded-full border-2 border-ink/10 bg-cream-deep">
            <div
              className={`h-full rounded-full ${
                lowStock ? "bg-chili" : "bg-saffron"
              }`}
              style={{ width: `${claimed}%` }}
            />
          </div>
        </div>

        {/* Price + CTA */}
        <div className="mt-5 flex items-end justify-between gap-3 border-t-2 border-dashed border-ink/10 pt-4">
          <div>
            <div className="flex flex-wrap items-baseline gap-x-2">
              <span className="font-display text-[1.7rem] font-extrabold leading-none">
                Rs. {formatRs(deal.price)}
              </span>
              <span className="text-sm font-semibold text-ink-soft/70 line-through">
                Rs. {formatRs(deal.originalPrice)}
              </span>
            </div>
            <p className="mt-1.5 text-[0.7rem] font-extrabold uppercase tracking-wider text-leaf">
              You save Rs. {formatRs(deal.originalPrice - deal.price)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => add(deal)}
            className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full border-2 border-ink bg-ink px-4 font-display text-sm font-bold text-cream transition-all hover:bg-leaf hover:shadow-pop-sm"
          >
            Reserve
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </article>
  );
}

export function DealsSection() {
  const [city, setCity] = useState<City>("Lahore");
  const [category, setCategory] = useState<Category>("All");
  const [query, setQuery] = useState("");
  const [saved, setSaved] = useState<string[]>([]);

  const cityDeals = useMemo(() => dealsByCity(city), [city]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return cityDeals.filter((deal) => {
      const matchesCategory =
        category === "All" || deal.cuisine === category;
      const haystack =
        `${deal.title} ${deal.restaurant} ${deal.area} ${deal.cuisine} ${deal.description}`.toLowerCase();
      return matchesCategory && (needle === "" || haystack.includes(needle));
    });
  }, [cityDeals, category, query]);

  const countFor = (option: Category) =>
    option === "All"
      ? cityDeals.length
      : cityDeals.filter((deal) => deal.cuisine === option).length;

  const toggleSave = (id: string) =>
    setSaved((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );

  const hasFilters = category !== "All" || query.trim() !== "";
  const clearFilters = () => {
    setCategory("All");
    setQuery("");
  };

  return (
    <section id="deals" className="relative scroll-mt-24 py-20 sm:py-24">
      <div className="wrap">
        {/* Heading + city switcher */}
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="eyebrow text-leaf">
              <span className="h-2 w-2 rounded-full bg-chili motion-safe:animate-pulse" />
              Live right now
            </p>
            <h2 className="mt-3 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
              Today’s rescues,{" "}
              <span className="font-serif text-[1.08em] font-medium italic text-leaf">
                near you.
              </span>
            </h2>
            <p className="mt-4 text-ink-soft sm:text-lg">
              Fresh surplus boxes from top-rated kitchens — listed today,
              picked up today. When they’re gone, they’re gone.
            </p>
          </div>

          <div className="flex flex-col items-start gap-2 lg:items-end">
            <div
              role="group"
              aria-label="Choose your city"
              className="inline-flex max-w-full flex-wrap items-center gap-1 rounded-[1.6rem] border-2 border-ink bg-paper p-1.5 shadow-pop-sm sm:rounded-full"
            >
              {cities.map((option) => {
                const active = city === option;
                return (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCity(option)}
                    className={`inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-sm font-bold transition-colors ${
                      active
                        ? "bg-ink text-cream"
                        : "text-ink hover:bg-cream-deep"
                    }`}
                  >
                    {option}
                    {active && (
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-saffron"
                      />
                    )}
                  </button>
                );
              })}
            </div>
            <p className="text-xs font-semibold text-ink-soft">
              Pickup only — no delivery fees, ever.
            </p>
          </div>
        </div>

        {/* Toolbar: category chips + search */}
        <div className="mt-10 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div
            role="group"
            aria-label="Filter by craving"
            className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1 sm:flex-wrap sm:overflow-visible"
          >
            {categories.map((option) => {
              const active = category === option;
              const count = countFor(option);
              return (
                <button
                  key={option}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCategory(option)}
                  className={`inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border-2 px-4 text-sm font-bold transition-all ${
                    active
                      ? "border-ink bg-ink text-cream shadow-pop-sm"
                      : "border-ink/15 bg-paper text-ink hover:border-ink hover:bg-saffron-soft/40"
                  }`}
                >
                  {option}
                  <span
                    className={`text-[0.7rem] font-extrabold ${
                      active ? "text-saffron" : "text-ink-soft/65"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:max-w-xs">
            <label htmlFor="deal-search" className="sr-only">
              Search dishes or kitchens
            </label>
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
            <input
              id="deal-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search dish or kitchen…"
              className="h-12 w-full rounded-full border-2 border-ink/15 bg-paper pl-11 pr-11 text-sm font-medium outline-none transition-colors placeholder:text-ink-soft/60 focus:border-ink focus:ring-2 focus:ring-saffron/50 [&::-webkit-search-cancel-button]:hidden"
            />
            {query !== "" && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full transition-colors hover:bg-cream-deep"
              >
                <Close className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Results */}
        {filtered.length === 0 ? (
          <div className="animate-rise mt-10 flex flex-col items-center rounded-[2rem] border-2 border-dashed border-ink/25 bg-paper/60 px-6 py-14 text-center">
            <span className="dot-grid grid h-20 w-20 place-items-center rounded-full border-2 border-ink bg-cream shadow-pop-sm">
              <Search className="h-7 w-7 text-leaf" />
            </span>
            <h3 className="mt-5 font-display text-2xl font-extrabold tracking-tight">
              No rescues match that craving
            </h3>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-soft">
              {query.trim() !== ""
                ? `We couldn’t find “${query.trim()}” in ${city} today.`
                : `No ${category} boxes left in ${city} right now.`}{" "}
              Try another filter — new boxes drop every afternoon.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-5 inline-flex h-11 items-center gap-2 rounded-full border-2 border-ink bg-saffron px-5 font-display text-sm font-bold text-ink shadow-pop-sm transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none"
            >
              Clear filters
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <div
            key={`${city}|${category}`}
            className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {filtered.map((deal, index) => (
              <div
                key={deal.id}
                className="animate-rise"
                style={{ animationDelay: `${Math.min(index, 5) * 55}ms` }}
              >
                <DealCard
                  deal={deal}
                  saved={saved.includes(deal.id)}
                  onToggleSave={toggleSave}
                />
              </div>
            ))}
          </div>
        )}

        {/* Footnote */}
        <p
          aria-live="polite"
          className="mt-9 text-center text-sm text-ink-soft"
        >
          Showing {filtered.length} of {cityDeals.length} live rescues in{" "}
          {city}
          {hasFilters ? " with your filters" : ""}.{" "}
          <a
            href="/#for-restaurants"
            className="font-bold text-leaf underline decoration-saffron decoration-2 underline-offset-4 transition-colors hover:text-ink"
          >
            Know a kitchen with surplus? Send them our way →
          </a>
        </p>
      </div>
    </section>
  );
}
