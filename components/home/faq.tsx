"use client";

import { useState } from "react";
import { ChevronDown, Mail, ShieldCheck } from "@/components/icons";
import { faqs } from "@/lib/data";

export function Faq() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="scroll-mt-24 border-y-2 border-ink/10 bg-paper py-20 sm:py-28"
    >
      <div className="wrap grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
        {/* Intro */}
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="eyebrow text-leaf">Good questions</p>
          <h2 className="mt-3 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
            Everything you’re{" "}
            <span className="font-serif text-[1.08em] font-medium italic text-leaf">
              wondering.
            </span>
          </h2>
          <p className="mt-4 max-w-md text-ink-soft sm:text-lg">
            Short answers about freshness, pickup, payments and how we keep
            things fair for kitchens and foodies alike.
          </p>

          <div className="mt-8 rounded-[1.6rem] border-2 border-ink bg-cream p-5 shadow-pop-sm">
            <span className="grid h-11 w-11 place-items-center rounded-2xl border-2 border-ink bg-saffron">
              <Mail className="h-5 w-5" />
            </span>
            <h3 className="mt-4 font-display text-lg font-extrabold tracking-tight">
              Still curious? Talk to a human.
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
              We reply within a few hours, every day between 10am and 11pm PKT.
            </p>
            <div className="mt-4 flex flex-col gap-1.5 text-sm font-bold">
              <a
                href="mailto:salaam@bachatbites.pk"
                className="w-fit text-leaf underline decoration-saffron decoration-2 underline-offset-4 transition-colors hover:text-ink"
              >
                salaam@bachatbites.pk
              </a>
              <a
                href="mailto:partners@bachatbites.pk"
                className="w-fit text-leaf underline decoration-saffron decoration-2 underline-offset-4 transition-colors hover:text-ink"
              >
                partners@bachatbites.pk
              </a>
            </div>
          </div>

          <p className="mt-4 flex items-start gap-2 text-xs font-semibold leading-relaxed text-ink-soft">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-leaf" />
            Every partner kitchen is verified for hygiene and halal compliance
            before going live.
          </p>
        </div>

        {/* Accordion */}
        <div className="space-y-3.5">
          {faqs.map((faq, index) => {
            const open = openIndex === index;
            return (
              <div
                key={faq.question}
                className={`rounded-[1.4rem] border-2 transition-colors ${
                  open
                    ? "border-ink bg-cream shadow-pop-sm"
                    : "border-ink/15 bg-cream/50 hover:border-ink/40"
                }`}
              >
                <h3>
                  <button
                    type="button"
                    id={`faq-button-${index}`}
                    aria-expanded={open}
                    aria-controls={`faq-panel-${index}`}
                    onClick={() => setOpenIndex(open ? null : index)}
                    className="flex w-full items-center justify-between gap-4 rounded-[1.4rem] px-5 py-4 text-left font-display text-base font-extrabold tracking-tight sm:px-6 sm:py-5 sm:text-lg"
                  >
                    <span>{faq.question}</span>
                    <span
                      aria-hidden="true"
                      className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 border-ink transition-all duration-300 ${
                        open ? "rotate-180 bg-saffron" : "bg-paper"
                      }`}
                    >
                      <ChevronDown className="h-4 w-4" />
                    </span>
                  </button>
                </h3>
                {open && (
                  <div
                    id={`faq-panel-${index}`}
                    role="region"
                    aria-labelledby={`faq-button-${index}`}
                    className="animate-rise px-5 pb-5 text-sm leading-relaxed text-ink-soft sm:px-6 sm:pb-6 sm:text-[0.95rem]"
                  >
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
