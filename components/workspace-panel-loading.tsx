export function WorkspacePanelLoading({ label }: { label: string }) {
  return (
    <div role="status" aria-live="polite" className="space-y-5">
      <div className="h-24 animate-pulse rounded-[1.75rem] border-2 border-ink/10 bg-paper" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((item) => (
          <div
            key={item}
            className="h-28 animate-pulse rounded-2xl border-2 border-ink/10 bg-paper"
          />
        ))}
      </div>
      <div className="h-72 animate-pulse rounded-[1.75rem] border-2 border-ink/10 bg-paper" />
      <span className="sr-only">{label}</span>
    </div>
  );
}
