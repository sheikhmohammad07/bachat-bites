import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import {
  CheckoutClient,
  type CheckoutProfile,
} from "@/components/customer/checkout-client";
import { ArrowLeft, Lock, ShieldCheck } from "@/components/icons";
import { SitePageLoading } from "@/components/site-page-loading";
import { getCurrentCustomer } from "@/lib/server/customers";

export const metadata: Metadata = {
  title: "Checkout — Bachat Bites",
  description:
    "Review your rescue bag, add pickup contact details, choose how to pay and lock in your surplus boxes across Karachi.",
};

export default function CheckoutPage() {
  return (
    <Suspense fallback={<SitePageLoading label="Loading checkout…" />}>
      <CheckoutPageContent />
    </Suspense>
  );
}

async function CheckoutPageContent() {
  const profile = await getCurrentCustomer();
  const checkoutProfile: CheckoutProfile = {
    name: profile.name,
    email: profile.email,
    phone: profile.phone,
    area: profile.area,
  };

  return (
    <div className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="dot-grid pointer-events-none absolute inset-x-0 top-0 h-80 opacity-35"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-12 h-72 w-72 rounded-full bg-leaf/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-0 h-72 w-72 rounded-full bg-saffron/30 blur-3xl"
      />

      <div className="wrap relative pb-20 pt-8 sm:pt-10">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <Link
              href="/deals"
              className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.12em] text-leaf transition-colors hover:text-ink"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Keep browsing deals
            </Link>
            <p className="eyebrow mt-5 text-leaf">
              <span className="h-2 w-2 rounded-full bg-chili" />
              Secure demo checkout
            </p>
            <h1 className="mt-3 font-display text-4xl font-extrabold leading-[1.03] tracking-tight sm:text-5xl">
              Almost there —{" "}
              <span className="font-serif text-[1.08em] font-medium italic text-leaf">
                lock in your rescue.
              </span>
            </h1>
            <p className="mt-4 text-base leading-relaxed text-ink-soft sm:text-lg">
              Confirm your pickup contact and payment preference. We&apos;ll
              generate a pickup code the moment your boxes are reserved.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-paper px-4 py-2 text-xs font-extrabold shadow-pop-sm">
              <Lock className="h-4 w-4 text-leaf" />
              Pickup only · Karachi
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-leaf-tint px-4 py-2 text-xs font-extrabold text-leaf-deep">
              <ShieldCheck className="h-4 w-4" />
              Free cancellation
            </span>
          </div>
        </div>

        <div className="mt-10">
          <CheckoutClient profile={checkoutProfile} />
        </div>
      </div>
    </div>
  );
}
