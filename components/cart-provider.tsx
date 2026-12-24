"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { Deal } from "@/lib/data";

export type BagLine = { deal: Deal; qty: number };
export type Toast = { id: number; message: string };

type CartContextValue = {
  lines: BagLine[];
  count: number;
  subtotal: number;
  originalTotal: number;
  savings: number;
  add: (deal: Deal) => void;
  addMany: (deal: Deal, qty: number) => void;
  setQty: (id: string, qty: number) => void;
  remove: (id: string) => void;
  clear: () => void;
  isOpen: boolean;
  open: () => void;
  close: () => void;
  toast: Toast | null;
  dismissToast: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

const STORAGE_KEY = "bachat-bites-bag-v1";
const MAX_PER_DEAL = 4;
const TOAST_MS = 3200;

function isBagLine(value: unknown): value is BagLine {
  if (!value || typeof value !== "object") return false;
  const line = value as Partial<BagLine>;
  return (
    typeof line.qty === "number" &&
    line.qty > 0 &&
    !!line.deal &&
    typeof line.deal.id === "string" &&
    typeof line.deal.price === "number"
  );
}

/** Quantity ceiling for a deal: min(4, whatever the kitchen has left). */
function capForDeal(deal: Deal) {
  const stock = Number.isFinite(deal.unitsLeft) ? deal.unitsLeft : 0;
  return Math.max(0, Math.min(MAX_PER_DEAL, Math.floor(stock)));
}

function restoreLine(line: BagLine): BagLine | null {
  const cap = capForDeal(line.deal);
  if (cap <= 0) return null;
  const qty = Math.min(cap, Math.max(1, Math.round(line.qty)));
  return { ...line, qty };
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<BagLine[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [toast, setToast] = useState<Toast | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Restore the bag saved on this device (after mount, so SSR markup stays stable).
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed: unknown = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            const restored = parsed
              .filter(isBagLine)
              .map(restoreLine)
              .filter((line): line is BagLine => line !== null)
              .slice(0, 12);
            if (restored.length > 0) {
              setLines((prev) => (prev.length > 0 ? prev : restored));
            }
          }
        }
      } catch {
        // Storage unavailable or corrupt — start with an empty bag.
      }
      setHydrated(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      // Ignore quota / privacy-mode errors.
    }
  }, [lines, hydrated]);

  useEffect(() => {
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast(null);
  }, []);

  const notify = useCallback((message: string) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), message });
    toastTimer.current = setTimeout(() => setToast(null), TOAST_MS);
  }, []);

  const add = useCallback(
    (deal: Deal) => {
      const cap = capForDeal(deal);
      if (cap <= 0) {
        notify(`${deal.title} is sold out for today`);
        return;
      }
      const existing = lines.find((line) => line.deal.id === deal.id);
      if (existing && existing.qty >= cap) {
        notify(`Only ${cap} × ${deal.title} allowed per rescue`);
        return;
      }
      setLines((prev) => {
        const found = prev.find((line) => line.deal.id === deal.id);
        if (found) {
          return prev.map((line) =>
            line.deal.id === deal.id
              ? { deal, qty: Math.min(cap, line.qty + 1) }
              : line,
          );
        }
        return [...prev, { deal, qty: 1 }];
      });
      notify(`Added ${deal.title} to your bag`);
    },
    [lines, notify],
  );

  const addMany = useCallback(
    (deal: Deal, qty: number) => {
      const cap = capForDeal(deal);
      if (cap === 0) {
        notify(`${deal.title} is sold out for today`);
        return;
      }
      const wanted = Math.max(1, Math.round(qty));
      const existing = lines.find((line) => line.deal.id === deal.id);
      const room = cap - (existing?.qty ?? 0);
      if (room <= 0) {
        notify(`Only ${cap} × ${deal.title} allowed per rescue`);
        return;
      }
      const added = Math.min(wanted, room);
      setLines((prev) => {
        const found = prev.find((line) => line.deal.id === deal.id);
        if (found) {
          return prev.map((line) =>
            line.deal.id === deal.id
              ? { deal, qty: Math.min(cap, line.qty + added) }
              : line,
          );
        }
        return [...prev, { deal, qty: added }];
      });
      notify(`Added ${added} × ${deal.title} to your bag`);
    },
    [lines, notify],
  );

  const setQty = useCallback((id: string, qty: number) => {
    setLines((prev) => {
      if (qty <= 0) return prev.filter((line) => line.deal.id !== id);
      return prev.flatMap((line) => {
        if (line.deal.id !== id) return [line];
        const cap = capForDeal(line.deal);
        if (cap <= 0) return [];
        return [
          {
            ...line,
            qty: Math.min(cap, Math.max(1, Math.round(qty))),
          },
        ];
      });
    });
  }, []);

  const remove = useCallback((id: string) => {
    setLines((prev) => prev.filter((line) => line.deal.id !== id));
  }, []);

  const clear = useCallback(() => setLines([]), []);
  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);

  const totals = useMemo(() => {
    return lines.reduce(
      (acc, { deal, qty }) => {
        acc.count += qty;
        acc.subtotal += deal.price * qty;
        acc.originalTotal += deal.originalPrice * qty;
        return acc;
      },
      { count: 0, subtotal: 0, originalTotal: 0 },
    );
  }, [lines]);

  const value = useMemo<CartContextValue>(
    () => ({
      lines,
      count: totals.count,
      subtotal: totals.subtotal,
      originalTotal: totals.originalTotal,
      savings: totals.originalTotal - totals.subtotal,
      add,
      addMany,
      setQty,
      remove,
      clear,
      isOpen,
      open,
      close,
      toast,
      dismissToast,
    }),
    [
      lines,
      totals,
      add,
      addMany,
      setQty,
      remove,
      clear,
      isOpen,
      open,
      close,
      toast,
      dismissToast,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
