"use client";

import { useMemo, useState, type CSSProperties } from "react";
import { Globe, Leaf, Wallet } from "@/components/icons";
import { formatRs } from "@/lib/data";

const MIN_BOXES = 1;
const MAX_BOXES = 14;
const DEFAULT_BOXES = 4;
const WEEKS_PER_MONTH = 4.33;
const RUPEE_SAVING_PER_BOX = 420;
const KG_PER_BOX = 0.75;
const CO2_PER_KG = 2.5;

export function SavingsCalculator() {
  const [boxes, setBoxes] = useState(DEFAULT_BOXES);
  const fill = ((boxes - MIN_BOXES) / (MAX_BOXES - MIN_BOXES)) * 100;

  const results = useMemo(() => {
    const monthlyBoxes = boxes * WEEKS_PER_MONTH;
    const rupeesMonthly =
      Math.round((monthlyBoxes * RUPEE_SAVING_PER_BOX) / 10) * 10;
    const foodMonthly = monthlyBoxes * KG_PER_BOX;
    const co2Monthly = foodMonthly * CO2_PER_KG;
    return {
      rupeesMonthly,
      foodMonthly,
      co2Monthly,
      rupeesYearly: Math.round((rupeesMonthly * 12) / 100) * 100,
      foodYearly: Math.round(foodMonthly * 12),
    };
  }, [boxes]);

  return (
    <div className="relative">
      <div
        aria-hidden="true"
        className="absolute -inset-3 rotate-[1.2deg] rounded-[2rem] border-2 border-ink bg-leaf"
      />
      <div className="relative rounded-[1.8rem] border-2 border-ink bg-cream p-6 text-ink shadow-[8px_8px_0_0_#f5b324] sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="eyebrow text-leaf">Crunch your numbers</p>
            <h3 className="mt-2 font-display text-2xl font-extrabold tracking-tight sm:text-[1.7rem]">
              What will you rescue?
            </h3>
          </div>
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border-2 border-ink bg-saffron shadow-pop-sm">
            <Leaf className="h-6 w-6" />
          </span>
        </div>

        <div className="mt-7">
          <div className="flex items-end justify-between gap-3">
            <label
              htmlFor="boxes-per-week"
              className="text-sm font-bold text-ink"
            >
              Rescue boxes per week
            </label>
            <output
              htmlFor="boxes-per-week"
              className="rounded-full border-2 border-ink bg-saffron px-3.5 py-1 font-display text-sm font-extrabold text-ink"
            >
              {boxes} {boxes === 1 ? "box" : "boxes"}
            </output>
          </div>
          <input
            id="boxes-per-week"
            type="range"
            min={MIN_BOXES}
            max={MAX_BOXES}
            step={1}
            value={boxes}
            onChange={(event) => setBoxes(Number(event.target.value))}
            aria-valuetext={`${boxes} ${boxes === 1 ? "box" : "boxes"} per week`}
            className="bb-range mt-4"
            style={{ "--fill": `${fill}%` } as CSSProperties}
          />
          <div className="mt-2 flex justify-between text-[0.7rem] font-bold text-ink-soft">
            <span>1 box</span>
            <span>14 boxes</span>
          </div>
        </div>

        <div
          aria-live="polite"
          className="mt-6 grid gap-3 sm:grid-cols-3"
        >
          <div className="rounded-2xl border-2 border-ink/10 bg-paper p-4">
            <span className="grid h-8 w-8 place-items-center rounded-xl border-2 border-ink bg-saffron">
              <Wallet className="h-4 w-4" />
            </span>
            <p className="mt-3 font-display text-2xl font-extrabold leading-none tracking-tight">
              Rs {formatRs(results.rupeesMonthly)}
            </p>
            <p className="mt-1.5 text-[0.68rem] font-extrabold uppercase tracking-wider text-ink-soft">
              Saved / month
            </p>
          </div>
          <div className="rounded-2xl border-2 border-ink/10 bg-paper p-4">
            <span className="grid h-8 w-8 place-items-center rounded-xl border-2 border-ink bg-leaf-tint">
              <Leaf className="h-4 w-4 text-leaf" />
            </span>
            <p className="mt-3 font-display text-2xl font-extrabold leading-none tracking-tight">
              {results.foodMonthly.toFixed(1)} kg
            </p>
            <p className="mt-1.5 text-[0.68rem] font-extrabold uppercase tracking-wider text-ink-soft">
              Food rescued / month
            </p>
          </div>
          <div className="rounded-2xl border-2 border-ink/10 bg-paper p-4">
            <span className="grid h-8 w-8 place-items-center rounded-xl border-2 border-ink bg-leaf-tint">
              <Globe className="h-4 w-4 text-leaf" />
            </span>
            <p className="mt-3 font-display text-2xl font-extrabold leading-none tracking-tight">
              {results.co2Monthly.toFixed(1)} kg
            </p>
            <p className="mt-1.5 text-[0.68rem] font-extrabold uppercase tracking-wider text-ink-soft">
              CO₂e avoided / month
            </p>
          </div>
        </div>

        <p className="mt-5 rounded-2xl border-2 border-ink bg-leaf-tint px-4 py-3.5 text-sm font-semibold leading-relaxed text-leaf-deep">
          At this pace you’d save about{" "}
          <span className="font-display font-extrabold">
            Rs {formatRs(results.rupeesYearly)}
          </span>{" "}
          and rescue{" "}
          <span className="font-display font-extrabold">
            {results.foodYearly} kg
          </span>{" "}
          of food in a year.
        </p>
        <p className="mt-3 text-[0.7rem] font-medium leading-relaxed text-ink-soft/80">
          A rough estimate based on an average saving of Rs {RUPEE_SAVING_PER_BOX}{" "}
          per box and {KG_PER_BOX} kg of food rescued per box.
        </p>
      </div>
    </div>
  );
}
