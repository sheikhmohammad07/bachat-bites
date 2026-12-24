import "server-only";

import { randomInt, randomUUID } from "node:crypto";
import { cacheLife, cacheTag } from "next/cache";
import { z } from "zod";
import { COLLECTIONS, getDb } from "@/lib/db";
import type { DealDoc, OrderDoc } from "@/lib/db-types";
import { formatRs } from "@/lib/data";
import {
  MAX_LINES_PER_ORDER,
  MAX_QTY_PER_DEAL,
  type CustomerOrder,
  type CustomerOrderHistory,
  type ImpactStat,
  type OrderActionResult,
  type OrderLine,
  type OrderStatus,
  type ReservationReceipt,
  type ReservationResult,
} from "@/lib/orders";

const ACTIVE_STATUSES: OrderStatus[] = ["reserved", "packing", "ready"];
const PAST_STATUSES: OrderStatus[] = ["collected", "cancelled"];

const ACTIVE_PRIORITY: Partial<Record<OrderStatus, number>> = {
  ready: 0,
  packing: 1,
  reserved: 2,
};

export function ordersCacheTag(customerId: string) {
  return `orders:${customerId}`;
}

const reservationSchema = z.object({
  items: z
    .array(
      z.object({
        dealId: z.string().trim().min(1).max(120),
        qty: z.number().int().min(1).max(MAX_QTY_PER_DEAL),
      }),
    )
    .min(1)
    .max(MAX_LINES_PER_ORDER),
  idempotencyKey: z.string().trim().min(8).max(128).optional(),
  payment: z.enum(["pay_at_pickup", "card", "wallet"]).optional(),
  paymentDetail: z.string().trim().max(80).optional(),
  customerPhone: z.string().trim().max(24).optional(),
  note: z.string().trim().max(300).optional(),
});

const orderIdSchema = z.string().trim().min(1).max(128);
const ratingSchema = z.number().int().min(1).max(5);
const reviewNoteSchema = z.string().trim().max(400).optional();

/** Keeps only a masked hint of the payment instrument — never full numbers. */
function safePaymentDetail(
  method: "pay_at_pickup" | "card" | "wallet",
  raw: string | undefined,
) {
  const value = raw?.trim();
  if (!value) return undefined;
  if (method === "card") {
    const digits = value.replace(/\D/g, "");
    if (digits.length >= 4) return `Card •••• ${digits.slice(-4)}`;
  }
  if (method === "wallet") {
    const digits = value.replace(/\D/g, "");
    const brand = /jazz/i.test(value)
      ? "JazzCash"
      : /easy/i.test(value)
        ? "EasyPaisa"
        : "Mobile wallet";
    if (digits.length >= 4) return `${brand} •••• ${digits.slice(-4)}`;
  }
  return value.slice(0, 80);
}

/* -------------------------------------------------------------------------- */
/*                                   Dates                                    */
/* -------------------------------------------------------------------------- */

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
const dateFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: KARACHI_TZ,
  day: "numeric",
  month: "short",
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

/** "Today · 6:42 PM", "Yesterday · …", "Saturday · …" or "12 Dec · …". */
function formatOrderTime(date: Date, now: Date) {
  const time = timeFormatter
    .format(date)
    .replace(/[\u202f\u00a0]/g, " ")
    .replace(/\s?(am|pm)$/i, (match) => match.toUpperCase());

  const dayDiff =
    dayKeyToUtcDay(formatDayKey(now)) - dayKeyToUtcDay(formatDayKey(date));

  let day: string;
  if (dayDiff <= 0) day = "Today";
  else if (dayDiff === 1) day = "Yesterday";
  else if (dayDiff < 7) day = weekdayFormatter.format(date);
  else day = dateFormatter.format(date);

  return `${day} · ${time}`;
}

/* -------------------------------------------------------------------------- */
/*                                  Mapping                                   */
/* -------------------------------------------------------------------------- */

function orderNote(order: Pick<OrderDoc, "status">) {
  switch (order.status) {
    case "reserved":
      return "Reserved — the kitchen will start packing closer to your pickup window.";
    case "packing":
      return "Your box is being packed fresh. It’ll be ready in about 15 minutes.";
    case "ready":
      return "Your box is packed and waiting — head over during your pickup window.";
    case "collected":
      return "Collected — hope every bite was worth it.";
    case "cancelled":
      return "This reservation was cancelled and the boxes were released.";
  }
}

