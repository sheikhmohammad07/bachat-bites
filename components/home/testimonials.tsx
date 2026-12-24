import { Quote, Star } from "@/components/icons";
import { testimonials } from "@/lib/data";

const rotations = [
  "lg:-rotate-[0.9deg]",
  "lg:rotate-[0.6deg]",
  "lg:-rotate-[0.5deg]",
];

const avatarTones = {
  saffron: "bg-saffron text-ink",
  leaf: "bg-leaf text-cream",
  chili: "bg-chili text-cream",
} as const;

export function Testimonials() {
  return (
    <section className="relative overflow-hidden py-20 sm:py-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute left-1/2 top-10 h-72 w-[720px] -translate-x-1/2 rounded-full bg-saffron/15 blur-3xl" />
      </div>

      <div className="wrap relative">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow justify-center text-leaf">Word on the street</p>
          <h2 className="mt-3 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
            Loved by foodies.{" "}
            <span className="font-serif text-[1.08em] font-medium italic text-leaf">
              Adored by kitchens.
            </span>
          </h2>
          <p className="mt-4 text-ink-soft sm:text-lg">
            Real notes from people who’d rather eat brilliantly than let good
            food go to waste.
          </p>
        </div>

        <div className="mt-14 grid items-stretch gap-7 lg:grid-cols-3 lg:gap-7">
          {testimonials.map((item, index) => {
            const featured = item.featured === true;
            return (
              <div key={item.name} className={rotations[index % rotations.length]}>
                <figure
                  className={`relative flex h-full flex-col rounded-[1.75rem] border-2 border-ink p-7 shadow-pop transition-transform duration-300 hover:-translate-y-1.5 hover:rotate-0 sm:p-8 ${
                    featured
                      ? "bg-leaf text-cream"
                      : "bg-paper text-ink"
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div
                      className="flex items-center gap-0.5"
                      role="img"
                      aria-label="Rated 5 out of 5 stars"
                    >
                      {Array.from({ length: 5 }).map((_, starIndex) => (
                        <Star
                          key={starIndex}
                          className={`h-4 w-4 ${
                            featured ? "text-saffron" : "text-ink"
                          }`}
                        />
                      ))}
                    </div>
                    <Quote
                      aria-hidden="true"
                      className={`h-8 w-8 ${
                        featured ? "text-saffron" : "text-leaf/25"
                      }`}
                    />
                  </div>

                  <blockquote className="mt-5 flex-1 font-display text-[1.06rem] font-medium leading-relaxed tracking-tight">
                    “{item.quote}”
                  </blockquote>

                  <figcaption className="mt-7 flex items-center gap-3.5 border-t-2 border-dashed border-ink/10 pt-5">
                    <span
                      aria-hidden="true"
                      className={`grid h-12 w-12 shrink-0 place-items-center rounded-full border-2 border-ink font-display text-sm font-extrabold ${
                        featured ? "bg-saffron text-ink" : avatarTones[item.tone]
                      }`}
                    >
                      {item.initials}
                    </span>
                    <div>
                      <p className="font-display text-[0.95rem] font-extrabold leading-tight">
                        {item.name}
                      </p>
                      <p
                        className={`mt-1 text-xs font-semibold ${
                          featured ? "text-cream/70" : "text-ink-soft"
                        }`}
                      >
                        {item.role}
                      </p>
                    </div>
                  </figcaption>
                </figure>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
