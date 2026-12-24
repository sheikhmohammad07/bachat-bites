import { LogoMark } from "@/components/logo";
import { Sparkle } from "@/components/icons";

type AuthBrandPanelProps = {
  badge: string;
  title: React.ReactNode;
  description: string;
  highlights: { title: string; body: string }[];
};

export function AuthBrandPanel({
  badge,
  title,
  description,
  highlights,
}: AuthBrandPanelProps) {
  return (
    <div className="relative flex h-full flex-col overflow-hidden rounded-[2rem] border-2 border-ink bg-ink p-8 text-cream shadow-pop-lg sm:p-10">
      <div
        aria-hidden="true"
        className="dot-grid-light pointer-events-none absolute inset-0 opacity-40"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-saffron/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-leaf/25 blur-3xl"
      />

      <div className="relative flex flex-1 flex-col">
        <span className="inline-flex w-fit items-center gap-2 rounded-full border-2 border-cream/20 bg-cream/[0.06] px-3 py-1.5 text-[0.68rem] font-extrabold uppercase tracking-[0.16em] text-saffron">
          <Sparkle className="h-3.5 w-3.5" />
          {badge}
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

        <h2 className="mt-8 font-display text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl">
          {title}
        </h2>
        <p className="mt-4 max-w-md text-base leading-relaxed text-cream/70">
          {description}
        </p>

        <ul className="mt-8 space-y-3">
          {highlights.map((item, index) => (
            <li
              key={item.title}
              className="flex items-start gap-3 rounded-2xl border-2 border-cream/15 bg-cream/[0.06] px-4 py-3"
            >
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 border-ink bg-saffron font-display text-xs font-extrabold text-ink">
                {index + 1}
              </span>
              <div>
                <p className="font-display text-sm font-extrabold text-cream">
                  {item.title}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-cream/60">
                  {item.body}
                </p>
              </div>
            </li>
          ))}
        </ul>

        <div className="mt-auto pt-8">
          <p
            dir="rtl"
            lang="ur"
            className="w-fit font-urdu text-lg leading-[2.4] text-saffron"
          >
            اچھا کھانا، آدھی قیمت
          </p>
          <p className="mt-1 text-xs font-semibold text-cream/45">
            Achha khana. Aadhi qeemat. — good food at half the price.
          </p>
        </div>
      </div>
    </div>
  );
}
