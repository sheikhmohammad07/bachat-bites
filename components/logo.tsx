import Link from "next/link";

export function LogoMark({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      className={className}
      aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect width="48" height="48" rx="14" fill="#14231B" />
      <path
        d="M24 22V11"
        stroke="#F5B324"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path d="M24 16c0-4 3-7 8-7 0 4.5-3 7-8 7Z" fill="#F5B324" />
      <path
        d="M24 19c0-3-2.2-5-6-5 0 3.3 2.2 5 6 5Z"
        fill="#F5B324"
        opacity=".72"
      />
      <path
        d="M8 22h32c0 9.4-6.4 15-16 15S8 31.4 8 22Z"
        fill="#FBF5E9"
      />
      <path
        d="M10.5 28.5c3.5 4.6 8.3 6.9 13.5 6.9s10-2.3 13.5-6.9"
        stroke="#1B6B4A"
        strokeWidth="2.4"
        fill="none"
        strokeLinecap="round"
      />
      <rect x="17" y="39" width="14" height="3.2" rx="1.6" fill="#F5B324" />
    </svg>
  );
}

export function Logo({
  light = false,
  className = "",
}: {
  light?: boolean;
  className?: string;
}) {
  return (
    <Link
      href="/"
      aria-label="Bachat Bites — home"
      className={`group inline-flex shrink-0 items-center gap-2.5 ${className}`}
    >
      <LogoMark className="h-10 w-10 transition-transform duration-300 group-hover:-rotate-6" />
      <span
        className={`font-display text-[1.4rem] font-extrabold leading-none tracking-tight ${
          light ? "text-cream" : "text-ink"
        }`}
      >
        Bachat
        <span className={light ? "text-saffron" : "text-leaf"}>Bites</span>
        <span className="text-chili">.</span>
      </span>
    </Link>
  );
}
