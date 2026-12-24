"use client";

import { useMemo, useState } from "react";
import { DealCard } from "@/components/deal-card";
import { ArrowRight, Close, Search, Sparkle } from "@/components/icons";
import { categories, type Category, type Deal } from "@/lib/data";

type SortKey = "recommended" | "price-low" | "saving" | "closest" | "rating";

const sortOptions: { value: SortKey; label: string }[] = [
  { value: "recommended", label: "Recommended" },
  { value: "price-low", label: "Price: low to high" },
  { value: "saving", label: "Biggest saving" },
  { value: "closest", label: "Closest to me" },
  { value: "rating", label: "Top rated" },
];

function savingOf(deal: Deal) {
  return deal.originalPrice - deal.price;
}

export function DealsBrowser({ deals }: { deals: Deal[] }) {
  const [category, setCategory] = useState<Category>("All");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("recommended");

  const countFor = (option: Category) =>
    option === "All"
      ? deals.length
      : deals.filter((deal) => deal.cuisine === option).length;

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const matches = deals.filter((deal) => {
      const matchesCategory =
        category === "All" || deal.cuisine === category;
      const haystack =
        `${deal.title} ${deal.restaurant} ${deal.area} ${deal.cuisine} ${deal.description}`.toLowerCase();
      return matchesCategory && (needle === "" || haystack.includes(needle));
    });

    const sorted = [...matches];
    switch (sort) {
      case "price-low":
        sorted.sort((a, b) => a.price - b.price);
        break;
      case "saving":
        sorted.sort((a, b) => savingOf(b) - savingOf(a));
        break;
      case "closest":
        sorted.sort((a, b) => a.distanceKm - b.distanceKm);
        break;
      case "rating":
        sorted.sort(
          (a, b) => b.rating - a.rating || b.reviews - a.reviews,
        );
        break;
      default:
        sorted.sort((a, b) => {
          const aHot = a.badge ? 1 : 0;
          const bHot = b.badge ? 1 : 0;
          return bHot - aHot || a.distanceKm - b.distanceKm;
        });
    }
    return sorted;
  }, [category, query, sort, deals]);

  const hasFilters = category !== "All" || query.trim() !== "";
  const clearFilters = () => {
    setCategory("All");
    setQuery("");
  };

  return (
    <section className="relative pb-20 pt-10 sm:pb-24">
      <div className="wrap">
        {/* Filter bar */}
        <div className="rounded-[1.75rem] border-2 border-ink bg-paper p-4 shadow-pop-sm sm:p-5">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <div
              role="group"
              aria-label="Filter by craving"
              className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1 xl:flex-wrap xl:overflow-visible xl:pb-0"
            >
              {categories.map((option) => {
                const active = category === option;
                return (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCategory(option)}
                    className={`inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border-2 px-4 text-sm font-bold transition-all ${
                      active
                        ? "border-ink bg-ink text-cream shadow-pop-sm"
                        : "border-ink/15 bg-cream text-ink hover:border-ink hover:bg-saffron-soft/50"
                    }`}
                  >
                    {option}
                    <span
                      className={`text-[0.7rem] font-extrabold ${
                        active ? "text-saffron" : "text-ink-soft/65"
                      }`}
                    >
                      {countFor(option)}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative flex-1 sm:w-64 sm:flex-none">
                <label htmlFor="browse-search" className="sr-only">
                  Search dishes or kitchens
                </label>
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
                <input
                  id="browse-search"
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search dish, kitchen, area…"
                  className="h-11 w-full rounded-full border-2 border-ink/15 bg-cream pl-10 pr-10 text-sm font-medium outline-none transition-colors placeholder:text-ink-soft/60 focus:border-ink focus:ring-2 focus:ring-saffron/50 [&::-webkit-search-cancel-button]:hidden"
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

              <div className="relative">
                <label htmlFor="browse-sort" className="sr-only">
                  Sort deals
                </label>
                <select
                  id="browse-sort"
                  value={sort}
                  onChange={(event) => setSort(event.target.value as SortKey)}
                  className="h-11 w-full cursor-pointer appearance-none rounded-full border-2 border-ink/15 bg-cream pl-4 pr-10 text-sm font-bold text-ink outline-none transition-colors hover:border-ink focus:border-ink focus:ring-2 focus:ring-saffron/50 sm:w-52"
                >
                  {sortOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Result meta */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <p
            aria-live="polite"
            className="text-sm font-semibold text-ink-soft"
          >
            <span className="font-display text-base font-extrabold text-ink">
              {filtered.length} {filtered.length === 1 ? "box" : "boxes"}
            </span>{" "}
            live in Karachi right now
            {hasFilters ? " matching your filters" : ""}.
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-paper px-3.5 py-1.5 text-xs font-bold text-ink transition-colors hover:bg-saffron"
            >
              <Close className="h-3.5 w-3.5" />
              Clear filters
            </button>
          )}
        </div>

        {/* Grid */}
        {filtered.length === 0 ? (
          <div className="animate-rise mt-8 flex flex-col items-center rounded-[2rem] border-2 border-dashed border-ink/25 bg-paper/60 px-6 py-16 text-center">
            <span className="dot-grid grid h-20 w-20 place-items-center rounded-full border-2 border-ink bg-cream shadow-pop-sm">
              <Search className="h-7 w-7 text-leaf" />
            </span>
            <h2 className="mt-5 font-display text-2xl font-extrabold tracking-tight">
              No rescues match that craving
            </h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-soft">
              {query.trim() !== ""
                ? `We couldn’t find “${query.trim()}” in Karachi today.`
                : `No ${category} boxes left in Karachi right now.`}{" "}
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
            key={`${category}|${sort}`}
            className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {filtered.map((deal, index) => (
              <div
                key={deal.id}
                className="animate-rise"
                style={{ animationDelay: `${Math.min(index, 5) * 55}ms` }}
              >
                <DealCard deal={deal} />
              </div>
            ))}
          </div>
        )}

        {/* Drop hint */}
        <div className="mt-12 flex flex-col items-start gap-4 rounded-[1.75rem] border-2 border-dashed border-ink/25 bg-paper/60 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border-2 border-ink bg-saffron">
              <Sparkle className="h-5 w-5" />
            </span>
            <div>
              <p className="font-display text-lg font-extrabold tracking-tight">
                New drops land every afternoon
              </p>
              <p className="mt-0.5 text-sm text-ink-soft">
                Kitchens list their extra trays between 2 PM and 6 PM — check
                back before dinner.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setCategory("All");
              setQuery("");
              setSort("recommended");
            }}
            className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full border-2 border-ink bg-ink px-5 font-display text-sm font-bold text-cream transition-colors hover:bg-leaf"
          >
            Show all boxes
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
