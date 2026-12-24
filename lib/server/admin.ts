import "server-only";

import { z } from "zod";
import { COLLECTIONS, getDb } from "@/lib/db";
import type {
  ActivityDoc,
  AlertDoc,
  CustomerStatus,
  DealDoc,
  NotificationDoc,
  OrderDoc,
  RestaurantDoc,
  SessionDoc,
  SettlementDoc,
  UserDoc,
} from "@/lib/db-types";
import type {
  AdminActivity,
  AdminAlert,
  AdminCustomer,
  AdminNotification,
  AdminOrder,
  AdminOrderStatus,
  AdminPartner,
  AdminSettlement,
  AdminWeeklyBar,
  AlertStatus,
} from "@/lib/admin-data";
import {
  formatDayTime,
  formatMonthYear,
  formatRelativeTime,
  formatShortWeekday,
  formatTime,
  karachiDayDiff,
} from "@/lib/server/time";
import { requireRole } from "@/lib/server/auth";

export type AdminMutationResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

export type AdminOverviewData = {
  partners: AdminPartner[];
  orders: AdminOrder[];
  alerts: AdminAlert[];
  activity: AdminActivity[];
  weeklyBars: AdminWeeklyBar[];
};

const DAY_MS = 86_400_000;
const ADMIN_ACTOR = "Ayesha (Admin)";

/* -------------------------------------------------------------------------- */
/*                                   Helpers                                  */
/* -------------------------------------------------------------------------- */

function adminOrderStatusOf(order: OrderDoc): AdminOrderStatus {
  if (order.flagged) return "flagged";
  switch (order.status) {
    case "reserved":
      return "new";
    case "packing":
      return "preparing";
    case "ready":
      return "ready";
    case "collected":
      return "collected";
    case "cancelled":
      return "cancelled";
  }
}

function itemMatches(
  item: OrderDoc["items"][number],
  restaurantId: string,
  restaurantName: string,
) {
  if (item.restaurantId) return item.restaurantId === restaurantId;
  return item.restaurant === restaurantName;
}

async function logActivity(
  actor: string,
  action: string,
  tone: ActivityDoc["tone"],
) {
  const db = await getDb();
  const now = new Date();
  await db.collection<ActivityDoc>(COLLECTIONS.activity).insertOne({
    _id: `act-${now.getTime()}-${Math.random().toString(36).slice(2, 8)}`,
    actor,
    action,
    tone,
    createdAt: now,
  });
}

/* -------------------------------------------------------------------------- */
/*                                    Reads                                   */
/* -------------------------------------------------------------------------- */

export async function getAdminPartners(): Promise<AdminPartner[]> {
  const db = await getDb();
  const [restaurants, orders] = await Promise.all([
    db
      .collection<RestaurantDoc>(COLLECTIONS.restaurants)
      .find({})
      .sort({ createdAt: 1, _id: 1 })
      .toArray(),
    db.collection<OrderDoc>(COLLECTIONS.orders).find({}).toArray(),
  ]);

  const liveByPartner = new Map<string, { orders: number; gmv: number }>();
  for (const restaurant of restaurants) {
    let orderCount = 0;
    let gmv = 0;
    for (const order of orders) {
      if (order.status === "cancelled") continue;
      const items = order.items.filter((item) =>
        itemMatches(item, restaurant._id, restaurant.name),
      );
      if (items.length === 0) continue;
      orderCount += 1;
      gmv += items.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
    }
    liveByPartner.set(restaurant._id, { orders: orderCount, gmv });
  }

  return restaurants.map((restaurant) => {
    const live = liveByPartner.get(restaurant._id) ?? { orders: 0, gmv: 0 };
    const gmv = (restaurant.historicalGmv ?? 0) + live.gmv;
    const commission =
      (restaurant.historicalCommission ?? 0) + Math.round(live.gmv * 0.15);
    return {
      id: restaurant._id,
      name: restaurant.name,
      owner: restaurant.ownerName,
      area: restaurant.area,
      cuisine: restaurant.cuisine,
      initials: restaurant.initials,
      tint: restaurant.tint,
      status: restaurant.status,
      rating: restaurant.rating,
      orders: (restaurant.historicalOrders ?? 0) + live.orders,
      gmv,
      commission,
      joined: restaurant.joinedLabel,
      ...(restaurant.submittedLabel
        ? { submitted: restaurant.submittedLabel }
        : {}),
      phone: restaurant.phone,
      email: restaurant.email,
      ...(restaurant.expectedBoxes !== undefined
        ? { expectedBoxes: restaurant.expectedBoxes }
        : {}),
      ...(restaurant.docs ? { docs: restaurant.docs } : {}),
      ...(restaurant.note ? { note: restaurant.note } : {}),
    };
  });
}

