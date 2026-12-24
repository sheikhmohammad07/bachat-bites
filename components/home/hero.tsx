import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Clock,
  Leaf,
  ShieldCheck,
  Sparkle,
  Star,
  Store,
} from "@/components/icons";
import { unsplashPhoto } from "@/lib/data";

const avatars = [
  { initials: "AK", className: "bg-saffron text-ink" },
  { initials: "HR", className: "bg-leaf text-cream" },
  { initials: "SZ", className: "bg-chili text-cream" },
  { initials: "MU", className: "bg-cream-deep text-ink" },
];

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      {/* Decorative background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -left-28 top-10 h-80 w-80 rounded-full bg-saffron/25 blur-3xl" />
        <div className="absolute -right-24 bottom-0 h-96 w-96 rounded-full bg-leaf/15 blur-3xl" />
        <div className="dot-grid absolute inset-x-0 top-0 h-[430px] opacity-50 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
      </div>

      <div className="wrap relative grid items-center gap-16 pb-16 pt-10 sm:pt-14 lg:grid-cols-[1.04fr_0.96fr] lg:gap-8 lg:pb-24 lg:pt-16">
        {/* ---------- Copy ---------- */}
        <div className="relative z-10">
          <div className="inline-flex flex-wrap items-center gap-x-2 gap-y-1 rounded-full border-2 border-ink/10 bg-paper px-4 py-2 text-xs font-bold text-ink sm:text-[0.82rem]">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full rounded-full bg-leaf opacity-60 motion-safe:animate-ping" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-leaf" />
            </span>
            Karachi’s surplus-food marketplace
            <span className="text-ink/20" aria-hidden="true">
              |
            </span>
            <span className="font-semibold text-ink-soft">
              Pickup across the city
            </span>
          </div>

          <h1 className="mt-6 font-display text-[2.85rem] font-extrabold leading-[0.98] tracking-[-0.035em] text-ink sm:text-6xl lg:text-[4.35rem] xl:text-[4.9rem]">
            Achha khana.
            <span className="relative mt-1.5 block w-fit text-leaf">
              Aadhi qeemat.
              <svg
                aria-hidden="true"
                viewBox="0 0 300 12"
                preserveAspectRatio="none"
                className="absolute -bottom-2 left-0 h-3 w-[99%] text-saffron sm:-bottom-3 sm:h-4"
              >
                <path
                  d="M3 8.5C62 2.8 150 2 297 6.2"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="5.5"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>

          <p className="mt-8 max-w-xl text-base leading-relaxed text-ink-soft sm:text-lg">
            Your favourite Karachi kitchens made a little extra today. Grab it
            for{" "}
            <span className="font-serif text-[1.12em] font-semibold italic text-leaf">
              up to 60% off
            </span>{" "}
            — packed fresh, never reheated. They waste less, you pay less, and
            Karachi wins twice.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              href="/deals"
              className="group inline-flex h-14 items-center gap-2.5 rounded-full border-2 border-ink bg-saffron px-7 font-display text-base font-bold text-ink shadow-pop transition-all hover:translate-x-[3px] hover:translate-y-[3px] hover:shadow-none"
            >
              Order food
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              href="/#for-restaurants"
              className="inline-flex h-14 items-center gap-2.5 rounded-full border-2 border-ink bg-paper px-7 font-display text-base font-bold text-ink transition-colors hover:bg-ink hover:text-cream"
            >
              I’m a restaurant
              <Store className="h-5 w-5" />
            </Link>
          </div>

          <p className="mt-4 text-xs font-semibold text-ink-soft">
            New here?{" "}
            <Link
              href="/signup"
              className="font-display font-extrabold text-leaf underline decoration-saffron decoration-2 underline-offset-4 transition-colors hover:text-ink"
            >
              Create a free account
            </Link>{" "}
            · Already a member?{" "}
            <Link
              href="/login"
              className="font-display font-extrabold text-leaf underline decoration-saffron decoration-2 underline-offset-4 transition-colors hover:text-ink"
            >
              Sign in
            </Link>
          </p>

          <p className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-semibold text-ink-soft">
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 text-leaf" strokeWidth={2.6} />
              Free to reserve
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 text-leaf" strokeWidth={2.6} />
              Pay at pickup
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 text-leaf" strokeWidth={2.6} />
              No app download
            </span>
          </p>

          {/* Social proof */}
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-5">
            <div className="flex items-center gap-3">
              <div className="flex -space-x-2.5" aria-hidden="true">
                {avatars.map((avatar) => (
                  <span
                    key={avatar.initials}
                    className={`grid h-10 w-10 place-items-center rounded-full border-2 border-ink font-display text-[0.65rem] font-extrabold ${avatar.className}`}
                  >
                    {avatar.initials}
                  </span>
                ))}
              </div>
              <div>
                <p className="flex items-center gap-1.5 text-sm font-bold">
                  <Star className="h-4 w-4 text-ink" />
                  4.9
                  <span className="font-semibold text-ink-soft">
                    from 3,200+ foodies
                  </span>
                </p>
                <p className="mt-0.5 text-xs font-semibold text-ink-soft">
                  12,480 meals rescued &amp; counting
                </p>
              </div>
            </div>
            <span
              aria-hidden="true"
              className="hidden h-10 w-px bg-ink/10 sm:block"
            />
            <p
              dir="rtl"
              lang="ur"
              className="font-urdu text-xl leading-[2.3] text-leaf"
            >
              اچھا کھانا، آدھی قیمت
            </p>
          </div>
        </div>

        {/* ---------- Visual collage ---------- */}
        <div className="relative z-10 mx-auto w-full max-w-[520px] pb-6 lg:max-w-[560px]">
          {/* Main arch photo */}
          <div className="relative mx-auto w-[86%] pt-7">
            <div
              aria-hidden="true"
              className="absolute inset-x-[-6%] bottom-[-3%] top-0 rounded-t-full rounded-b-[3rem] border-2 border-ink bg-saffron"
            />
            <div className="relative aspect-[4/5] overflow-hidden rounded-t-full rounded-b-[2.6rem] border-2 border-ink bg-leaf-tint shadow-pop-lg">
              <Image
                src={unsplashPhoto("1631515243349-e0cb75fb8d3a", 1000)}
                alt="A bowl of chicken biryani topped with a chicken leg piece and fresh coriander"
                fill
                priority
                sizes="(min-width: 1024px) 480px, 80vw"
                className="object-cover transition-transform duration-700 hover:scale-105"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-ink/55 via-ink/0 to-transparent"
              />
              <span className="absolute bottom-5 left-1/2 inline-flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full border-2 border-ink bg-cream px-3.5 py-1.5 text-[0.7rem] font-extrabold text-ink shadow-pop-sm">
                <ShieldCheck className="h-4 w-4 shrink-0 text-leaf" />
                Same-day fresh · Halal
              </span>
            </div>
          </div>

          {/* Sparkles */}
          <Sparkle
            aria-hidden="true"
            className="absolute -left-1 top-2 h-7 w-7 text-chili sm:left-2"
          />
          <Sparkle
            aria-hidden="true"
            className="absolute bottom-[38%] right-0 hidden h-5 w-5 text-leaf sm:block"
          />

          {/* Floating price card */}
          <div className="animate-floaty absolute bottom-[13%] -left-1 z-20 w-[228px] -rotate-[4deg] sm:left-0 sm:w-[250px] lg:-left-8">
            <div className="rounded-2xl border-2 border-ink bg-paper p-4 shadow-pop">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[0.65rem] font-extrabold uppercase tracking-[0.14em] text-ink-soft">
                  Rescue of the day
                </span>
                <span className="rounded-full border-2 border-ink bg-chili px-2 py-0.5 text-[0.68rem] font-extrabold text-cream">
                  −58%
                </span>
              </div>
              <p className="mt-2 font-display text-[1.08rem] font-extrabold leading-tight">
                Chicken Biryani Jumbo Box
              </p>
              <p className="text-xs font-semibold text-ink-soft">
                Biryani Bazaar · Bahadurabad
              </p>
              <div className="mt-2.5 flex items-baseline gap-2">
                <span className="font-display text-2xl font-extrabold">
                  Rs. 499
                </span>
                <span className="text-sm font-semibold text-ink-soft/70 line-through">
                  Rs. 1,200
                </span>
              </div>
            </div>
          </div>

          {/* Floating pickup card */}
          <div className="animate-floaty-delayed absolute right-0 top-[8%] z-20 rotate-[3deg] sm:-right-1 lg:-right-4">
            <div className="flex items-center gap-3 rounded-2xl border-2 border-ink bg-paper px-4 py-3 shadow-pop">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 border-ink bg-leaf-tint">
                <Clock className="h-5 w-5 text-leaf" />
              </span>
              <div>
                <p className="text-[0.65rem] font-extrabold uppercase tracking-[0.12em] text-ink-soft">
                  Next pickup
                </p>
                <p className="font-display text-sm font-extrabold">
                  8:00 – 10:00 PM
                </p>
              </div>
            </div>
          </div>

          {/* Rotating badge */}
          <div className="absolute bottom-0 right-[2%] z-20 hidden h-28 w-28 sm:block">
            <div className="relative h-full w-full rounded-full border-2 border-ink bg-saffron shadow-pop-sm">
              <svg
                viewBox="0 0 100 100"
                aria-hidden="true"
                className="animate-spin-slow absolute inset-0 h-full w-full"
              >
                <defs>
                  <path
                    id="hero-badge-circle"
                    d="M50,50 m-37,0 a37,37 0 1,1 74,0 a37,37 0 1,1 -74,0"
                  />
                </defs>
                <text
                  className="fill-ink font-display"
                  style={{
                    fontSize: "9px",
                    fontWeight: 800,
                    letterSpacing: "0.2px",
                  }}
                >
                  <textPath href="#hero-badge-circle">
                    SAVE FOOD · SAVE MONEY · SAVE PAKISTAN
                  </textPath>
                </text>
              </svg>
              <span className="absolute inset-0 grid place-items-center">
                <Leaf className="h-7 w-7 text-ink" strokeWidth={2} />
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
