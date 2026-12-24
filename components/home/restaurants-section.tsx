import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Globe,
  Leaf,
  ShieldCheck,
  Store,
  Wallet,
} from "@/components/icons";
import { unsplashPhoto } from "@/lib/data";

const perks = [
  {
    title: "Zero listing fees",
    text: "You earn only when a box sells. We take a small commission on each sale.",
  },
  {
    title: "Next-day payouts",
    text: "Every sale is settled to your bank account or wallet within one working day.",
  },
  {
    title: "Free food-safety starter kit",
    text: "Labelling templates, a packaging checklist and a 10-minute team training video.",
  },
];

const bars = [
  { day: "M", value: 36 },
  { day: "T", value: 54 },
  { day: "W", value: 42 },
  { day: "T", value: 68 },
  { day: "F", value: 58 },
  { day: "S", value: 88 },
  { day: "S", value: 72 },
];

const listings = [
  {
    name: "Chicken Biryani Jumbo Box",
    meta: "Rs. 499 · 8 left",
    image: unsplashPhoto("1631515243349-e0cb75fb8d3a", 200),
    alt: "Chicken biryani box",
    live: true,
  },
  {
    name: "Naan, Karahi & Samosa Combo",
    meta: "Rs. 349 · Sold out",
    image: unsplashPhoto("1613292443284-8d10ef9383fe", 200),
    alt: "Naan, karahi and samosa combo",
    live: false,
  },
  {
    name: "Bun & Curry Combo",
    meta: "Rs. 299 · 3 left",
    image: unsplashPhoto("1606491956689-2ea866880c84", 200),
    alt: "Bun and curry combo box",
    live: true,
  },
];

