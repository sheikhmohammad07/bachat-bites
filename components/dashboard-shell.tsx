"use client";

import {
  useEffect,
  useState,
  type ComponentType,
  type ReactNode,
} from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/logo";
import {
  AlertTriangle,
  ArrowUpRight,
  Bell,
  CheckCircle,
  Close,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Receipt,
  Search,
  Store,
  Users,
  Wallet,
  type IconProps,
} from "@/components/icons";

export type ShellIcon =
  | "dashboard"
  | "listings"
  | "orders"
  | "payouts"
  | "partners"
  | "customers"
  | "alerts";

export type ShellNavItem = {
  label: string;
  href: string;
  icon: ShellIcon;
  badge?: string | number;
};

export type ShellNotification = {
  id: string;
  title: string;
  body: string;
  time: string;
  tone: "info" | "good" | "warn";
};

type DashboardShellProps = {
  role: "restaurant" | "admin";
  roleLabel: string;
  workspaceName: string;
  workspaceMeta: string;
  workspaceInitials: string;
  user: { name: string; role: string; initials: string };
  nav: ShellNavItem[];
  notifications?: ShellNotification[];
  accent?: "saffron" | "chili";
  children: ReactNode;
};

const ICONS: Record<ShellIcon, ComponentType<IconProps>> = {
  dashboard: LayoutDashboard,
  listings: Package,
  orders: Receipt,
  payouts: Wallet,
  partners: Store,
  customers: Users,
  alerts: AlertTriangle,
};