export async function getAdminOrders(): Promise<AdminOrder[]> {
  const db = await getDb();
  const now = new Date();
  const [orders, users, restaurants] = await Promise.all([
    db
      .collection<OrderDoc>(COLLECTIONS.orders)
      .find({})
      .sort({ createdAt: -1 })
      .toArray(),
    db.collection<UserDoc>(COLLECTIONS.users).find({ role: "foodie" }).toArray(),
    db.collection<RestaurantDoc>(COLLECTIONS.restaurants).find({}).toArray(),
  ]);
  const usersById = new Map(users.map((user) => [user._id, user]));
  const restaurantNames = new Map(restaurants.map((r) => [r._id, r.name]));

  return orders.map((order) => {
    const customer = usersById.get(order.customerId);
    const kitchenNames = Array.from(
      new Set(
        order.items.map(
          (item) =>
            (item.restaurantId && restaurantNames.get(item.restaurantId)) ||
            item.restaurant,
        ),
      ),
    );
    const pickups = Array.from(new Set(order.items.map((item) => item.pickup)));
    const first = order.items[0];
    const status = adminOrderStatusOf(order);
    return {
      id: order._id,
      code: order.code,
      customer: customer?.name ?? "Foodie",
      customerInitials: customer?.initials ?? "BB",
      kitchen: kitchenNames.join(" + "),
      area: first?.area ?? "Karachi",
      item: order.items
        .map((item) => (item.qty > 1 ? `${item.title} × ${item.qty}` : item.title))
        .join(" + "),
      amount: order.subtotal,
      status,
      placedAt: formatTime(order.createdAt),
      pickup: pickups.join(" / "),
      payment: order.payment ?? "Pay at pickup",
      ...(status === "flagged" && order.flagReason
        ? { flagReason: order.flagReason }
        : {}),
      ...(order.refundedAt ? { refunded: true } : {}),
    };
  });
}

export async function getAdminSettlements(): Promise<AdminSettlement[]> {
  const db = await getDb();
  const now = new Date();
  const docs = await db
    .collection<SettlementDoc>(COLLECTIONS.settlements)
    .find({})
    .sort({ requestedAt: -1 })
    .toArray();

  return docs.map((doc) => ({
    id: doc._id,
    partner: doc.partnerName,
    partnerInitials: doc.partnerInitials,
    area: doc.area,
    period: doc.periodLabel,
    orders: doc.orders,
    gross: doc.gross,
    commission: doc.commission,
    net: doc.net,
    status: doc.status,
    requestedAt: formatDayTime(doc.requestedAt, now),
    method: doc.method,
    ...(doc.reference ? { reference: doc.reference } : {}),
    ...(doc.note ? { note: doc.note } : {}),
  }));
}

