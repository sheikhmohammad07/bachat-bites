import type { Metadata } from "next";
import { AuthBrandPanel } from "@/components/auth-brand-panel";
import { SignUpForm } from "@/components/auth-forms";

export const metadata: Metadata = {
  title: "Create your account — Bachat Bites",
  description:
    "Join Bachat Bites in Karachi. Create a foodie account to rescue discounted surplus food, or sign up your kitchen to sell today’s extra boxes.",
};

export default function SignupPage() {
  return (
    <div className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="dot-grid pointer-events-none absolute inset-0 opacity-40"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-leaf/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-saffron/30 blur-3xl"
      />

      <div className="wrap relative py-12 sm:py-16">
        <div className="mx-auto grid max-w-6xl items-stretch gap-8 lg:grid-cols-[0.92fr_1.08fr] lg:gap-10">
          <div className="hidden lg:block">
            <AuthBrandPanel
              badge="Sign up free"
              title={
                <>
                  Join Karachi’s{" "}
                  <span className="text-saffron">food rescue.</span>
                </>
              }
              description="Good food shouldn’t end up in the bin — and a great dinner shouldn’t break the bank. Create your free account and start rescuing today."
              highlights={[
                {
                  title: "Up to 60% off every box",
                  body: "Fresh surplus from top-rated Karachi kitchens, packed for same-day pickup.",
                },
                {
                  title: "Zero delivery fees, ever",
                  body: "Pick up from the kitchen in your pickup window — no riders, no markups.",
                },
                {
                  title: "Every rescue counts",
                  body: "Track the meals you’ve saved from waste and the money you’ve kept in your pocket.",
                },
              ]}
            />
          </div>

          <SignUpForm />
        </div>
      </div>
    </div>
  );
}
