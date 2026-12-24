import "server-only";

const KARACHI_TZ = "Asia/Karachi";

const dayKeyFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: KARACHI_TZ,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const timeFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: KARACHI_TZ,
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

const weekdayFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: KARACHI_TZ,
  weekday: "long",
});

const shortWeekdayFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: KARACHI_TZ,
  weekday: "short",
});

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: KARACHI_TZ,
  day: "numeric",
  month: "short",
});

const monthYearFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: KARACHI_TZ,
  month: "short",
  year: "numeric",
});

function formatDayKey(date: Date) {
  const parts = dayKeyFormatter.formatToParts(date);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((item) => item.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
}

function dayKeyToUtcDay(key: string) {
  return Math.floor(Date.parse(`${key}T00:00:00Z`) / 86_400_000);
}

export function karachiDayDiff(date: Date, now: Date) {
  return (
    dayKeyToUtcDay(formatDayKey(now)) - dayKeyToUtcDay(formatDayKey(date))
  );
}

export function formatTime(date: Date) {
  return timeFormatter
    .format(date)
    .replace(/[\u202f\u00a0]/g, " ")
    .replace(/\s?(am|pm)$/i, (match) => match.toUpperCase());
}

export function formatTimeLabel(date: Date) {
  return formatTime(date);
}

export function formatWeekday(date: Date) {
  return weekdayFormatter.format(date);
}

export function formatShortWeekday(date: Date) {
  return shortWeekdayFormatter.format(date);
}

export function formatDayMonth(date: Date) {
  return dateFormatter.format(date);
}

export function formatMonthYear(date: Date) {
  return monthYearFormatter.format(date);
}

/** "Just now", "12 min ago", "2 hrs ago", "Yesterday", "3 days ago", "12 Dec". */
export function formatRelativeTime(date: Date, now = new Date()) {
  const diffMs = Math.max(0, now.getTime() - date.getTime());
  const diffDays = karachiDayDiff(date, now);

  if (diffDays <= 0) {
    const minutes = Math.floor(diffMs / 60_000);
    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes} min ago`;
    const hours = Math.floor(minutes / 60);
    return `${hours} ${hours === 1 ? "hr" : "hrs"} ago`;
  }
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;
  return formatDayMonth(date);
}

/** "Today · 6:42 PM", "Yesterday · 11:04 AM", "22 Dec · 11:03 AM". */
export function formatDayTime(date: Date, now = new Date()) {
  const diffDays = karachiDayDiff(date, now);
  if (diffDays <= 0) return `Today · ${formatTime(date)}`;
  if (diffDays === 1) return `Yesterday · ${formatTime(date)}`;
  return `${formatDayMonth(date)} · ${formatTime(date)}`;
}