export async function getAdminCustomers(): Promise<AdminCustomer[]> {
  const db = await getDb();
  const now = new Date();
  const [users, orders] = await Promise.all([
    db
      .collection<UserDoc>(COLLECTIONS.users)
      .find({ role: "foodie" })
      .sort({ createdAt: 1, _id: 1 })
      .toArray(),
    db.collection<OrderDoc>(COLLECTIONS.orders).find({}).toArray(),
  ]);

  const stats = new Map<
    string,
    { orders: number; meals: number; saved: number; latest?: OrderDoc }
  >();
  for (const order of orders) {
    const existing = stats.get(order.customerId) ?? {
      orders: 0,
      meals: 0,
      saved: 0,
    };
    existing.orders += 1;
    existing.meals += order.items.reduce((sum, item) => sum + item.qty, 0);
    existing.saved += order.savings;
    if (
      !existing.latest ||
      order.createdAt.getTime() > existing.latest.createdAt.getTime()
    ) {
      existing.latest = order;
    }
    stats.set(order.customerId, existing);
  }

  return users.map((user) => {
    const live = stats.get(user._id) ?? { orders: 0, meals: 0, saved: 0 };
    const latest = live.latest;
    const status: CustomerStatus = user.customerStatus ?? "active";
    const lastOrder = latest
      ? `${formatRelativeTime(latest.createdAt, now)} · ${latest.code}`
      : "No orders yet";
    return {
      id: user._id,
      name: user.name,
      initials: user.initials,
      tint: user.tint,
      phone: user.phone,
      email: user.email,
      area: user.area,
      orders: (user.historicalOrders ?? 0) + live.orders,
      meals: (user.historicalMeals ?? 0) + live.meals,
      saved: (user.historicalSaved ?? 0) + live.saved,
      joined: user.joinedLabel ?? formatMonthYear(user.createdAt),
      lastOrder,
      status,
      favouriteKitchen: user.favouriteKitchen || "—",
      ...(user.notes ? { notes: user.notes } : {}),
    };
  });
}

export async function getAdminAlerts(): Promise<AdminAlert[]> {
  const db = await getDb();
  const now = new Date();
  const docs = await db
    .collection<AlertDoc>(COLLECTIONS.alerts)
    .find({})
    .sort({ createdAt: -1 })
    .toArray();
  return docs.map((doc) => ({
    id: doc._id,
    title: doc.title,
    body: doc.body,
    category: doc.category,
    severity: doc.severity,
    status: doc.status,
    time: formatRelativeTime(doc.createdAt, now),
    ...(doc.partnerName ? { partner: doc.partnerName } : {}),
    ...(doc.orderCode ? { orderCode: doc.orderCode } : {}),
    ...(doc.assignee ? { assignee: doc.assignee } : {}),
    ...(doc.resolution ? { resolution: doc.resolution } : {}),
  }));
}

export async function getAdminActivity(): Promise<AdminActivity[]> {
  const db = await getDb();
  const docs = await db
    .collection<ActivityDoc>(COLLECTIONS.activity)
    .find({})
    .sort({ createdAt: -1 })
    .limit(14)
    .toArray();
  return docs.map((doc) => ({
    id: doc._id,
    time: formatTime(doc.createdAt),
    actor: doc.actor,
    action: doc.action,
    tone: doc.tone,
  }));
}

export async function getAdminNotifications(): Promise<AdminNotification[]> {
  const db = await getDb();
  const now = new Date();
  const docs = await db
    .collection<NotificationDoc>(COLLECTIONS.notifications)
    .find({ audience: "admin" })
    .sort({ createdAt: -1 })
    .limit(12)
    .toArray();
  return docs.map((doc) => ({
    id: doc._id,
    title: doc.title,
    body: doc.body,
    time: formatRelativeTime(doc.createdAt, now),
    tone: doc.tone,
  }));
}

export async function getAdminWeeklyBars(): Promise<AdminWeeklyBar[]> {
  const db = await getDb();
  const now = new Date();
  const orders = await db
    .collection<OrderDoc>(COLLECTIONS.orders)
    .find(
      { createdAt: { $gte: new Date(now.getTime() - 7 * DAY_MS) } },
      { projection: { status: 1, subtotal: 1, createdAt: 1 } },
    )
    .toArray();

  const buckets = Array.from({ length: 7 }, (_, index) => {
    const daysAgo = 6 - index;
    const date = new Date(now.getTime() - daysAgo * DAY_MS);
    return {
      day: formatShortWeekday(date),
      amount: 0,
    };
  });

  for (const order of orders) {
    if (order.status === "cancelled") continue;
    const diff = karachiDayDiff(order.createdAt, now);
    if (diff < 0 || diff > 6) continue;
    buckets[6 - diff].amount += order.subtotal;
  }

  const max = Math.max(1, ...buckets.map((item) => item.amount));
  return buckets.map((bucket) => ({
    day: bucket.day,
    value: Math.max(8, Math.round((bucket.amount / max) * 100)),
    amount: bucket.amount,
  }));
}

