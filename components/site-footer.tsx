import Link from "next/link";
import { Logo } from "@/components/logo";
import { NewsletterForm } from "@/components/newsletter-form";
import { MapPin, ShieldCheck } from "@/components/icons";

const exploreLinks = [
  { label: "Today’s deals", href: "/deals" },
  { label: "My orders", href: "/orders" },
  { label: "How it works", href: "/#how-it-works" },
  { label: "For restaurants", href: "/#for-restaurants" },
  { label: "Our impact", href: "/#impact" },
  { label: "FAQs", href: "/#faq" },
  { label: "Sign in", href: "/login" },
  { label: "Create account", href: "/signup" },
];

const partnerLinks = [
  { label: "Partner dashboard", href: "/restaurant" },
  { label: "Admin console", href: "/admin" },
  {
    label: "List your kitchen",
    href: "mailto:partners@bachatbites.pk?subject=List%20my%20kitchen%20on%20Bachat%20Bites",
  },
  {
    label: "Partner handbook",
    href: "mailto:partners@bachatbites.pk?subject=Send%20me%20the%20partner%20handbook",
  },
  { label: "Food safety promise", href: "/#faq" },
  { label: "Talk to the team", href: "mailto:salaam@bachatbites.pk" },
];

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden border-t-2 border-ink bg-ink text-cream">
      <div
        aria-hidden="true"
        className="dot-grid-light pointer-events-none absolute inset-0 opacity-40"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-leaf/30 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-saffron/15 blur-3xl"
      />

      <div className="wrap relative">
        <div className="grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-[1.2fr_0.65fr_0.65fr_1.2fr] lg:gap-10">
          {/* Brand */}
          <div className="sm:col-span-2 lg:col-span-1">
            <Logo light />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-cream/70">
              Karachi’s surplus-food marketplace. We help local kitchens sell
              what they’d otherwise waste — and help you eat brilliantly for
              less.
            </p>
            <p
              dir="rtl"
              lang="ur"
              className="mt-5 w-fit font-urdu text-lg leading-[2.4] text-saffron"
            >
              اچھا کھانا، آدھی قیمت
            </p>
            <p className="mt-1 flex items-start gap-2 text-xs font-semibold leading-relaxed text-cream/60">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-saffron" />
              Pickup across 8 Karachi neighbourhoods — Clifton, Bahadurabad,
              Gulshan-e-Iqbal, DHA &amp; more
            </p>
          </div>

          {/* Explore */}
          <div>
            <h3 className="font-display text-sm font-extrabold uppercase tracking-[0.14em] text-saffron">
              Explore
            </h3>
            <ul className="mt-5 space-y-3">
              {exploreLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm font-medium text-cream/70 transition-colors hover:text-saffron"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Partners */}
          <div>
            <h3 className="font-display text-sm font-extrabold uppercase tracking-[0.14em] text-saffron">
              For partners
            </h3>
            <ul className="mt-5 space-y-3">
              {partnerLinks.map((link) => (
                <li key={link.label}>
                  {link.href.startsWith("mailto:") ? (
                    <a
                      href={link.href}
                      className="text-sm font-medium text-cream/70 transition-colors hover:text-saffron"
                    >
                      {link.label}
                    </a>
                  ) : (
                    <Link
                      href={link.href}
                      className="text-sm font-medium text-cream/70 transition-colors hover:text-saffron"
                    >
                      {link.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter */}
          <div className="sm:col-span-2 lg:col-span-1">
            <h3 className="font-display text-xl font-extrabold tracking-tight">
              Get first dibs on the best boxes.
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-cream/65">
              One short email a week — new kitchens, fresh drops, zero spam.
            </p>
            <NewsletterForm />
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t-2 border-cream/10 py-6 text-xs font-semibold text-cream/55 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © 2026 Bachat Bites · Made with{" "}
            <span className="text-chili" aria-hidden="true">
              ♥
            </span>{" "}
            in Karachi, Pakistan
          </p>
          <p className="inline-flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-saffron" />
            Halal partners only · Food safety first
          </p>
        </div>
      </div>
    </footer>
  );
}
