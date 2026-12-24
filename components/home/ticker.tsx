import { Sparkle } from "@/components/icons";

const items = [
  "Biryani boxes from Rs. 349",
  "Baker’s dozen at 55% off",
  "Grill platters · half price",
  "12,480 meals rescued so far",
  "Live in Lahore · Karachi · Islamabad",
  "Good food, never wasted",
];

export function Ticker() {
  return (
    <div className="overflow-hidden border-y-2 border-ink bg-saffron py-3.5">
      <div className="flex w-max animate-marquee">
        {[0, 1].map((copy) => (
          <div
            key={copy}
            aria-hidden={copy === 1}
            className="flex shrink-0 items-center"
          >
            {items.map((item) => (
              <span
                key={item}
                className="flex items-center font-display text-sm font-extrabold uppercase tracking-[0.08em] text-ink sm:text-[0.95rem]"
              >
                <span className="whitespace-nowrap px-5">{item}</span>
                <Sparkle className="h-4 w-4 shrink-0" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
