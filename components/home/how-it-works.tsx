"use client";

import { useState, type ComponentType } from "react";
import {
  Bag,
  Check,
  Leaf,
  Search,
  Store,
  Utensils,
  Wallet,
  type IconProps,
} from "@/components/icons";

type Audience = "foodies" | "restaurants";

type Step = {
  icon: ComponentType<IconProps>;
  title: string;
  text: string;
  perk: string;
};

const order: Audience[] = ["foodies", "restaurants"];

const content: Record<
  Audience,
  { label: string; note: string; steps: Step[] }
> = {
  foodies: {
    label: "For foodies",
    note: "The average Bachat Bites foodie saves around Rs. 1,900 a month — without giving up their favourite kitchens.",
    steps: [
      {
        icon: Search,
        title: "Find a box near you",
        text: "Browse fresh surplus boxes from top-rated kitchens around you — up to 60% off the menu price.",
        perk: "New drops every afternoon",
      },
      {
        icon: Bag,
        title: "Reserve in seconds",
        text: "Tap Reserve to lock your box, then pay online or in cash when you collect it. No hidden fees.",
        perk: "Free cancellation up to 2 hrs before",
      },
      {
        icon: Utensils,
        title: "Pick up & dig in",
        text: "Show your code at the counter during your pickup window. Freshly packed, still delicious, ready to go.",
        perk: "Every box rescues ~0.8 kg of food",
      },
    ],
  },
  restaurants: {
    label: "For restaurants",
    note: "Partners recover up to 35% of their ingredient costs on surplus — and turn first-time rescuers into regulars.",
    steps: [
      {
        icon: Store,
        title: "Snap & list in 2 minutes",
        text: "Post today’s extra trays, unsold bakes or over-prepared dishes from your phone. You set the quantity and pickup window.",
        perk: "Zero listing fees",
      },
      {
        icon: Wallet,
        title: "Sell it before you toss it",
        text: "Foodies nearby reserve your boxes at a discount you choose. It’s revenue that would otherwise go in the bin.",
        perk: "Payouts within one working day",
      },
      {
        icon: Leaf,
        title: "Watch your impact add up",
        text: "Track meals saved, waste diverted and new regulars from your partner dashboard — great for your brand too.",
        perk: "Free packaging starter kit",
      },
    ],
  },
};

export function HowItWorks() {
  const [audience, setAudience] = useState<Audience>("foodies");
  const active = content[audience];

  return (
    <section
      id="how-it-works"
      className="relative scroll-mt-24 border-y-2 border-ink/10 bg-paper py-20 sm:py-28"
    >
      <div className="wrap">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow justify-center text-leaf">How it works</p>
          <h2 className="mt-3 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
            Three taps.{" "}
            <span className="font-serif text-[1.08em] font-medium italic text-leaf">
              One rescued meal.
            </span>
          </h2>
          <p className="mt-4 text-ink-soft sm:text-lg">
            Whether you’re hunting for lunch or running a kitchen, saving food
            takes less time than scrolling your feed.
          </p>
        </div>

        {/* Audience toggle */}
        <div className="mt-9 flex justify-center">
          <div
            role="group"
            aria-label="Choose your side"
            className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-cream p-1.5 shadow-pop-sm"
          >
            {order.map((option) => {
              const isActive = audience === option;
              return (
                <button
                  key={option}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setAudience(option)}
                  className={`inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-bold transition-colors sm:px-7 ${
                    isActive
                      ? "bg-ink text-cream"
                      : "text-ink hover:bg-cream-deep"
                  }`}
                >
                  {option === "foodies" ? (
                    <Utensils className="h-4 w-4" />
                  ) : (
                    <Store className="h-4 w-4" />
                  )}
                  {content[option].label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Steps */}
        <div
          key={audience}
          className="animate-rise mt-12 grid gap-5 md:grid-cols-3"
        >
          {active.steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <div
                key={step.title}
                className="relative flex h-full flex-col rounded-[1.75rem] border-2 border-ink bg-cream p-7 shadow-[5px_5px_0_0_#14231b] transition-transform duration-300 hover:-translate-y-1.5"
              >
                <div className="flex items-center justify-between gap-4">
                  <span
                    aria-hidden="true"
                    className="font-display text-5xl font-extrabold leading-none tracking-tight text-ink/15"
                  >
                    0{index + 1}
                  </span>
                  <span className="grid h-13 w-13 place-items-center rounded-2xl border-2 border-ink bg-saffron shadow-pop-sm">
                    <Icon className="h-6 w-6" />
                  </span>
                </div>
                <h3 className="mt-6 font-display text-2xl font-extrabold tracking-tight">
                  {step.title}
                </h3>
                <p className="mt-2.5 flex-1 leading-relaxed text-ink-soft">
                  {step.text}
                </p>
                <p className="mt-5 inline-flex w-fit items-center gap-1.5 rounded-full bg-leaf-tint px-3 py-1.5 text-xs font-bold text-leaf-deep">
                  <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2.6} />
                  {step.perk}
                </p>
              </div>
            );
          })}
        </div>

        <p
          key={`${audience}-note`}
          className="animate-rise mx-auto mt-9 max-w-xl text-center text-sm font-medium leading-relaxed text-ink-soft sm:text-base"
        >
          {active.note}
        </p>
      </div>
    </section>
  );
}