export function RestaurantsSection() {
  return (
    <section
      id="for-restaurants"
      className="relative scroll-mt-24 overflow-hidden py-20 sm:py-24"
    >
      {/* Decorative background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -left-32 top-24 h-80 w-80 rounded-full bg-leaf/10 blur-3xl" />
        <div className="absolute -right-20 bottom-10 h-72 w-72 rounded-full bg-saffron/20 blur-3xl" />
      </div>

      <div className="wrap relative grid items-center gap-16 lg:grid-cols-[0.95fr_1.05fr] lg:gap-14">
        {/* ---------- Copy ---------- */}
        <div>
          <p className="eyebrow text-leaf">
            <Store className="h-4 w-4" />
            For restaurants &amp; bakeries
          </p>
          <h2 className="mt-3 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
            Your surplus is someone’s{" "}
            <span className="font-serif text-[1.08em] font-medium italic text-leaf">
              favourite meal.
            </span>
          </h2>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-ink-soft sm:text-lg">
            Stop binning perfectly good food. List end-of-day surplus, reach new
            customers, recover up to 40% of your costs — and look like the hero
            you are.
          </p>

          <ul className="mt-8 space-y-5">
            {perks.map((perk) => (
              <li key={perk.title} className="flex gap-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border-2 border-ink bg-leaf-tint shadow-pop-sm">
                  <Check className="h-5 w-5 text-leaf" strokeWidth={2.6} />
                </span>
                <div>
                  <h3 className="font-display text-lg font-extrabold leading-tight tracking-tight">
                    {perk.title}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-ink-soft">
                    {perk.text}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Link
              href="/signup"
              className="group inline-flex h-14 items-center gap-2.5 rounded-full border-2 border-ink bg-saffron px-7 font-display text-base font-bold text-ink shadow-pop transition-all hover:translate-x-[3px] hover:translate-y-[3px] hover:shadow-none"
            >
              List your kitchen
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </Link>
            <a
              href="mailto:salaam@bachatbites.pk?subject=Talk%20to%20the%20Bachat%20Bites%20team"
              className="inline-flex h-14 items-center gap-2 rounded-full border-2 border-ink bg-paper px-7 font-display text-base font-bold text-ink transition-colors hover:bg-ink hover:text-cream"
            >
              Talk to our team
            </a>
          </div>

          <p className="mt-5 flex items-start gap-2 text-xs font-semibold leading-relaxed text-ink-soft">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-leaf" />
            Onboarding takes under 10 minutes · No setup or monthly fees ·{" "}
            <Link
              href="/login"
              className="font-bold text-leaf underline decoration-saffron decoration-2 underline-offset-4 hover:text-ink"
            >
              Already a partner? Sign in
            </Link>
          </p>
        </div>

        {/* ---------- Dashboard mockup ---------- */}
        <div className="relative mx-auto w-full max-w-[560px] pb-6 lg:max-w-none">
          <div
            aria-hidden="true"
            className="absolute -inset-3 -rotate-[1.6deg] rounded-[2.4rem] border-2 border-ink bg-leaf-tint"
          />

          <div className="relative rounded-[2rem] border-2 border-ink bg-paper p-5 shadow-pop-lg sm:p-6 lg:rotate-[1deg]">
            {/* Window bar */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex gap-1.5" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-full border border-ink bg-chili" />
                <span className="h-2.5 w-2.5 rounded-full border border-ink bg-saffron" />
                <span className="h-2.5 w-2.5 rounded-full border border-ink bg-leaf" />
              </div>
              <span className="text-[0.65rem] font-extrabold uppercase tracking-[0.16em] text-ink-soft">
                Partner dashboard
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink/10 bg-leaf-tint px-2.5 py-1 text-[0.62rem] font-extrabold uppercase tracking-wider text-leaf-deep">
                <span className="h-1.5 w-1.5 rounded-full bg-leaf" />
                Live
              </span>
            </div>

            {/* Greeting */}
            <div className="mt-5 flex items-center justify-between gap-3">
              <div>
                <p className="font-display text-xl font-extrabold tracking-tight">
                  Salaam, Usman
                </p>
                <p className="mt-0.5 text-xs font-semibold text-ink-soft">
                  Dastarkhwan Foods · Clifton, Karachi
                </p>
              </div>
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border-2 border-ink bg-leaf font-display text-sm font-extrabold text-cream">
                DF
              </span>
            </div>

            {/* Revenue card */}
            <div className="relative mt-5 overflow-hidden rounded-[1.4rem] bg-ink p-5 text-cream">
              <div
                aria-hidden="true"
                className="dot-grid-light pointer-events-none absolute inset-0 opacity-40"
              />
              <div className="relative flex items-end justify-between gap-4">
                <div>
                  <p className="text-[0.65rem] font-extrabold uppercase tracking-[0.14em] text-cream/60">
                    Recovered this week
                  </p>
                  <p className="mt-1 font-display text-[2.1rem] font-extrabold leading-none tracking-tight">
                    Rs 18,400
                  </p>
                  <span className="mt-3 inline-flex items-center gap-1 rounded-full border-2 border-ink bg-saffron px-2.5 py-1 text-[0.68rem] font-extrabold text-ink">
                    +23% vs last week
                  </span>
                </div>
                <div
                  role="img"
                  aria-label="Bar chart of daily revenue, peaking on Saturday"
                  className="flex h-24 shrink-0 items-end gap-1.5"
                >
                  {bars.map((bar, index) => (
                    <div
                      key={index}
                      className="flex h-full flex-col items-center justify-end gap-1.5"
                    >
                      <span
                        className={`w-3 rounded-t-md ${
                          bar.value === 88 ? "bg-saffron" : "bg-cream/25"
                        }`}
                        style={{ height: `${bar.value}%` }}
                      />
                      <span className="text-[0.6rem] font-bold text-cream/50">
                        {bar.day}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Mini stats */}
            <div className="mt-3 grid grid-cols-2 gap-3">
              <div className="flex items-center gap-3 rounded-2xl border-2 border-ink/10 bg-cream p-3.5">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border-2 border-ink bg-leaf-tint">
                  <Leaf className="h-4 w-4 text-leaf" />
                </span>
                <div>
                  <p className="font-display text-lg font-extrabold leading-none">
                    42 boxes
                  </p>
                  <p className="mt-1 text-[0.68rem] font-semibold text-ink-soft">
                    rescued this week
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-2xl border-2 border-ink/10 bg-cream p-3.5">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border-2 border-ink bg-leaf-tint">
                  <Globe className="h-4 w-4 text-leaf" />
                </span>
                <div>
                  <p className="font-display text-lg font-extrabold leading-none">
                    38 kg
                  </p>
                  <p className="mt-1 text-[0.68rem] font-semibold text-ink-soft">
                    waste diverted
                  </p>
                </div>
              </div>
            </div>

            {/* Today's listings */}
            <div className="mt-5">
              <div className="flex items-center justify-between gap-3">
                <h4 className="text-[0.7rem] font-extrabold uppercase tracking-[0.14em] text-ink-soft">
                  Today’s listings
                </h4>
                <span className="text-xs font-bold text-leaf">
                  Manage boxes
                </span>
              </div>
              <ul className="mt-3 space-y-2.5">
                {listings.map((item) => (
                  <li
                    key={item.name}
                    className="flex items-center gap-3 rounded-2xl border-2 border-ink/10 bg-cream px-3 py-2.5"
                  >
                    <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl border-2 border-ink/10 bg-cream-deep">
                      <Image
                        src={item.image}
                        alt={item.alt}
                        fill
                        sizes="44px"
                        className="object-cover"
                      />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold leading-tight">
                        {item.name}
                      </p>
                      <p className="mt-0.5 text-[0.7rem] font-semibold text-ink-soft">
                        {item.meta}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-[0.64rem] font-extrabold ${
                        item.live
                          ? "border-2 border-ink bg-leaf text-cream"
                          : "border-2 border-ink/10 bg-cream-deep text-ink-soft"
                      }`}
                    >
                      {item.live ? "Live" : "Sold out"}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Floating payout card */}
          <div className="absolute -bottom-1 left-1 z-20 -rotate-[3deg] sm:left-4">
            <div className="flex items-center gap-3 rounded-2xl border-2 border-ink bg-saffron px-4 py-3 shadow-pop">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 border-ink bg-ink text-cream">
                <Wallet className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[0.62rem] font-extrabold uppercase tracking-[0.12em] text-ink/70">
                  Payout received
                </p>
                <p className="font-display text-sm font-extrabold text-ink">
                  Rs 12,600 · just now
                </p>
              </div>
            </div>
          </div>

          {/* Floating partner badge */}
          <div className="absolute -top-4 right-2 z-20 rotate-[3deg] sm:right-5">
            <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-leaf px-3.5 py-1.5 text-xs font-extrabold text-cream shadow-pop-sm">
              <Store className="h-4 w-4" />
              120+ partner kitchens
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
