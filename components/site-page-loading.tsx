/**
 * Lightweight fallback for request-time sections of storefront pages. Matches
 * the cream/ink shell so streamed content doesn't shift the layout.
 */
export function SitePageLoading({ label }: { label: string }) {
  return (
    <div role="status" aria-live="polite" className="wrap pb-20 pt-10 sm:pt-14">
      <span className="sr-only">{label}</span>
      <div aria-hidden="true" className="animate-pulse space-y-5">
        <div className="h-4 w-36 rounded-full bg-cream-deep" />
        <div className="h-12 w-2/3 rounded-2xl bg-cream-deep" />
        <div className="h-4 w-1/2 rounded-full bg-cream-deep" />
        <div className="h-40 rounded-[1.75rem] border-2 border-ink/10 bg-paper" />
      </div>
    </div>
  );
}
