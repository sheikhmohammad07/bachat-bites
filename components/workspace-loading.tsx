import { Logo } from "@/components/logo";

export function WorkspaceLoading({ label }: { label: string }) {
  return (
    <div className="grid min-h-screen place-items-center bg-ink px-6 py-16 text-center text-cream">
      <div className="space-y-5">
        <Logo light />
        <p className="inline-flex items-center gap-2 rounded-full border-2 border-cream/15 bg-cream/[0.06] px-4 py-2 text-[0.68rem] font-extrabold uppercase tracking-[0.18em] text-cream/65">
          <span
            aria-hidden="true"
            className="h-2 w-2 rounded-full bg-saffron motion-safe:animate-pulse"
          />
          {label}
        </p>
      </div>
    </div>
  );
}