export async function getAdminOverviewData(): Promise<AdminOverviewData> {
  const [partners, orders, alerts, activity, weeklyBars] = await Promise.all([
    getAdminPartners(),
    getAdminOrders(),
    getAdminAlerts(),
    getAdminActivity(),
    getAdminWeeklyBars(),
  ]);
  return { partners, orders, alerts, activity, weeklyBars };
}

/* -------------------------------------------------------------------------- */
/*                                  Mutations                                 */
/* -------------------------------------------------------------------------- */

const partnerActionSchema = z.enum([
  "approve",
  "decline",
  "suspend",
  "reinstate",
  "request_changes",
]);
export type PartnerAction = z.infer<typeof partnerActionSchema>;

export async function applyPartnerAction(
  partnerId: string,
  action: PartnerAction,
  note?: string,
): Promise<AdminMutationResult<AdminPartner[]>> {
  await requireRole("admin");
  const parsedAction = partnerActionSchema.safeParse(action);
  if (!parsedAction.success || typeof partnerId !== "string") {
    return { ok: false, error: "Invalid partner action." };
  }
  const db = await getDb();
  const restaurants = db.collection<RestaurantDoc>(COLLECTIONS.restaurants);
  const deals = db.collection<DealDoc>(COLLECTIONS.deals);
  const restaurant = await restaurants.findOne({ _id: partnerId });
  if (!restaurant) {
    return { ok: false, error: "That partner no longer exists." };
  }
  const now = new Date();

  switch (parsedAction.data) {
    case "approve": {
      await restaurants.updateOne(
        { _id: partnerId },
        {
          $set: { status: "live", joinedLabel: "Today", updatedAt: now },
          $unset: { submittedLabel: "", note: "" },
        },
      );
      if (restaurant.ownerUserId) {
        await db.collection<UserDoc>(COLLECTIONS.users).updateOne(
          { _id: restaurant.ownerUserId },
          {
            $set: {
              roleLabel: "Owner · Live partner",
              status: "active",
              updatedAt: now,
            },
          },
        );
      }
      await logActivity(
        ADMIN_ACTOR,
        `Approved ${restaurant.name} — kitchen is live and can start listing boxes.`,
        "good",
      );
      break;
    }
    case "decline": {
      await restaurants.deleteOne({ _id: partnerId });
      if (restaurant.ownerUserId) {
        await Promise.all([
          db
            .collection<UserDoc>(COLLECTIONS.users)
            .deleteOne({ _id: restaurant.ownerUserId, role: "restaurant" }),
          db
            .collection<SessionDoc>(COLLECTIONS.sessions)
            .deleteMany({ userId: restaurant.ownerUserId }),
        ]);
      }
      await logActivity(
        ADMIN_ACTOR,
        `Declined ${restaurant.name}’s partner application and notified the owner.`,
        "warn",
      );
      break;
    }
    case "request_changes": {
      const reviewNote =
        note?.trim() || "please review your documents and re-submit.";
      await restaurants.updateOne(
        { _id: partnerId },
        {
          $set: {
            note: `Changes requested: ${reviewNote}`,
            submittedLabel: "Just now",
            updatedAt: now,
          },
        },
      );
      await logActivity(
        ADMIN_ACTOR,
        `Requested changes from ${restaurant.name}: ${reviewNote}`,
        "info",
      );
      break;
    }
    case "suspend": {
      await restaurants.updateOne(
        { _id: partnerId },
        {
          $set: {
            status: "suspended",
            note: "Suspended by admin — listings hidden and payouts paused.",
            updatedAt: now,
          },
        },
      );
      await deals.updateMany(
        { restaurantId: partnerId },
        { $set: { active: false, listingStatus: "paused", updatedAt: now } },
      );
      await db
        .collection<SettlementDoc>(COLLECTIONS.settlements)
        .updateMany(
          { partnerId, status: { $in: ["pending", "processing"] } },
          {
            $set: {
              status: "on_hold",
              note: "On hold — partner suspended pending review.",
              updatedAt: now,
            },
          },
        );
      await logActivity(
        ADMIN_ACTOR,
        `Suspended ${restaurant.name} — listings hidden and payouts paused.`,
        "warn",
      );
      break;
    }
    case "reinstate": {
      await restaurants.updateOne(
        { _id: partnerId },
        {
          $set: { status: "live", updatedAt: now },
          $unset: { note: "" },
        },
      );
      await deals.updateMany(
        { restaurantId: partnerId, unitsLeft: { $gt: 0 } },
        { $set: { active: true, listingStatus: "live", updatedAt: now } },
      );
      await deals.updateMany(
        { restaurantId: partnerId, unitsLeft: { $lte: 0 } },
        { $set: { active: true, listingStatus: "sold_out", updatedAt: now } },
      );
      await logActivity(
        ADMIN_ACTOR,
        `Reinstated ${restaurant.name} — listings are live again.`,
        "good",
      );
      break;
    }
  }

  return { ok: true, data: await getAdminPartners() };
}