function toCustomerOrder(doc: OrderDoc, now: Date): CustomerOrder {
  return {
    id: doc._id,
    code: doc.code,
    status: doc.status,
    items: doc.items.map((item) => ({ ...item })),
    boxCount: doc.items.reduce((sum, item) => sum + item.qty, 0),
    subtotal: doc.subtotal,
    originalTotal: doc.originalTotal,
    savings: doc.savings,
    placedAt: formatOrderTime(doc.createdAt, now),
    placedAtIso: doc.createdAt.toISOString(),
    statusUpdatedAt: formatOrderTime(doc.updatedAt ?? doc.createdAt, now),
    ...(doc.collectedAt
      ? { collectedOn: formatOrderTime(doc.collectedAt, now) }
      : {}),
    ...(doc.cancelledAt
      ? { cancelledOn: formatOrderTime(doc.cancelledAt, now) }
      : {}),
    ...(doc.rating !== undefined ? { rating: doc.rating } : {}),
    ...(doc.reviewNote ? { reviewNote: doc.reviewNote } : {}),
    payment: doc.payment ?? "Pay at pickup",
    ...(doc.paymentDetail ? { paymentDetail: doc.paymentDetail } : {}),
    ...(doc.customerPhone ? { customerPhone: doc.customerPhone } : {}),
    ...(doc.note ? { customerNote: doc.note } : {}),
    note: orderNote(doc),
  };
}

function receiptFromOrder(order: OrderDoc): ReservationReceipt {
  return {
    orderId: order._id,
    code: order.code,
    total: order.subtotal,
    savings: order.savings,
    count: order.items.reduce((sum, item) => sum + item.qty, 0),
    items: order.items.map((item) => ({
      title: item.title,
      qty: item.qty,
      pickup: item.pickup,
    })),
    status: order.status,
    payment: order.payment ?? "Pay at pickup",
    ...(order.paymentDetail ? { paymentDetail: order.paymentDetail } : {}),
  };
}

function computeImpact(orders: OrderDoc[]): ImpactStat[] {
  const counted = orders.filter((order) => order.status !== "cancelled");
  const meals = counted.reduce(
    (sum, order) =>
      sum + order.items.reduce((lineSum, item) => lineSum + item.qty, 0),
    0,
  );
  const saved = counted.reduce((sum, order) => sum + order.savings, 0);
  const kitchens = new Set(
    counted.flatMap((order) => order.items.map((item) => item.restaurant)),
  ).size;
  const co2Kg = meals * 1.3;
  const treeMonths = co2Kg / 18.4;

  return [
    { label: "Meals rescued", value: String(meals), note: "since you joined" },
    {
      label: "Saved so far",
      value: `Rs. ${formatRs(saved)}`,
      note: "vs. menu prices",
    },
    {
      label: "CO₂e avoided",
      value: `${co2Kg.toFixed(1)} kg`,
      note:
        treeMonths >= 0.5
          ? `roughly ${Math.max(1, Math.round(treeMonths))} tree-month${
              Math.round(treeMonths) === 1 ? "" : "s"
            }`
          : "a lighter footprint",
    },
    {
      label: "Kitchens tried",
      value: String(kitchens),
      note: "across Karachi",
    },
  ];
}

/* -------------------------------------------------------------------------- */
/*                                    Reads                                   */
/* -------------------------------------------------------------------------- */

/**
 * Cached per-customer order history. Tagged with `orders:<customerId>` so
 * reservations, collections and ratings can invalidate it immediately.
 */
/**
 * Cached single-order read scoped to the signed-in customer. Shares the
 * customer's orders tag so any collect/cancel/rate update invalidates it.
 */
export async function getOrderById(
  customerId: string,
  orderId: string,
): Promise<CustomerOrder | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag(ordersCacheTag(customerId));

  const parsed = orderIdSchema.safeParse(orderId);
  if (!parsed.success) return null;

  const db = await getDb();
  const doc = await db
    .collection<OrderDoc>(COLLECTIONS.orders)
    .findOne({ _id: parsed.data, customerId });
  if (!doc) return null;

  return toCustomerOrder(doc, new Date());
}

