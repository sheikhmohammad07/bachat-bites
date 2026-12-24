"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { DealCard } from "@/components/deal-card";
import {
  ArrowRight,
  Close,
  MapPin,
  Search,
} from "@/components/icons";
import { categories, type Category, type Deal } from "@/lib/data";

export function DealsSection({ deals }: { deals: Deal[] }) {
  const [category, setCategory] = useState<Category>("All");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return deals.filter((deal) => {
      const matchesCategory =
        category === "All" || deal.cuisine === category;
      const haystack =
        `${deal.title} ${deal.restaurant} ${deal.area} ${deal.cuisine} ${deal.description}`.toLowerCase();
      return matchesCategory && (needle === "" || haystack.includes(needle));
    });
  }, [category, query, deals]);

  const countFor = (option: Category) =>
    option === "All"
      ? deals.length
      : deals.filter((deal) => deal.cuisine === option).length;

  const hasFilters = category !== "All" || query.trim() !== "";
  const clearFilters = () => {
    setCategory("All");
    setQuery("");
  };

  return (
    <section id="deals" className="relative scroll-mt-24 py-20 sm:py-24">
      <div className="wrap">
        {/* Heading + coverage card */}
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="eyebrow text-leaf">
              <span className="h-2 w-2 rounded-full bg-chili motion-safe:animate-pulse" />
              Live right now in Karachi
            </p>
            <h2 className="mt-3 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
              Today’s rescues,{" "}
              <span className="font-serif text-[1.08em] font-medium italic text-leaf">
                near you.
              </span>
            </h2>
            <p className="mt-4 text-ink-soft sm:text-lg">
              Fresh surplus boxes from Karachi’s top-rated kitchens — listed
              today, picked up today. When they’re gone, they’re gone.
            </p>
          </div>

          <div className="flex w-fit max-w-full flex-col items-start gap-2">
            <div className="inline-flex items-center gap-3 rounded-[1.5rem] border-2 border-ink bg-paper py-2.5 pl-3 pr-5 shadow-pop-sm">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border-2 border-ink bg-saffron">
                <MapPin className="h-5 w-5" />
              </span>
              <div>
                <p className="font-display text-base font-extrabold leading-none tracking-tight">
                  Karachi <span className="text-ink-soft">only</span>
                </p>
                <p className="mt-1 text-xs font-semibold text-ink-soft">
                  8 neighbourhoods · Pickup only
                </p>
              </div>
            </div>
            <p className="pl-1 text-xs font-semibold text-ink-soft">
              No delivery fees, ever.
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
            key={category}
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

        {/* Footnote */}
        <p
          aria-live="polite"
          className="mt-9 text-center text-sm text-ink-soft"
        >
          Showing {filtered.length} of {deals.length} live rescues in Karachi
          {hasFilters ? " with your filters" : ""}.{" "}
          <Link
            href="/#for-restaurants"
            className="font-bold text-leaf underline decoration-saffron decoration-2 underline-offset-4 transition-colors hover:text-ink"
          >
            Know a kitchen with surplus? Send them our way →
          </Link>
        </p>
      </div>
    </section>
  );
}