const adminOrderActionSchema = z.enum(["cancel", "resolve_flag", "refund"]);
export type AdminOrderAction = z.infer<typeof adminOrderActionSchema>;

export async function applyAdminOrderAction(
  orderId: string,
  action: AdminOrderAction,
): Promise<AdminMutationResult<AdminOrder[]>> {
  await requireRole("admin");
  const parsed = adminOrderActionSchema.safeParse(action);
  if (!parsed.success || typeof orderId !== "string") {
    return { ok: false, error: "Invalid order action." };
  }
  const db = await getDb();
  const orders = db.collection<OrderDoc>(COLLECTIONS.orders);
  const deals = db.collection<DealDoc>(COLLECTIONS.deals);
  const order = await orders.findOne({ _id: orderId });
  if (!order) return { ok: false, error: "That order no longer exists." };
  const now = new Date();

  if (parsed.data === "refund") {
    if (order.status !== "collected") {
      return {
        ok: false,
        error: "Only collected orders can receive a goodwill refund.",
      };
    }
    if (order.refundedAt) {
      return { ok: false, error: "That order has already been refunded." };
    }
    await orders.updateOne(
      { _id: orderId },
      {
        $set: {
          refundedAt: now,
          refundNote: `Goodwill refund of Rs. ${order.subtotal.toLocaleString("en-US")} issued by admin.`,
          updatedAt: now,
        },
      },
    );
    await logActivity(
      ADMIN_ACTOR,
      `Issued goodwill refund of Rs. ${order.subtotal.toLocaleString("en-US")} for ${order.code}.`,
      "good",
    );
    return { ok: true, data: await getAdminOrders() };
  }

  if (parsed.data === "resolve_flag") {
    if (!order.flagged) {
      return { ok: false, error: "That order is no longer flagged." };
    }
    await orders.updateOne(
      { _id: orderId },
      {
        $set: { status: "ready", flagged: false, updatedAt: now },
        $unset: { flagReason: "" },
      },
    );
    await logActivity(
      ADMIN_ACTOR,
      `Resolved flag on ${order.code} — restored to ready for pickup.`,
      "good",
    );
  } else {
    if (order.status === "cancelled") {
      return { ok: false, error: "That order is already cancelled." };
    }
    for (const item of order.items) {
      await deals.updateOne(
        { _id: item.dealId },
        { $inc: { unitsLeft: item.qty }, $set: { updatedAt: now } },
      );
      await deals.updateOne(
        { _id: item.dealId, listingStatus: "sold_out" },
        { $set: { listingStatus: "live", active: true, updatedAt: now } },
      );
    }
    await orders.updateOne(
      { _id: orderId },
      {
        $set: { status: "cancelled", flagged: false, updatedAt: now },
        $unset: { flagReason: "" },
      },
    );
    await logActivity(
      ADMIN_ACTOR,
      `Cancelled and refunded ${order.code} — stock released and kitchen notified.`,
      "warn",
    );
  }

  return { ok: true, data: await getAdminOrders() };
}