export async function getCustomerOrders(
  customerId: string,
): Promise<CustomerOrderHistory> {
  "use cache";
  cacheLife("minutes");
  cacheTag(ordersCacheTag(customerId));

  const db = await getDb();
  const docs = await db
    .collection<OrderDoc>(COLLECTIONS.orders)
    .find({ customerId })
    .sort({ createdAt: -1 })
    .toArray();

  const now = new Date();

  const active = docs
    .filter((doc) => ACTIVE_STATUSES.includes(doc.status))
    .sort(
      (a, b) =>
        (ACTIVE_PRIORITY[a.status] ?? 9) - (ACTIVE_PRIORITY[b.status] ?? 9) ||
        a.createdAt.getTime() - b.createdAt.getTime(),
    )
    .map((doc) => toCustomerOrder(doc, now));

  const past = docs
    .filter((doc) => PAST_STATUSES.includes(doc.status))
    .sort(
      (a, b) =>
        (b.collectedAt ?? b.createdAt).getTime() -
        (a.collectedAt ?? a.createdAt).getTime(),
    )
    .map((doc) => toCustomerOrder(doc, now));

  return { active, past, impact: computeImpact(docs) };
}

/* -------------------------------------------------------------------------- */
/*                                  Writes                                    */
/* -------------------------------------------------------------------------- */

type DuplicateKeyError = { code?: number; keyPattern?: Record<string, unknown> };

function isDuplicateKeyError(error: unknown): error is DuplicateKeyError {
  return (
    typeof error === "object" &&
    error !== null &&
    (error as DuplicateKeyError).code === 11000
  );
}

/**
 * Atomically reserves stock for every line, then writes one order with a
 * server-calculated price snapshot.
 *
 * - Stock is claimed with a conditional `findOneAndUpdate` so two shoppers
 *   can never reserve the same last box.
 * - Multi-line reservations are all-or-nothing: if line 2 fails, line 1's
 *   stock is released before returning.
 * - `idempotencyKey` (unique per customer) makes retries safe after a dropped
 *   response or double click.
 */
