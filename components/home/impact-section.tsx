import { SavingsCalculator } from "@/components/home/savings-calculator";
import { Globe, Leaf, Sparkle, Users, Wallet } from "@/components/icons";

const stats = [
  {
    value: "12,480",
    label: "Meals rescued",
    note: "across Karachi since launch",
    icon: Users,
  },
  {
    value: "9.6 tonnes",
    label: "Food kept out of bins",
    note: "roughly 0.8 kg per rescued box",
    icon: Leaf,
  },
  {
    value: "24 tonnes",
    label: "CO₂e avoided",
    note: "like 5 cars off the road for a year",
    icon: Globe,
  },
  {
    value: "Rs 8.4M",
    label: "Saved by foodies",
    note: "back in Pakistani pockets",
    icon: Wallet,
  },
];

export function ImpactSection() {
  return (
    <section
      id="impact"
      className="relative scroll-mt-24 overflow-hidden bg-ink py-20 text-cream sm:py-28"
    >
      {/* Decorative background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="dot-grid-light absolute inset-0 opacity-50" />
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-leaf/40 blur-3xl" />
        <div className="absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-saffron/20 blur-3xl" />
      </div>

      <div className="wrap relative grid gap-14 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:gap-16">
        {/* Copy + stats */}
        <div>
          <p className="eyebrow text-saffron">
            <Sparkle className="h-4 w-4" />
            The bigger picture
          </p>
          <h2 className="mt-3 font-display text-4xl font-extrabold tracking-tight text-cream sm:text-5xl">
            Saving food tastes{" "}
            <span className="font-serif text-[1.08em] font-medium italic text-saffron">
              even better.
            </span>
          </h2>
          <p className="mt-4 max-w-xl text-cream/70 sm:text-lg">
            Pakistan throws away billions of rupees of edible food every year
            while millions go hungry. Every Bachat Bites box chips away at both
            problems at once.
          </p>

          <div className="mt-10 grid grid-cols-1 gap-x-8 gap-y-8 sm:grid-cols-2">
            {stats.map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className="border-l-2 border-saffron/70 pl-5"
                >
                  <p className="flex items-center gap-2 text-[0.68rem] font-extrabold uppercase tracking-[0.14em] text-cream/55">
                    <Icon className="h-4 w-4 shrink-0 text-saffron" />
                    {stat.label}
                  </p>
                  <p className="mt-2 font-display text-4xl font-extrabold tracking-tight text-cream sm:text-[2.6rem] sm:leading-none">
                    {stat.value}
                  </p>
                  <p className="mt-2 text-xs font-medium text-cream/50">
                    {stat.note}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Calculator */}
        <SavingsCalculator />
      </div>
    </section>
  );
}