const settlementActionSchema = z.enum([
  "settle",
  "mark_paid",
  "hold",
  "release",
]);
export type SettlementAction = z.infer<typeof settlementActionSchema>;

function settlementReference() {
  return `STL-${String(Date.now()).slice(-6)}`;
}

export async function applySettlementAction(
  settlementId: string,
  action: SettlementAction,
): Promise<AdminMutationResult<AdminSettlement[]>> {
  await requireRole("admin");
  const parsed = settlementActionSchema.safeParse(action);
  if (!parsed.success || typeof settlementId !== "string") {
    return { ok: false, error: "Invalid payout action." };
  }
  const db = await getDb();
  const settlements = db.collection<SettlementDoc>(COLLECTIONS.settlements);
  const item = await settlements.findOne({ _id: settlementId });
  if (!item) return { ok: false, error: "That payout no longer exists." };
  const now = new Date();

  switch (parsed.data) {
    case "settle":
    case "mark_paid": {
      const reference =
        item.reference && item.reference !== "Queued"
          ? item.reference
          : settlementReference();
      await settlements.updateOne(
        { _id: settlementId },
        { $set: { status: "paid", reference, updatedAt: now } },
      );
      await logActivity(
        ADMIN_ACTOR,
        `${parsed.data === "settle" ? "Settled" : "Marked paid"} Rs. ${item.net.toLocaleString("en-US")} payout to ${item.partnerName}.`,
        "good",
      );
      break;
    }
    case "hold": {
      await settlements.updateOne(
        { _id: settlementId },
        {
          $set: {
            status: "on_hold",
            note: "Manually held by admin — awaiting review.",
            updatedAt: now,
          },
        },
      );
      await logActivity(
        ADMIN_ACTOR,
        `Put ${item.partnerName} payout on hold pending review.`,
        "warn",
      );
      break;
    }
    case "release": {
      await settlements.updateOne(
        { _id: settlementId },
        { $set: { status: "pending", updatedAt: now }, $unset: { note: "" } },
      );
      await logActivity(
        ADMIN_ACTOR,
        `Released hold on ${item.partnerName} payout — back in the queue.`,
        "info",
      );
      break;
    }
  }

  return { ok: true, data: await getAdminSettlements() };
}

export async function settleAllSettlements(): Promise<
  AdminMutationResult<AdminSettlement[]>
> {
  await requireRole("admin");
  const db = await getDb();
  const settlements = db.collection<SettlementDoc>(COLLECTIONS.settlements);
  const awaiting = await settlements
    .find({ status: { $in: ["pending", "processing"] } })
    .toArray();
  if (awaiting.length === 0) {
    return { ok: true, data: await getAdminSettlements() };
  }
  const now = new Date();
  let total = 0;
  for (const [index, item] of awaiting.entries()) {
    total += item.net;
    const reference =
      item.reference && item.reference !== "Queued"
        ? item.reference
        : `STL-${String(now.getTime()).slice(-5)}-${index + 1}`;
    await settlements.updateOne(
      { _id: item._id },
      { $set: { status: "paid", reference, updatedAt: now } },
    );
  }
  await logActivity(
    ADMIN_ACTOR,
    `Settled ${awaiting.length} payouts worth Rs. ${total.toLocaleString("en-US")} to partners.`,
    "good",
  );
  return { ok: true, data: await getAdminSettlements() };
}

const alertActionSchema = z.enum(["investigate", "resolve", "reopen"]);
export type AlertAction = z.infer<typeof alertActionSchema>;

