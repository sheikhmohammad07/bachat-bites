import type { Metadata } from "next";
import Link from "next/link";
import { LogoMark } from "@/components/logo";
import {
  ArrowRight,
  ShieldCheck,
  Sparkle,
  Store,
  Users,
  Utensils,
} from "@/components/icons";

export const metadata: Metadata = {
  title: "Log in — Bachat Bites",
  description:
    "Pick a demo workspace: order surplus food as a foodie, manage listings as a restaurant partner, or run the Karachi marketplace as a super admin.",
};

const roles = [
  {
    href: "/deals",
    label: "I’m a foodie",
    title: "Order surplus food",
    description:
      "Browse today’s rescued boxes across Karachi, reserve your favourites and pick them up before closing time.",
    cta: "Browse today’s deals",
    icon: Utensils,
    tint: "bg-saffron",
    badge: "Customer",
  },
  {
    href: "/restaurant",
    label: "Restaurant manager",
    title: "Run your kitchen",
    description:
      "List today’s extra boxes, track incoming orders, mark pickups as collected and follow your payouts.",
    cta: "Open partner dashboard",
    icon: Store,
    tint: "bg-leaf-tint",
    badge: "Partner",
  },
  {
    href: "/admin",
    label: "Super admin",
    title: "Command the city",
    description:
      "Verify new kitchens, watch live orders across Karachi, settle payouts and keep an eye on marketplace health.",
    cta: "Open admin console",
    icon: ShieldCheck,
    tint: "bg-chili-soft",
    badge: "HQ",
  },
];

export default function LoginPage() {
  return (
    <div className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="dot-grid pointer-events-none absolute inset-0 opacity-40"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-saffron/30 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-leaf/20 blur-3xl"
      />

      <div className="wrap relative py-14 sm:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          {/* Brand panel */}
          <div className="relative overflow-hidden rounded-[2rem] border-2 border-ink bg-ink p-8 text-cream shadow-pop-lg sm:p-10">
            <div
              aria-hidden="true"
              className="dot-grid-light pointer-events-none absolute inset-0 opacity-40"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-saffron/25 blur-3xl"
            />
            <div className="relative">
              <span className="inline-flex items-center gap-2 rounded-full border-2 border-cream/20 bg-cream/[0.06] px-3 py-1.5 text-[0.68rem] font-extrabold uppercase tracking-[0.16em] text-saffron">
                <Sparkle className="h-3.5 w-3.5" />
                Demo sign in
              </span>
              <div className="mt-6 flex items-center gap-3">
                <span className="grid h-14 w-14 place-items-center rounded-2xl border-2 border-cream bg-saffron text-ink shadow-[4px_4px_0_0_#fbf5e9]">
                  <LogoMark className="h-8 w-8" />
                </span>
                <div>
                  <p className="font-display text-2xl font-extrabold tracking-tight">
                    Bachat Bites
                  </p>
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-cream/50">
                    Karachi · Pakistan
                  </p>
                </div>
              </div>

              <h1 className="mt-8 font-display text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl">
                Achha khana.{" "}
                <span className="font-serif font-medium italic text-saffron">
                  Aadhi qeemat.
                </span>
              </h1>
              <p className="mt-4 max-w-md text-base leading-relaxed text-cream/70">
                One kitchen’s surplus is another family’s dinner. Choose a
                workspace below — each one is a live, fully interactive preview
                stocked with demo data for Karachi.
              </p>

              <dl className="mt-8 grid grid-cols-3 gap-3">
                {[
                  { value: "8", label: "Neighbourhoods" },
                  { value: "40+", label: "Partner kitchens" },
                  { value: "12k+", label: "Meals rescued" },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-2xl border-2 border-cream/15 bg-cream/[0.06] px-3 py-3"
                  >
                    <dt className="sr-only">{stat.label}</dt>
                    <dd className="font-display text-2xl font-extrabold leading-none">
                      {stat.value}
                    </dd>
                    <dd className="mt-1.5 text-[0.68rem] font-semibold text-cream/55">
                      {stat.label}
                    </dd>
                  </div>
                ))}
              </dl>

              <p className="mt-8 flex items-start gap-2.5 rounded-2xl border-2 border-dashed border-cream/20 px-4 py-3 text-xs font-semibold leading-relaxed text-cream/55">
                <Users className="mt-0.5 h-4 w-4 shrink-0 text-saffron" />
                No password needed while we’re in preview. MongoDB-backed
                accounts and real auth land in the next milestone.
              </p>
            </div>
          </div>

          {/* Role chooser */}
          <div>
            <p className="eyebrow text-leaf">
              <span className="h-2 w-2 rounded-full bg-chili" />
              Choose your role
            </p>
            <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              Where do you want to{" "}
              <span className="font-serif text-[1.08em] font-medium italic text-leaf">
                go?
              </span>
            </h2>

            <ul className="mt-7 space-y-4">
              {roles.map((role) => {
                const Icon = role.icon;
                return (
                  <li key={role.href}>
                    <Link
                      href={role.href}
                      className="group flex flex-col gap-5 rounded-[1.75rem] border-2 border-ink bg-paper p-6 shadow-[6px_6px_0_0_rgba(20,35,27,0.92)] transition-all hover:translate-x-[3px] hover:translate-y-[3px] hover:shadow-none sm:flex-row sm:items-center"
                    >
                      <span
                        className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl border-2 border-ink ${role.tint}`}
                      >
                        <Icon className="h-6 w-6" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full border-2 border-ink bg-cream px-2.5 py-0.5 text-[0.62rem] font-extrabold uppercase tracking-[0.12em] text-ink">
                            {role.badge}
                          </span>
                          <span className="text-xs font-bold text-ink-soft">
                            {role.label}
                          </span>
                        </div>
                        <p className="mt-1.5 font-display text-xl font-extrabold tracking-tight">
                          {role.title}
                        </p>
                        <p className="mt-1 text-sm leading-relaxed text-ink-soft">
                          {role.description}
                        </p>
                        <p className="mt-3 inline-flex items-center gap-1.5 font-display text-sm font-extrabold text-leaf">
                          {role.cta}
                          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                        </p>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>

            <p className="mt-6 text-center text-xs font-semibold text-ink-soft sm:text-left">
              Just here to look around?{" "}
              <Link
                href="/"
                className="font-bold text-leaf underline decoration-saffron decoration-2 underline-offset-4 hover:text-ink"
              >
                Back to the homepage
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
