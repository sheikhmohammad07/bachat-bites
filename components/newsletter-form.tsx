"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight, Check } from "@/components/icons";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "error" | "done">("idle");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
    if (!valid) {
      setStatus("error");
      return;
    }
    setStatus("done");
    setEmail("");
  };

  if (status === "done") {
    return (
      <div
        role="status"
        className="animate-rise mt-4 flex items-center gap-3 rounded-2xl border-2 border-saffron/50 bg-saffron/10 px-4 py-4 text-sm font-semibold leading-relaxed text-cream"
      >
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-ink bg-saffron text-ink">
          <Check className="h-4 w-4" strokeWidth={2.8} />
        </span>
        Shukriya! You’re on the list — watch your inbox for fresh drops.
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-4">
      <label htmlFor="newsletter-email" className="sr-only">
        Email address
      </label>
      <div className="flex flex-col gap-2.5 sm:flex-row">
        <input
          id="newsletter-email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            if (status === "error") setStatus("idle");
          }}
          aria-invalid={status === "error"}
          aria-describedby={status === "error" ? "newsletter-error" : undefined}
          className={`h-12 min-w-0 flex-1 rounded-full border-2 bg-cream/5 px-5 text-sm font-medium text-cream outline-none transition-colors placeholder:text-cream/40 focus:ring-2 focus:ring-saffron/40 ${
            status === "error"
              ? "border-chili"
              : "border-cream/20 focus:border-saffron"
          }`}
        />
        <button
          type="submit"
          className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full border-2 border-ink bg-saffron px-5 font-display text-sm font-bold text-ink transition-transform hover:-translate-y-0.5"
        >
          Notify me
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
      {status === "error" && (
        <p
          id="newsletter-error"
          role="alert"
          className="mt-2 text-xs font-semibold text-[#ffb39e]"
        >
          Please enter a valid email address.
        </p>
      )}
    </form>
  );
}