export async function applyAlertAction(
  alertId: string,
  action: AlertAction,
  note?: string,
): Promise<AdminMutationResult<AdminAlert[]>> {
  await requireRole("admin");
  const parsed = alertActionSchema.safeParse(action);
  if (!parsed.success || typeof alertId !== "string") {
    return { ok: false, error: "Invalid alert action." };
  }
  const db = await getDb();
  const alerts = db.collection<AlertDoc>(COLLECTIONS.alerts);
  const alert = await alerts.findOne({ _id: alertId });
  if (!alert) return { ok: false, error: "That alert no longer exists." };
  const now = new Date();

  switch (parsed.data) {
    case "investigate": {
      await alerts.updateOne(
        { _id: alertId },
        {
          $set: {
            status: "investigating",
            assignee: alert.assignee ?? ADMIN_ACTOR,
            updatedAt: now,
          },
        },
      );
      await logActivity(
        ADMIN_ACTOR,
        `Opened investigation for ${alert.title}.`,
        "info",
      );
      break;
    }
    case "resolve": {
      const resolution =
        note?.trim() || "Resolved by admin after review.";
      await alerts.updateOne(
        { _id: alertId },
        {
          $set: {
            status: "resolved" satisfies AlertStatus,
            resolution,
            assignee: alert.assignee ?? ADMIN_ACTOR,
            updatedAt: now,
          },
        },
      );
      await logActivity(
        ADMIN_ACTOR,
        `Resolved alert: ${alert.title}.`,
        "good",
      );
      break;
    }
    case "reopen": {
      await alerts.updateOne(
        { _id: alertId },
        {
          $set: { status: "open", updatedAt: now },
          $unset: { resolution: "" },
        },
      );
      await logActivity(
        ADMIN_ACTOR,
        `Reopened alert: ${alert.title}.`,
        "warn",
      );
      break;
    }
  }

  return { ok: true, data: await getAdminAlerts() };
}

const customerActionSchema = z.enum(["block", "unblock", "credit"]);
export type CustomerAction = z.infer<typeof customerActionSchema>;

export async function applyCustomerAction(
  customerId: string,
  action: CustomerAction,
): Promise<AdminMutationResult<AdminCustomer[]>> {
  await requireRole("admin");
  const parsed = customerActionSchema.safeParse(action);
  if (!parsed.success || typeof customerId !== "string") {
    return { ok: false, error: "Invalid customer action." };
  }
  const db = await getDb();
  const users = db.collection<UserDoc>(COLLECTIONS.users);
  const user = await users.findOne({ _id: customerId, role: "foodie" });
  if (!user) return { ok: false, error: "That customer no longer exists." };
  const now = new Date();

  switch (parsed.data) {
    case "block": {
      await users.updateOne(
        { _id: customerId },
        {
          $set: {
            status: "blocked",
            customerStatus: "blocked",
            notes: "Blocked by admin pending manual review.",
            updatedAt: now,
          },
        },
      );
      await db
        .collection<SessionDoc>(COLLECTIONS.sessions)
        .deleteMany({ userId: customerId });
      await logActivity(
        ADMIN_ACTOR,
        `Blocked ${user.name} — cannot reserve boxes until unblocked.`,
        "warn",
      );
      break;
    }
    case "unblock": {
      const clearBlockedNote =
        user.notes?.startsWith("Blocked by admin") === true;
      await users.updateOne(
        { _id: customerId },
        {
          $set: {
            status: "active",
            customerStatus: "active",
            updatedAt: now,
          },
          ...(clearBlockedNote ? { $unset: { notes: "" } } : {}),
        },
      );
      await logActivity(
        ADMIN_ACTOR,
        `Unblocked ${user.name} — account active again.`,
        "good",
      );
      break;
    }
    case "credit": {
      await users.updateOne(
        { _id: customerId },
        { $inc: { walletCredit: 200 }, $set: { updatedAt: now } },
      );
      await logActivity(
        ADMIN_ACTOR,
        `Added Rs. 200 goodwill credit to ${user.name}’s wallet.`,
        "good",
      );
      break;
    }
  }

  return { ok: true, data: await getAdminCustomers() };
}
