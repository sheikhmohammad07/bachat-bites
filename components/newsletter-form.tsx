"use client";

import { useActionState } from "react";
import {
  subscribeNewsletterAction,
  type NewsletterActionState,
} from "@/app/actions/newsletter";
import { ArrowRight, Check } from "@/components/icons";

const initialState: NewsletterActionState = { status: "idle", message: "" };

export function NewsletterForm() {
  const [state, formAction, pending] = useActionState(
    subscribeNewsletterAction,
    initialState,
  );
  const hasError = state.status === "error";

  if (state.status === "success") {
    return (
      <div
        role="status"
        className="animate-rise mt-4 flex items-center gap-3 rounded-2xl border-2 border-saffron/50 bg-saffron/10 px-4 py-4 text-sm font-semibold leading-relaxed text-cream"
      >
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-ink bg-saffron text-ink">
          <Check className="h-4 w-4" strokeWidth={2.8} />
        </span>
        {state.message}
      </div>
    );
  }

  return (
    <form action={formAction} noValidate className="mt-4">
      <label htmlFor="newsletter-email" className="sr-only">
        Email address
      </label>
      <div className="flex flex-col gap-2.5 sm:flex-row">
        <input
          id="newsletter-email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          defaultValue=""
          disabled={pending}
          aria-invalid={hasError}
          aria-describedby={hasError ? "newsletter-error" : undefined}
          className={`h-12 min-w-0 flex-1 rounded-full border-2 bg-cream/5 px-5 text-sm font-medium text-cream outline-none transition-colors placeholder:text-cream/40 focus:ring-2 focus:ring-saffron/40 disabled:opacity-60 ${
            hasError
              ? "border-chili"
              : "border-cream/20 focus:border-saffron"
          }`}
        />
        <button
          type="submit"
          disabled={pending}
          className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full border-2 border-ink bg-saffron px-5 font-display text-sm font-bold text-ink transition-transform hover:-translate-y-0.5 disabled:cursor-wait disabled:opacity-70 disabled:hover:translate-y-0"
        >
          {pending ? "Saving…" : "Notify me"}
          {!pending && <ArrowRight className="h-4 w-4" />}
        </button>
      </div>
      {hasError && (
        <p
          id="newsletter-error"
          role="alert"
          className="mt-2 text-xs font-semibold text-[#ffb39e]"
        >
          {state.message}
        </p>
      )}
    </form>
  );
}
