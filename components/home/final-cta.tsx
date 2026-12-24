import Link from "next/link";
import { ArrowRight, Leaf, Sparkle } from "@/components/icons";
import { LogoMark } from "@/components/logo";

const receiptRows = [
  { label: "Surprise box", value: "Rs. 399" },
  { label: "Full menu price", value: "Rs. 1,100", strike: true },
  { label: "Food rescued", value: "0.8 kg" },
  { label: "CO₂e avoided", value: "2.0 kg" },
  { label: "Hero points", value: "+10", highlight: true },
];

const barcode = [3, 1, 2, 1, 3, 2, 1, 1, 2, 3, 1, 2, 1, 3, 1, 2];

export function FinalCta() {
  return (
    <section className="relative py-20 sm:py-24">
      <div className="wrap">
        <div className="relative overflow-hidden rounded-[2.5rem] border-2 border-ink bg-saffron px-6 py-12 shadow-pop-lg sm:px-12 sm:py-16 lg:px-16">
          {/* Decorations */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full border-[26px] border-ink/10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-chili/20 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="dot-grid pointer-events-none absolute inset-0 opacity-30 [mask-image:linear-gradient(to_left,black,transparent)]"
          />

          <div className="relative grid items-center gap-12 lg:grid-cols-[1.15fr_0.85fr]">
            {/* Copy */}
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-paper px-3.5 py-1.5 text-[0.68rem] font-extrabold uppercase tracking-[0.12em] text-ink">
                <Sparkle className="h-3.5 w-3.5" />
                Your next meal can do good
              </p>
              <h2 className="mt-5 max-w-xl font-display text-4xl font-extrabold leading-[1.02] tracking-tight text-ink sm:text-5xl lg:text-[3.35rem]">
                Good food. Half the price.{" "}
                <span className="block font-serif text-[1.1em] font-medium italic">
                  Full heart.
                </span>
              </h2>
              <p className="mt-5 max-w-lg text-base font-medium leading-relaxed text-ink/80 sm:text-lg">
                Rescue a box today, or turn your kitchen’s surplus into your
                next regular customer. Either way, everyone eats better tonight.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  href="/#deals"
                  className="group inline-flex h-14 items-center gap-2.5 rounded-full border-2 border-ink bg-ink px-7 font-display text-base font-bold text-cream shadow-[4px_4px_0_0_#fbf5e9] transition-all hover:translate-x-[3px] hover:translate-y-[3px] hover:shadow-none"
                >
                  Find food near me
                  <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                </Link>
                <Link
                  href="/#for-restaurants"
                  className="inline-flex h-14 items-center gap-2.5 rounded-full border-2 border-ink bg-paper px-7 font-display text-base font-bold text-ink transition-colors hover:bg-leaf hover:text-cream"
                >
                  List my kitchen
                </Link>
              </div>
            </div>

            {/* Good deed receipt */}
            <div className="relative mx-auto w-full max-w-[320px] lg:rotate-[2deg]">
              <span
                aria-hidden="true"
                className="absolute -top-3.5 left-1/2 z-10 h-6 w-24 -translate-x-1/2 -rotate-3 rounded-sm border-2 border-ink/10 bg-cream/85"
              />
              <div className="rounded-[1.5rem] border-2 border-ink bg-paper p-5 text-ink shadow-pop">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-display text-sm font-extrabold uppercase tracking-[0.1em]">
                      Good deed receipt
                    </p>
                    <p className="mt-0.5 text-[0.68rem] font-semibold text-ink-soft">
                      Rescue #BB-2026-0412
                    </p>
                  </div>
                  <LogoMark className="h-9 w-9" />
                </div>

                <div className="my-4 border-t-2 border-dashed border-ink/15" />

                <dl className="space-y-2.5 text-sm font-semibold">
                  {receiptRows.map((row) => (
                    <div
                      key={row.label}
                      className="flex items-center justify-between gap-3"
                    >
                      <dt className="text-ink-soft">{row.label}</dt>
                      <dd
                        className={
                          row.highlight
                            ? "font-extrabold text-leaf"
                            : row.strike
                              ? "text-ink-soft/70 line-through"
                              : "font-bold"
                        }
                      >
                        {row.value}
                      </dd>
                    </div>
                  ))}
                </dl>

                <div className="my-4 border-t-2 border-dashed border-ink/15" />

                <div className="flex items-end justify-between gap-3">
                  <div>
                    <p className="text-[0.62rem] font-extrabold uppercase tracking-[0.14em] text-ink-soft">
                      You paid
                    </p>
                    <p className="font-display text-[1.8rem] font-extrabold leading-tight">
                      Rs. 399
                    </p>
                  </div>
                  <div
                    aria-hidden="true"
                    className="flex h-10 items-stretch gap-[3px]"
                  >
                    {barcode.map((width, index) => (
                      <span
                        key={index}
                        className="block bg-ink"
                        style={{ width: `${width}px` }}
                      />
                    ))}
                  </div>
                </div>

                <p className="mt-4 flex items-center justify-center gap-1.5 rounded-full border-2 border-ink bg-leaf-tint px-3 py-1.5 text-[0.66rem] font-extrabold uppercase tracking-wider text-leaf-deep">
                  <Leaf className="h-3.5 w-3.5 shrink-0" />
                  Rescued by Bachat Bites
                </p>
              </div>

              <div className="absolute -bottom-5 -right-3 hidden rotate-[-5deg] rounded-2xl border-2 border-ink bg-paper px-3.5 py-2 shadow-pop-sm sm:block">
                <p className="text-[0.6rem] font-extrabold uppercase tracking-[0.12em] text-ink-soft">
                  This week
                </p>
                <p className="font-display text-sm font-extrabold">
                  318 boxes rescued
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