export async function createReservation(
  customerId: string,
  input: unknown,
): Promise<ReservationResult> {
  const parsed = reservationSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      code: "INVALID_INPUT",
      error: "Your bag looks invalid — please refresh the page and try again.",
    };
  }

  // Merge repeated lines so the per-deal cap cannot be bypassed.
  const merged = new Map<string, number>();
  for (const item of parsed.data.items) {
    merged.set(item.dealId, (merged.get(item.dealId) ?? 0) + item.qty);
  }
  for (const qty of merged.values()) {
    if (qty > MAX_QTY_PER_DEAL) {
      return {
        ok: false,
        code: "INVALID_INPUT",
        error: `You can reserve up to ${MAX_QTY_PER_DEAL} boxes of the same deal per order.`,
      };
    }
  }

  const { idempotencyKey } = parsed.data;
  const paymentMethod = parsed.data.payment ?? "pay_at_pickup";
  const rawDetail = parsed.data.paymentDetail?.trim();
  if (paymentMethod !== "pay_at_pickup") {
    const detailValue = paymentMethod === "card" ? rawDetail?.replace(/\D/g, "") : rawDetail;
    if (!detailValue || detailValue.length < 4) {
      return {
        ok: false,
        code: "INVALID_INPUT",
        error:
          paymentMethod === "card"
            ? "Add the card details for this demo payment, or choose pay at pickup."
            : "Choose a wallet and add the mobile number, or pay at pickup.",
      };
    }
  }

  const normalizedPhone = parsed.data.customerPhone
    ? parsed.data.customerPhone.replace(/\D/g, "")
    : undefined;
  if (
    parsed.data.customerPhone &&
    (!normalizedPhone ||
      normalizedPhone.length < 10 ||
      normalizedPhone.length > 15)
  ) {
    return {
      ok: false,
      code: "INVALID_INPUT",
      error: "Enter a valid mobile number so the kitchen can reach you at pickup.",
    };
  }

  const paymentDetail =
    paymentMethod === "pay_at_pickup"
      ? undefined
      : safePaymentDetail(paymentMethod, rawDetail);
  const customerNote = parsed.data.note?.trim() || undefined;

  const db = await getDb();
  const orders = db.collection<OrderDoc>(COLLECTIONS.orders);
  const deals = db.collection<DealDoc>(COLLECTIONS.deals);

  if (idempotencyKey) {
    const existing = await orders.findOne({ customerId, idempotencyKey });
    if (existing) {
      return {
        ok: true,
        receipt: receiptFromOrder(existing),
        replayed: true,
      };
    }
  }

  const now = new Date();
  const reserved: { dealId: string; qty: number; doc: DealDoc }[] = [];
  let released = false;

  const releaseReservedStock = async () => {
    // Rollback must be idempotent: the same call path can hit it after an
    // inner failure and again from the outer catch.
    if (released) return;
    released = true;
    for (const { dealId, qty } of reserved) {
      try {
        await deals.updateOne(
          { _id: dealId },
          { $inc: { unitsLeft: qty }, $set: { updatedAt: new Date() } },
        );
      } catch (error) {
        console.error(`[orders] failed to release stock for ${dealId}`, error);
      }
    }
  };

  for (const [dealId, qty] of merged) {
    const updated = await deals.findOneAndUpdate(
      { _id: dealId, active: true, unitsLeft: { $gte: qty } },
      { $inc: { unitsLeft: -qty }, $set: { updatedAt: now } },
      { returnDocument: "after" },
    );

    if (!updated) {
      await releaseReservedStock();

      const current = await deals.findOne({ _id: dealId });
      if (!current || !current.active) {
        return {
          ok: false,
          code: "UNAVAILABLE",
          error:
            "One of the boxes in your bag is no longer available. Please refresh and try again.",
        };
      }
      if (current.unitsLeft <= 0) {
        return {
          ok: false,
          code: "OUT_OF_STOCK",
          error: `${current.title} is sold out for today. Please remove it from your bag.`,
        };
      }
      return {
        ok: false,
        code: "OUT_OF_STOCK",
        error: `Only ${current.unitsLeft} × ${current.title} left — please update your bag and try again.`,
      };
    }

    reserved.push({ dealId, qty, doc: updated });
  }

  const items: OrderLine[] = reserved.map(({ qty, doc }) => ({
    dealId: doc._id,
    title: doc.title,
    restaurant: doc.restaurant,
    ...(doc.restaurantId ? { restaurantId: doc.restaurantId } : {}),
    area: doc.area,
    image: doc.image,
    imageAlt: doc.imageAlt,
    pickup: doc.pickup,
    qty,
    unitPrice: doc.price,
    originalUnitPrice: doc.originalPrice,
  }));

  const subtotal = items.reduce(
    (sum, item) => sum + item.unitPrice * item.qty,
    0,
  );
  const originalTotal = items.reduce(
    (sum, item) => sum + item.originalUnitPrice * item.qty,
    0,
  );

  const baseOrder: OrderDoc = {
    _id: randomUUID(),
    code: "",
    customerId,
    items,
    status: "reserved",
    subtotal,
    originalTotal,
    savings: originalTotal - subtotal,
    payment: paymentMethod === "pay_at_pickup" ? "Pay at pickup" : "Paid online",
    ...(paymentDetail ? { paymentDetail } : {}),
    ...(normalizedPhone ? { customerPhone: normalizedPhone } : {}),
    ...(customerNote ? { note: customerNote } : {}),
    ...(idempotencyKey ? { idempotencyKey } : {}),
    createdAt: now,
    updatedAt: now,
  };

  const MAX_CODE_ATTEMPTS = 12;

  try {
    for (let attempt = 0; attempt < MAX_CODE_ATTEMPTS; attempt += 1) {
      // 4-digit codes first (matches the receipt design); widen on collisions.
      const code =
        attempt < 8
          ? `BB-${randomInt(1000, 10000)}`
          : `BB-${randomInt(10000, 100000)}`;
      const order: OrderDoc = { ...baseOrder, code };

      try {
        await orders.insertOne(order);
        return { ok: true, receipt: receiptFromOrder(order), replayed: false };
      } catch (error) {
        if (!isDuplicateKeyError(error)) throw error;

        const isIdempotencyClash =
          error.keyPattern !== undefined &&
          "idempotencyKey" in error.keyPattern;

        if (isIdempotencyClash) {
          // Another request with the same key won the race. Release what we
          // claimed and return the winner's reservation.
          await releaseReservedStock();
          if (idempotencyKey) {
            const existing = await orders.findOne({
              customerId,
              idempotencyKey,
            });
            if (existing) {
              return {
                ok: true,
                receipt: receiptFromOrder(existing),
                replayed: true,
              };
            }
          }
          throw error;
        }

        // Unique pickup-code collision: keep the stock claim and retry.
      }
    }

    await releaseReservedStock();
    throw new Error("Could not allocate a unique pickup code");
  } catch (error) {
    // If insert failed for any unexpected reason, make sure stock is returned.
    // Successful paths already returned above, so reserved still holds claims.
    if (!(error instanceof Error && error.message === "Could not allocate a unique pickup code")) {
      await releaseReservedStock();
    }
    throw error;
  }
}

