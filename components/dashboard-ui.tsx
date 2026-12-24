"use client";

import {
  useEffect,
  useId,
  useRef,
  type ComponentType,
  type ReactNode,
} from "react";
import {
  AlertTriangle,
  CheckCircle,
  Close,
  Search,
  type IconProps,
} from "@/components/icons";

export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export type StatTint = "saffron" | "leaf" | "chili" | "paper" | "ink";

const statTintClasses: Record<StatTint, string> = {
  saffron: "bg-saffron text-ink",
  leaf: "bg-leaf-tint text-ink",
  chili: "bg-chili-soft text-ink",
  paper: "bg-paper text-ink",
  ink: "bg-ink text-cream",
};

const statIconClasses: Record<StatTint, string> = {
  saffron: "bg-paper text-ink",
  leaf: "bg-leaf text-cream",
  chili: "bg-chili text-cream",
  paper: "bg-saffron text-ink",
  ink: "bg-saffron text-ink",
};

export function StatCard({
  label,
  value,
  note,
  icon: Icon,
  tint = "paper",
  trend,
  trendTone = "leaf",
}: {
  label: string;
  value: ReactNode;
  note?: ReactNode;
  icon?: ComponentType<IconProps>;
  tint?: StatTint;
  trend?: string;
  trendTone?: "leaf" | "chili" | "saffron";
}) {
  const dark = tint === "ink";
  return (
    <div
      className={cn(
        "rounded-[1.5rem] border-2 border-ink p-5 shadow-pop-sm",
        statTintClasses[tint],
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p
          className={cn(
            "text-[0.65rem] font-extrabold uppercase tracking-[0.14em]",
            dark ? "text-cream/60" : "text-ink/65",
          )}
        >
          {label}
        </p>
        {Icon && (
          <span
            className={cn(
              "grid h-9 w-9 shrink-0 place-items-center rounded-xl border-2 border-ink",
              statIconClasses[tint],
            )}
          >
            <Icon className="h-4.5 w-4.5" />
          </span>
        )}
      </div>
      <p className="mt-2 font-display text-[1.8rem] font-extrabold leading-none tracking-tight sm:text-[2rem]">
        {value}
      </p>
      <div className="mt-2.5 flex flex-wrap items-center gap-2">
        {trend && (
          <span
            className={cn(
              "inline-flex items-center rounded-full border-2 border-ink px-2 py-0.5 text-[0.65rem] font-extrabold",
              dark
                ? "bg-saffron text-ink"
                : trendTone === "chili"
                  ? "bg-chili-soft text-ink"
                  : trendTone === "saffron"
                    ? "bg-saffron text-ink"
                    : "bg-leaf-tint text-leaf-deep",
            )}
          >
            {trend}
          </span>
        )}
        {note && (
          <p
            className={cn(
              "text-xs font-semibold",
              dark ? "text-cream/60" : "text-ink/65",
            )}
          >
            {note}
          </p>
        )}
      </div>
    </div>
  );
}

export function PageIntro({
  eyebrow,
  eyebrowIcon: EyebrowIcon,
  title,
  description,
  actions,
}: {
  eyebrow: string;
  eyebrowIcon?: ComponentType<IconProps>;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        <p className="eyebrow text-leaf">
          {EyebrowIcon ? (
            <EyebrowIcon className="h-4 w-4" />
          ) : (
            <span className="h-2 w-2 rounded-full bg-chili" />
          )}
          {eyebrow}
        </p>
        <h1 className="mt-2.5 font-display text-3xl font-extrabold leading-[1.05] tracking-tight sm:text-4xl">
          {title}
        </h1>
        {description && (
          <p className="mt-3 text-sm leading-relaxed text-ink-soft sm:text-base">
            {description}
          </p>
        )}
      </div>
      {actions && (
        <div className="flex shrink-0 flex-wrap items-center gap-3">
          {actions}
        </div>
      )}
    </div>
  );
}

export function Panel({
  title,
  description,
  action,
  children,
  className,
  bodyClassName,
  tone = "paper",
}: {
  title?: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
  tone?: "paper" | "cream" | "ink";
}) {
  return (
    <section
      className={cn(
        "rounded-[1.75rem] border-2 border-ink shadow-pop-sm",
        tone === "ink"
          ? "bg-ink text-cream"
          : tone === "cream"
            ? "bg-cream"
            : "bg-paper",
        className,
      )}
    >
      {(title || action) && (
        <div
          className={cn(
            "flex flex-wrap items-start justify-between gap-3 px-5 pb-3 pt-5 sm:px-6 sm:pt-6",
            tone === "ink" && "border-b-2 border-cream/10",
          )}
        >
          <div className="min-w-0">
            {title && (
              <h2 className="font-display text-lg font-extrabold tracking-tight sm:text-xl">
                {title}
              </h2>
            )}
            {description && (
              <p
                className={cn(
                  "mt-0.5 text-xs font-semibold leading-relaxed",
                  tone === "ink" ? "text-cream/55" : "text-ink-soft",
                )}
              >
                {description}
              </p>
            )}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      <div className={cn("px-5 pb-5 sm:px-6 sm:pb-6", bodyClassName)}>
        {children}
      </div>
    </section>
  );
}

export type PillTone =
  | "neutral"
  | "leaf"
  | "leaf-soft"
  | "saffron"
  | "chili"
  | "chili-soft"
  | "ink"
  | "dashed";

const pillTones: Record<PillTone, string> = {
  neutral: "border-ink/15 bg-cream text-ink-soft",
  leaf: "border-ink bg-leaf text-cream",
  "leaf-soft": "border-ink bg-leaf-tint text-leaf-deep",
  saffron: "border-ink bg-saffron text-ink",
  chili: "border-ink bg-chili text-cream",
  "chili-soft": "border-ink bg-chili-soft text-ink",
  ink: "border-ink bg-ink text-cream",
  dashed: "border-dashed border-ink/30 bg-transparent text-ink-soft",
};

export function Pill({
  tone = "neutral",
  children,
  className,
}: {
  tone?: PillTone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border-2 px-2.5 py-1 text-[0.65rem] font-extrabold uppercase tracking-[0.08em]",
        pillTones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export type FilterTabItem = {
  id: string;
  label: string;
  count?: number;
  tone?: "chili" | "saffron" | "leaf";
};

export function FilterTabs({
  tabs,
  value,
  onChange,
  ariaLabel,
  className,
}: {
  tabs: FilterTabItem[];
  value: string;
  onChange: (id: string) => void;
  ariaLabel: string;
  className?: string;
}) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={cn(
        "no-scrollbar flex max-w-full items-center gap-1 overflow-x-auto rounded-[1.4rem] border-2 border-ink bg-paper p-1.5 shadow-pop-sm",
        className,
      )}
    >
      {tabs.map((tab) => {
        const selected = value === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(tab.id)}
            className={cn(
              "inline-flex h-10 shrink-0 items-center gap-2 rounded-full px-3.5 font-display text-sm font-extrabold transition-colors sm:px-4",
              selected
                ? "bg-ink text-cream"
                : "text-ink-soft hover:bg-cream-deep hover:text-ink",
            )}
          >
            {tab.label}
            {tab.count !== undefined && (
              <span
                className={cn(
                  "grid h-5.5 min-w-5.5 place-items-center rounded-full border-2 border-ink px-1.5 text-[0.62rem] font-extrabold",
                  selected
                    ? tab.tone === "chili"
                      ? "bg-chili text-cream"
                      : tab.tone === "saffron"
                        ? "bg-saffron text-ink"
                        : "bg-saffron text-ink"
                    : "bg-cream text-ink",
                )}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function SearchField({
  value,
  onChange,
  placeholder,
  ariaLabel,
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  ariaLabel: string;
  className?: string;
}) {
  return (
    <label className={cn("relative block", className)}>
      <span className="sr-only">{ariaLabel}</span>
      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="h-11 w-full rounded-full border-2 border-ink/15 bg-paper pl-10 pr-4 text-sm font-semibold text-ink outline-none transition-colors placeholder:font-medium placeholder:text-ink-soft/55 focus:border-ink focus:ring-2 focus:ring-saffron/50"
      />
    </label>
  );
}

export function Modal({
  open,
  onClose,
  title,
  description,
  eyebrow,
  children,
  footer,
  size = "md",
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  eyebrow?: string;
  children: ReactNode;
  footer?: ReactNode;
  size?: "sm" | "md" | "lg" | "xl";
}) {
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const widths = {
    sm: "max-w-md",
    md: "max-w-xl",
    lg: "max-w-3xl",
    xl: "max-w-5xl",
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center p-0 sm:items-center sm:p-5">
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close dialog"
        onClick={onClose}
        className="absolute inset-0 h-full w-full cursor-default bg-ink/55 backdrop-blur-[2px]"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={cn(
          "animate-rise relative flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-[1.75rem] border-2 border-ink bg-paper shadow-pop-lg sm:rounded-[1.75rem]",
          widths[size],
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b-2 border-ink/10 px-5 py-4 sm:px-6 sm:py-5">
          <div className="min-w-0">
            {eyebrow && <p className="eyebrow text-leaf">{eyebrow}</p>}
            <h2
              id={titleId}
              className="mt-1 font-display text-xl font-extrabold tracking-tight sm:text-2xl"
            >
              {title}
            </h2>
            {description && (
              <p className="mt-1 text-sm leading-relaxed text-ink-soft">
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-ink bg-paper transition-colors hover:bg-saffron"
          >
            <Close className="h-4 w-4" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          {children}
        </div>
        {footer && (
          <div className="flex flex-wrap items-center justify-end gap-3 border-t-2 border-ink/10 bg-cream px-5 py-4 sm:px-6">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

export function Toast({
  message,
  tone = "good",
  onClose,
}: {
  message: string;
  tone?: "good" | "warn" | "info";
  onClose: () => void;
}) {
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);
  useEffect(() => {
    const timer = window.setTimeout(() => closeRef.current(), 3200);
    return () => window.clearTimeout(timer);
  }, [message]);

  return (
    <div
      role="status"
      aria-live="polite"
      className="animate-toast fixed bottom-5 left-1/2 z-[120] flex max-w-[calc(100vw-2rem)] items-center gap-3 rounded-full border-2 border-ink bg-paper px-4 py-2.5 shadow-pop"
    >
      <span
        className={cn(
          "grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 border-ink",
          tone === "good"
            ? "bg-leaf text-cream"
            : tone === "warn"
              ? "bg-chili text-cream"
              : "bg-saffron text-ink",
        )}
      >
        {tone === "warn" ? (
          <AlertTriangle className="h-3.5 w-3.5" />
        ) : (
          <CheckCircle className="h-3.5 w-3.5" />
        )}
      </span>
      <p className="text-sm font-bold text-ink">{message}</p>
      <button
        type="button"
        onClick={onClose}
        aria-label="Dismiss notification"
        className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-ink-soft transition-colors hover:bg-cream-deep hover:text-ink"
      >
        <Close className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  body,
  action,
}: {
  icon: ComponentType<IconProps>;
  title: string;
  body: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center rounded-[1.5rem] border-2 border-dashed border-ink/25 bg-cream/60 px-6 py-12 text-center">
      <span className="grid h-16 w-16 place-items-center rounded-full border-2 border-ink bg-leaf-tint text-leaf shadow-pop-sm">
        <Icon className="h-7 w-7" />
      </span>
      <h3 className="mt-4 font-display text-xl font-extrabold tracking-tight">
        {title}
      </h3>
      <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-ink-soft">
        {body}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function BarChart({
  data,
  highlightIndex,
  ariaLabel,
  heightClass = "h-36",
}: {
  data: { day: string; value: number; amount?: number }[];
  highlightIndex?: number;
  ariaLabel: string;
  heightClass?: string;
}) {
  return (
    <div>
      <div
        role="img"
        aria-label={ariaLabel}
        className={cn("flex items-end gap-2 sm:gap-3", heightClass)}
      >
        {data.map((item, index) => {
          const highlighted = highlightIndex === index;
          return (
            <div
              key={`${item.day}-${index}`}
              className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5"
            >
              <span
                className={cn(
                  "w-full max-w-8 rounded-t-lg border-2 border-ink transition-colors",
                  highlighted
                    ? "bg-saffron"
                    : "bg-leaf/75 hover:bg-leaf",
                )}
                style={{ height: `${Math.max(item.value, 4)}%` }}
              />
              <span
                className={cn(
                  "text-[0.65rem] font-bold",
                  highlighted ? "text-ink" : "text-ink-soft",
                )}
              >
                {item.day}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function ProgressBar({
  value,
  max = 100,
  tone = "leaf",
  label,
}: {
  value: number;
  max?: number;
  tone?: "leaf" | "saffron" | "chili";
  label?: string;
}) {
  const pct = Math.min(100, Math.round((value / max) * 100));
  return (
    <div
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-label={label}
      className="h-2.5 w-full overflow-hidden rounded-full border-2 border-ink bg-cream"
    >
      <span
        className={cn(
          "block h-full rounded-full",
          tone === "leaf"
            ? "bg-leaf"
            : tone === "saffron"
              ? "bg-saffron"
              : "bg-chili",
        )}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

export const avatarTintClasses = {
  saffron: "bg-saffron text-ink",
  leaf: "bg-leaf text-cream",
  chili: "bg-chili text-cream",
  cream: "bg-cream-deep text-ink",
} as const;

export function Avatar({
  initials,
  tint = "saffron",
  size = "h-10 w-10 text-xs",
  className,
}: {
  initials: string;
  tint?: keyof typeof avatarTintClasses;
  size?: string;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid shrink-0 place-items-center rounded-full border-2 border-ink font-display font-extrabold",
        avatarTintClasses[tint],
        size,
        className,
      )}
    >
      {initials}
    </span>
  );
}