function SidebarBody({
  role,
  roleLabel,
  workspaceName,
  workspaceMeta,
  workspaceInitials,
  user,
  nav,
  accent,
  pathname,
  onNavigate,
}: Omit<DashboardShellProps, "children" | "notifications"> & {
  accent: "saffron" | "chili";
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <>
      <div className="px-5 pt-6">
        <Logo light />
      </div>

      <div className="px-5 pt-5">
        <span
          className={`inline-flex items-center rounded-full border-2 border-ink px-3 py-1 text-[0.62rem] font-extrabold uppercase tracking-[0.14em] ${
            accent === "chili" ? "bg-chili text-cream" : "bg-saffron text-ink"
          }`}
        >
          {roleLabel}
        </span>
        <div className="mt-4 flex items-center gap-3 rounded-2xl border-2 border-cream/10 bg-cream/[0.06] p-3">
          <span
            className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl border-2 border-ink font-display text-sm font-extrabold ${
              accent === "chili"
                ? "bg-chili text-cream"
                : "bg-saffron text-ink"
            }`}
          >
            {workspaceInitials}
          </span>
          <div className="min-w-0">
            <p className="truncate font-display text-sm font-extrabold text-cream">
              {workspaceName}
            </p>
            <p className="truncate text-[0.68rem] font-semibold text-cream/55">
              {workspaceMeta}
            </p>
          </div>
        </div>
      </div>

      <nav aria-label="Workspace" className="mt-6 flex-1 overflow-y-auto px-4">
        <p className="px-2 pb-2 text-[0.62rem] font-extrabold uppercase tracking-[0.16em] text-cream/40">
          Workspace
        </p>
        <ul className="space-y-1.5">
          {nav.map((item) => {
            const Icon = ICONS[item.icon];
            const isRoot = item.href === `/${role}`;
            const active = isRoot
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-2xl border-2 px-3.5 py-3 text-sm font-bold transition-colors ${
                    active
                      ? accent === "chili"
                        ? "border-ink bg-chili text-cream shadow-[2px_2px_0_0_#fbf5e9]"
                        : "border-ink bg-saffron text-ink shadow-[2px_2px_0_0_#fbf5e9]"
                      : "border-transparent text-cream/70 hover:bg-cream/10 hover:text-cream"
                  }`}
                >
                  <Icon className="h-[1.15rem] w-[1.15rem] shrink-0" />
                  <span className="flex-1">{item.label}</span>
                  {item.badge !== undefined && (
                    <span
                      className={`grid h-6 min-w-6 place-items-center rounded-full border-2 border-ink px-1.5 text-[0.65rem] font-extrabold ${
                        active ? "bg-ink text-cream" : "bg-cream text-ink"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="mt-auto space-y-1 border-t-2 border-cream/10 p-4">
        <Link
          href="/"
          onClick={onNavigate}
          className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-bold text-cream/70 transition-colors hover:bg-cream/10 hover:text-cream"
        >
          <ArrowUpRight className="h-4 w-4" />
          View customer site
        </Link>
        <Link
          href="/login"
          onClick={onNavigate}
          className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-bold text-cream/70 transition-colors hover:bg-cream/10 hover:text-cream"
        >
          <LogOut className="h-4 w-4" />
          Switch role
        </Link>
        <div className="mt-2 flex items-center gap-3 rounded-2xl border-2 border-cream/10 bg-cream/[0.06] p-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-ink bg-cream font-display text-[0.7rem] font-extrabold text-ink">
            {user.initials}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-cream">{user.name}</p>
            <p className="truncate text-[0.66rem] font-semibold text-cream/50">
              {user.role}
            </p>
          </div>
        </div>
      </div>
    </>
  );
}

export function DashboardShell({
  role,
  roleLabel,
  workspaceName,
  workspaceMeta,
  workspaceInitials,
  user,
  nav,
  notifications = [],
  accent = "saffron",
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen]);

  useEffect(() => {
    if (!notifOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setNotifOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [notifOpen]);

  const activeItem =
    nav.find((item) => {
      const isRoot = item.href === `/${role}`;
      return isRoot
        ? pathname === item.href
        : pathname === item.href || pathname.startsWith(`${item.href}/`);
    }) ?? nav[0];

  const sidebarProps = {
    role,
    roleLabel,
    workspaceName,
    workspaceMeta,
    workspaceInitials,
    user,
    nav,
    accent,
    pathname,
  } as const;

  return (
    <div className="min-h-screen bg-cream">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-50 hidden w-[272px] flex-col border-r-2 border-ink bg-ink lg:flex">
        <SidebarBody {...sidebarProps} />
      </aside>

      {/* Mobile drawer */}
      <div
        className={`fixed inset-0 z-[80] lg:hidden ${
          mobileOpen ? "" : "pointer-events-none"
        }`}
        aria-hidden={!mobileOpen}
      >
        <button
          type="button"
          tabIndex={-1}
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
          className={`absolute inset-0 h-full w-full cursor-default bg-ink/60 backdrop-blur-[2px] transition-opacity duration-300 ${
            mobileOpen ? "opacity-100" : "opacity-0"
          }`}
        />
        <aside
          role="dialog"
          aria-modal="true"
          aria-label="Workspace navigation"
          inert={!mobileOpen}
          className={`absolute inset-y-0 left-0 flex w-[290px] max-w-[85vw] flex-col border-r-2 border-ink bg-ink text-cream transition-transform duration-300 ease-out ${
            mobileOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
            className="absolute right-3 top-4 z-10 grid h-9 w-9 place-items-center rounded-full border-2 border-cream/20 text-cream transition-colors hover:bg-cream/10"
          >
            <Close className="h-4 w-4" />
          </button>
          <SidebarBody
            {...sidebarProps}
            onNavigate={() => setMobileOpen(false)}
          />
        </aside>
      </div>

      {/* Content column */}
      <div className="flex min-h-screen flex-col lg:pl-[272px]">
        <header className="sticky top-0 z-40 border-b-2 border-ink/10 bg-cream/90 backdrop-blur-xl">
          <div className="flex h-[4.5rem] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation"
                className="grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 border-ink bg-paper transition-colors hover:bg-saffron lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <p className="text-[0.62rem] font-extrabold uppercase tracking-[0.16em] text-ink-soft">
                  {roleLabel}
                </p>
                <p className="truncate font-display text-lg font-extrabold leading-tight tracking-tight text-ink">
                  {activeItem.label}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <label className="relative hidden md:block">
                <span className="sr-only">Search workspace</span>
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
                <input
                  type="search"
                  placeholder={
                    role === "admin"
                      ? "Search kitchens, orders…"
                      : "Search orders, boxes…"
                  }
                  className="h-11 w-56 rounded-full border-2 border-ink/15 bg-paper pl-10 pr-4 text-sm font-medium outline-none transition-colors placeholder:text-ink-soft/60 focus:border-ink focus:ring-2 focus:ring-saffron/50 lg:w-64"
                />
              </label>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setNotifOpen((value) => !value)}
                  aria-expanded={notifOpen}
                  aria-label={`Notifications, ${notifications.length} unread`}
                  className="relative grid h-11 w-11 place-items-center rounded-full border-2 border-ink bg-paper transition-colors hover:bg-saffron"
                >
                  <Bell className="h-5 w-5" />
                  {notifications.length > 0 && (
                    <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full border-2 border-ink bg-chili px-1 text-[0.62rem] font-extrabold text-cream">
                      {notifications.length}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="animate-rise absolute right-0 top-[calc(100%+0.65rem)] z-50 w-[330px] max-w-[calc(100vw-2rem)] rounded-2xl border-2 border-ink bg-paper p-2 shadow-pop">
                    <div className="flex items-center justify-between px-2.5 py-2">
                      <p className="font-display text-sm font-extrabold">
                        Notifications
                      </p>
                      <button
                        type="button"
                        onClick={() => setNotifOpen(false)}
                        aria-label="Close notifications"
                        className="grid h-7 w-7 place-items-center rounded-full transition-colors hover:bg-cream-deep"
                      >
                        <Close className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    {notifications.length === 0 ? (
                      <p className="px-2.5 py-4 text-sm text-ink-soft">
                        You’re all caught up.
                      </p>
                    ) : (
                      <ul className="space-y-1">
                        {notifications.map((item) => (
                          <li
                            key={item.id}
                            className="flex gap-3 rounded-xl px-2.5 py-2.5 transition-colors hover:bg-cream"
                          >
                            <span
                              className={`mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 border-ink ${
                                item.tone === "good"
                                  ? "bg-leaf-tint text-leaf"
                                  : item.tone === "warn"
                                    ? "bg-chili-soft text-chili"
                                    : "bg-saffron-soft text-ink"
                              }`}
                            >
                              {item.tone === "warn" ? (
                                <AlertTriangle className="h-4 w-4" />
                              ) : item.tone === "good" ? (
                                <CheckCircle className="h-4 w-4" />
                              ) : (
                                <Bell className="h-4 w-4" />
                              )}
                            </span>
                            <div className="min-w-0">
                              <p className="text-sm font-bold leading-snug">
                                {item.title}
                              </p>
                              <p className="mt-0.5 text-xs leading-relaxed text-ink-soft">
                                {item.body}
                              </p>
                              <p className="mt-1 text-[0.65rem] font-bold uppercase tracking-wider text-ink-soft/60">
                                {item.time}
                              </p>
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2.5 rounded-full border-2 border-ink bg-paper py-1.5 pl-1.5 pr-2 sm:pr-4">
                <span
                  className={`grid h-8 w-8 place-items-center rounded-full border-2 border-ink font-display text-[0.68rem] font-extrabold ${
                    accent === "chili"
                      ? "bg-chili text-cream"
                      : "bg-saffron text-ink"
                  }`}
                >
                  {user.initials}
                </span>
                <div className="hidden leading-tight sm:block">
                  <p className="text-xs font-extrabold">{user.name}</p>
                  <p className="text-[0.64rem] font-semibold text-ink-soft">
                    {user.role}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </header>

        <main
          id="main-content"
          className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
        >
          <div className="mx-auto w-full max-w-[1280px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
