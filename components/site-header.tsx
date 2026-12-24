"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/logo";
import { useCart } from "@/components/cart-provider";
import { ArrowRight, Bag, Close, LogOut, Menu } from "@/components/icons";

export type HeaderUser = {
  name: string;
  initials: string;
  role: "foodie" | "restaurant" | "admin";
  roleLabel: string;
};

const links = [
  { label: "Deals", href: "/deals" },
  { label: "How it works", href: "/#how-it-works" },
  { label: "Restaurants", href: "/#for-restaurants" },
  { label: "Impact", href: "/#impact" },
  { label: "My orders", href: "/orders" },
];

const mobileExtra = [
  { label: "FAQs", href: "/#faq" },
  { label: "Sign in", href: "/login" },
  { label: "Create account", href: "/signup" },
];

function homeForUser(role: HeaderUser["role"]) {
  if (role === "restaurant") return "/restaurant";
  if (role === "admin") return "/admin";
  return "/account";
}

function dashboardLabel(role: HeaderUser["role"]) {
  if (role === "restaurant") return "Partner workspace";
  if (role === "admin") return "Admin console";
  return "My dashboard";
}

export function SiteHeader({ user = null }: { user?: HeaderUser | null }) {
  const router = useRouter();
  const { count, open } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const signOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch (error) {
      console.error("[header] sign-out request failed", error);
    }
    setSigningOut(false);
    setMobileOpen(false);
    router.push("/");
    router.refresh();
  };

  return (
    <header
      className={`sticky top-0 z-50 border-b-2 backdrop-blur-xl transition-[background-color,border-color,box-shadow] duration-300 ${
        scrolled || mobileOpen
          ? "border-ink/10 bg-cream/90 shadow-[0_12px_32px_-24px_rgba(20,35,27,0.6)]"
          : "border-transparent bg-cream/65"
      }`}
    >
      <div className="wrap flex h-[4.5rem] items-center justify-between gap-4">
        <Logo />

        {/* Desktop nav */}
        <nav
          aria-label="Primary"
          className="hidden items-center gap-0.5 rounded-full border-2 border-ink/10 bg-paper/70 p-1.5 lg:flex"
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-full px-3.5 py-2 text-sm font-bold text-ink-soft transition-colors hover:bg-ink hover:text-cream"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {user ? (
            <>
              <Link
                href={homeForUser(user.role)}
                aria-label={`Open your ${dashboardLabel(user.role)}`}
                className="hidden items-center gap-2 rounded-full border-2 border-ink bg-paper py-1 pl-1 pr-4 shadow-pop-sm transition-colors hover:bg-saffron-soft md:inline-flex"
              >
                <span className="grid h-8 w-8 place-items-center rounded-full border-2 border-ink bg-saffron font-display text-[0.7rem] font-extrabold text-ink">
                  {user.initials}
                </span>
                <span className="leading-tight">
                  <span className="block max-w-28 truncate text-xs font-extrabold text-ink">
                    {user.name.split(" ")[0]}
                  </span>
                  <span className="block text-[0.6rem] font-bold text-ink-soft">
                    {dashboardLabel(user.role)}
                  </span>
                </span>
              </Link>
              <button
                type="button"
                onClick={signOut}
                disabled={signingOut}
                aria-label="Sign out"
                title="Sign out"
                className="hidden h-11 w-11 place-items-center rounded-full border-2 border-ink bg-paper text-ink-soft transition-colors hover:bg-chili-soft hover:text-ink disabled:cursor-wait disabled:opacity-60 md:grid"
              >
                <LogOut className={`h-4.5 w-4.5 ${signingOut ? "motion-safe:animate-pulse" : ""}`} />
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="hidden rounded-full px-3 py-2 text-sm font-bold text-ink-soft transition-colors hover:bg-paper hover:text-ink md:inline-flex"
              >
                Sign in
              </Link>

              <Link
                href="/signup"
                className="hidden h-11 items-center rounded-full border-2 border-ink bg-paper px-4 font-display text-sm font-bold text-ink transition-colors hover:bg-saffron md:inline-flex"
              >
                Sign up
              </Link>
            </>
          )}

          <button
            type="button"
            onClick={open}
            aria-label={`Open rescue bag, ${count} ${count === 1 ? "item" : "items"}`}
            className="relative grid h-11 w-11 place-items-center rounded-full border-2 border-ink bg-paper transition-colors hover:bg-saffron"
          >
            <Bag className="h-5 w-5" />
            {count > 0 && (
              <span className="absolute -right-1.5 -top-1.5 grid h-6 min-w-6 place-items-center rounded-full border-2 border-ink bg-chili px-1 text-[0.7rem] font-extrabold text-cream">
                {count}
              </span>
            )}
          </button>

          <Link
            href="/deals"
            className="hidden h-11 items-center gap-2 rounded-full border-2 border-ink bg-ink px-5 font-display text-sm font-bold text-cream shadow-pop-sm transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:bg-leaf hover:shadow-none sm:inline-flex"
          >
            Order food
            <ArrowRight className="h-4 w-4" />
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((value) => !value)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className="grid h-11 w-11 place-items-center rounded-full border-2 border-ink bg-paper transition-colors hover:bg-saffron lg:hidden"
          >
            {mobileOpen ? <Close className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile nav */}
      {mobileOpen && (
        <div
          id="mobile-nav"
          className="animate-rise border-t-2 border-ink/10 bg-cream/95 lg:hidden"
        >
          <nav aria-label="Mobile" className="wrap flex flex-col gap-1 py-4">
            {[
              ...links,
              ...(user
                ? [{ label: dashboardLabel(user.role), href: homeForUser(user.role) }]
                : mobileExtra),
            ].map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between rounded-2xl px-4 py-3 font-display text-lg font-bold text-ink transition-colors hover:bg-cream-deep"
              >
                {link.label}
                <ArrowRight className="h-4 w-4 text-ink-soft" />
              </Link>
            ))}
            {user && (
              <div className="mt-2 flex items-center justify-between gap-3 rounded-2xl border-2 border-ink bg-paper px-4 py-3">
                <span className="flex min-w-0 items-center gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-ink bg-saffron font-display text-xs font-extrabold">
                    {user.initials}
                  </span>
                  <span className="min-w-0 leading-tight">
                    <span className="block truncate text-sm font-extrabold">
                      {user.name}
                    </span>
                    <span className="block truncate text-[0.68rem] font-semibold text-ink-soft">
                      {user.roleLabel}
                    </span>
                  </span>
                </span>
                <button
                  type="button"
                  onClick={signOut}
                  disabled={signingOut}
                  className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border-2 border-ink bg-cream px-3.5 font-display text-xs font-extrabold text-ink transition-colors hover:bg-chili-soft disabled:opacity-60"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  {signingOut ? "Signing out…" : "Sign out"}
                </button>
              </div>
            )}
            <Link
              href="/deals"
              onClick={() => setMobileOpen(false)}
              className="mt-3 inline-flex h-13 items-center justify-center gap-2 rounded-full border-2 border-ink bg-saffron px-6 font-display text-base font-bold text-ink shadow-pop-sm"
            >
              Order food
              <ArrowRight className="h-5 w-5" />
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