export async function collectOrder(
  customerId: string,
  orderId: string,
): Promise<OrderActionResult> {
  const parsed = orderIdSchema.safeParse(orderId);
  if (!parsed.success) {
    return { ok: false, code: "INVALID_INPUT", error: "Invalid order reference." };
  }

  const db = await getDb();
  const now = new Date();
  const updated = await db
    .collection<OrderDoc>(COLLECTIONS.orders)
    .findOneAndUpdate(
      {
        _id: parsed.data,
        customerId,
        status: { $in: ACTIVE_STATUSES },
      },
      { $set: { status: "collected", collectedAt: now, updatedAt: now } },
      { returnDocument: "after" },
    );

  if (!updated) {
    return {
      ok: false,
      code: "NOT_FOUND",
      error: "That pickup is no longer active. Refresh to see your latest orders.",
    };
  }

  return { ok: true, orderId: updated._id };
}

/**
 * Cancels an active reservation and releases its boxes back to the deals.
 * Cancelling an already-collected or cancelled order is reported as not found.
 */
export async function cancelOrder(
  customerId: string,
  orderId: string,
): Promise<OrderActionResult> {
  const parsedId = orderIdSchema.safeParse(orderId);
  if (!parsedId.success) {
    return { ok: false, code: "INVALID_INPUT", error: "Invalid order reference." };
  }

  const db = await getDb();
  const now = new Date();
  const cancelled = await db
    .collection<OrderDoc>(COLLECTIONS.orders)
    .findOneAndUpdate(
      {
        _id: parsedId.data,
        customerId,
        status: { $in: ACTIVE_STATUSES },
      },
      {
        $set: {
          status: "cancelled",
          cancelledAt: now,
          updatedAt: now,
        },
      },
      { returnDocument: "before" },
    );

  if (!cancelled) {
    return {
      ok: false,
      code: "NOT_FOUND",
      error:
        "That pickup can no longer be cancelled. Refresh to see your latest orders.",
    };
  }

  const deals = db.collection<DealDoc>(COLLECTIONS.deals);
  for (const item of cancelled.items) {
    try {
      const deal = await deals.findOne({ _id: item.dealId });
      if (!deal) continue;
      const nextLeft = deal.unitsLeft + item.qty;
      const reactivate =
        deal.listingStatus === "sold_out" && nextLeft > 0
          ? { listingStatus: "live" as const, active: true }
          : {};
      await deals.updateOne(
        { _id: item.dealId },
        {
          $set: {
            unitsLeft: nextLeft,
            ...reactivate,
            updatedAt: now,
          },
        },
      );
    } catch (error) {
      console.error(`[orders] failed to release stock for ${item.dealId}`, error);
    }
  }

  return { ok: true, orderId: parsedId.data };
}

export async function rateOrder(
  customerId: string,
  orderId: string,
  rating: number,
  reviewNote?: string,
): Promise<OrderActionResult> {
  const parsedId = orderIdSchema.safeParse(orderId);
  const parsedRating = ratingSchema.safeParse(rating);
  const parsedNote = reviewNoteSchema.safeParse(
    typeof reviewNote === "string" ? reviewNote.trim() : undefined,
  );
  if (!parsedId.success || !parsedRating.success) {
    return {
      ok: false,
      code: "INVALID_INPUT",
      error: "Choose a rating between 1 and 5 stars.",
    };
  }
  if (!parsedNote.success) {
    return {
      ok: false,
      code: "INVALID_INPUT",
      error: "Keep your review under 400 characters.",
    };
  }

  const note = parsedNote.data?.trim();
  const db = await getDb();
  const updated = await db
    .collection<OrderDoc>(COLLECTIONS.orders)
    .findOneAndUpdate(
      { _id: parsedId.data, customerId, status: "collected" },
      {
        $set: {
          rating: parsedRating.data,
          ...(note ? { reviewNote: note } : {}),
          updatedAt: new Date(),
        },
      },
      { returnDocument: "after" },
    );

  if (!updated) {
    return {
      ok: false,
      code: "NOT_FOUND",
      error: "We couldn’t find that completed rescue.",
    };
  }

  return { ok: true, orderId: parsedId.data };
}
