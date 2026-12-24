import "server-only";

import { randomUUID } from "node:crypto";
import { cache } from "react";
import { z } from "zod";
import { COLLECTIONS, getDb } from "@/lib/db";
import type {
  DealDoc,
  NotificationDoc,
  OrderDoc,
  RestaurantDoc,
  SettlementDoc,
  UserDoc,
} from "@/lib/db-types";
import { unsplashPhoto } from "@/lib/data";
import type { OrderStatus } from "@/lib/orders";
import {
  formatDayTime,
  formatRelativeTime,
  formatShortWeekday,
} from "@/lib/server/time";
import { requireRole, type SessionUser } from "@/lib/server/auth";
import type {
  ListingStatus,
  PartnerListing,
  PartnerNotification,
  PartnerOrder,
  PartnerOrderStatus,
  PartnerPayout,
  PartnerWorkspace,
  WeeklyBar,
} from "@/lib/restaurant-data";

export type PartnerDashboardData = {
  workspace: PartnerWorkspace;
  listings: PartnerListing[];
  orders: PartnerOrder[];
  payouts: PartnerPayout[];
  weeklyBars: WeeklyBar[];
  notifications: PartnerNotification[];
};

export type ListingsMutationResult =
  | { ok: true; listings: PartnerListing[] }
  | { ok: false; error: string };

export type OrdersMutationResult =
  | { ok: true; orders: PartnerOrder[] }
  | { ok: false; error: string };

export type PayoutMutationResult =
  | { ok: true; workspace: PartnerWorkspace; payouts: PartnerPayout[] }
  | { ok: false; error: string };

const DAY_MS = 86_400_000;

const listingInputSchema = z.object({
  title: z.string().trim().min(3).max(90),
  cuisine: z.enum(["Desi", "BBQ", "Fast Food", "Bakery", "Healthy"]),
  description: z.string().trim().min(10).max(400),
  price: z.number().finite().positive(),
  originalPrice: z.number().finite().positive(),
  unitsTotal: z.number().int().min(1).max(100),
  pickup: z.string().trim().min(1).max(60),
  publishNow: z.boolean(),
});

const cuisineImage: Record<string, { image: string; alt: string }> = {
  Desi: {
    image: unsplashPhoto("1631515243349-e0cb75fb8d3a", 600),
    alt: "A bowl of chicken biryani topped with a chicken leg piece",
  },
  BBQ: {
    image: unsplashPhoto("1555939594-58d7cb561ad1", 600),
    alt: "Mixed grill platter with seekh kebabs and chicken tikka",
  },
  "Fast Food": {
    image: unsplashPhoto("1606491956689-2ea866880c84", 600),
    alt: "Soft toasted bun sliders served with spicy curry and lemon",
  },
  Bakery: {
    image: unsplashPhoto("1509440159596-0249088772ff", 600),
    alt: "Freshly baked artisan sourdough loaves with wheat stalks",
  },
  Healthy: {
    image: unsplashPhoto("1546069901-ba9599a7e63c", 600),
    alt: "A colourful bowl of grilled chicken, egg, corn and fresh greens",
  },
};

function listingStatusOf(doc: DealDoc): ListingStatus {
  if (doc.listingStatus) return doc.listingStatus;
  if (doc.unitsLeft <= 0) return "sold_out";
  return doc.active ? "live" : "paused";
}

function toPartnerListing(doc: DealDoc): PartnerListing {
  return {
    id: doc._id,
    title: doc.title,
    cuisine: doc.cuisine,
    description: doc.description,
    image: doc.image,
    imageAlt: doc.imageAlt,
    price: doc.price,
    originalPrice: doc.originalPrice,
    unitsTotal: doc.unitsTotal,
    unitsLeft: doc.unitsLeft,
    pickup: doc.pickup,
    status: listingStatusOf(doc),
  };
}

function itemBelongsToRestaurant(
  item: OrderDoc["items"][number],
  restaurantId: string,
  restaurantName: string,
) {
  if (item.restaurantId) return item.restaurantId === restaurantId;
  return item.restaurant === restaurantName;
}

function partnerOrderStatusOf(order: OrderDoc): PartnerOrderStatus {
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

function coreStatusForPartnerStatus(
  status: PartnerOrderStatus,
): OrderStatus | null {
  switch (status) {
    case "new":
      return "reserved";
    case "preparing":
      return "packing";
    case "ready":
      return "ready";
    case "collected":
      return "collected";
    case "cancelled":
      return "cancelled";
  }
}

function payoutStatusOf(
  status: SettlementDoc["status"],
): PartnerPayout["status"] {
  if (status === "paid") return "paid";
  if (status === "on_hold") return "on_hold";
  return "processing";
}

function toPartnerPayout(doc: SettlementDoc, now: Date): PartnerPayout {
  return {
    id: doc._id,
    date: formatDayTime(doc.requestedAt, now),
    orders: doc.orders,
    gross: doc.gross,
    commission: doc.commission,
    net: doc.net,
    status: payoutStatusOf(doc.status),
    reference: doc.reference ?? "Queued",
    method: doc.method,
  };
}

function toWorkspace(
  user: SessionUser,
  doc: RestaurantDoc,
): PartnerWorkspace {
  return {
    name: doc.name,
    meta: doc.workspaceMeta ?? `${doc.area}, Karachi`,
    initials: doc.initials,
    status: doc.status,
    user: {
      name: user.name,
      role: user.roleLabel,
      initials: user.initials,
    },
    commissionRate: doc.commissionRate,
    availableBalance: doc.availableBalance,
    pendingClearance: doc.pendingClearance,
    lifetimeRecovered: doc.lifetimeRecovered,
    nextPayout: doc.nextPayoutLabel ?? "Daily · next working day",
    payoutAccount: doc.payoutAccount ?? {
      bank: "Bank transfer",
      title: doc.name,
      last4: "0000",
      iban: "—",
      schedule: "Daily · next working day",
    },
  };
}

async function loadPartnerRestaurant(user: SessionUser) {
  const db = await getDb();
  const restaurant = user.restaurantId
    ? await db
        .collection<RestaurantDoc>(COLLECTIONS.restaurants)
        .findOne({ _id: user.restaurantId })
    : null;
  if (!restaurant) {
    throw new Error("Partner workspace is not linked to a restaurant.");
  }
  return restaurant;
}

async function loadListings(restaurantId: string): Promise<PartnerListing[]> {
  const db = await getDb();
  const docs = await db
    .collection<DealDoc>(COLLECTIONS.deals)
    .find({ restaurantId })
    .sort({ createdAt: -1, _id: 1 })
    .toArray();
  return docs.map(toPartnerListing);
}

async function loadOrders(
  restaurantId: string,
  restaurantName: string,
): Promise<PartnerOrder[]> {
  const db = await getDb();
  const now = new Date();
  const docs = await db
    .collection<OrderDoc>(COLLECTIONS.orders)
    .find({
      $or: [
        { "items.restaurantId": restaurantId },
        { "items.restaurant": restaurantName },
      ],
    })
    .sort({ createdAt: -1 })
    .toArray();

  const customerIds = Array.from(new Set(docs.map((doc) => doc.customerId)));
  const customers = await db
    .collection<UserDoc>(COLLECTIONS.users)
    .find({ _id: { $in: customerIds } })
    .toArray();
  const customersById = new Map(customers.map((user) => [user._id, user]));

  return docs
    .map((doc): PartnerOrder | null => {
      const owned = doc.items.filter((item) =>
        itemBelongsToRestaurant(item, restaurantId, restaurantName),
      );
      if (owned.length === 0) return null;
      const customer = customersById.get(doc.customerId);
      const first = owned[0];
      const qty = owned.reduce((sum, item) => sum + item.qty, 0);
      const status = partnerOrderStatusOf(doc);
      const note = doc.partnerNote ?? doc.flagReason;
      return {
        id: doc._id,
        code: doc.code,
        customer: customer?.name ?? "Foodie",
        customerInitials: customer?.initials ?? "BB",
        customerTint: customer?.tint ?? "cream",
        customerPhone: doc.customerPhone ?? customer?.phone ?? "—",
        listingId: first.dealId,
        qty,
        amount: owned.reduce((sum, item) => sum + item.unitPrice * item.qty, 0),
        pickup: first.pickup,
        placedAt: formatDayTime(doc.createdAt, now),
        status,
        payment: doc.payment ?? "Pay at pickup",
        ...(doc.paymentDetail ? { paymentDetail: doc.paymentDetail } : {}),
        ...(note ? { note } : {}),
      };
    })
    .filter((order): order is PartnerOrder => order !== null);
}

async function loadPayouts(restaurantId: string): Promise<PartnerPayout[]> {
  const db = await getDb();
  const now = new Date();
  const docs = await db
    .collection<SettlementDoc>(COLLECTIONS.settlements)
    .find({ partnerId: restaurantId })
    .sort({ requestedAt: -1 })
    .toArray();
  return docs.map((doc) => toPartnerPayout(doc, now));
}

async function loadWeeklyBars(
  restaurantId: string,
  restaurantName: string,
): Promise<WeeklyBar[]> {
  const db = await getDb();
  const now = new Date();
  const start = new Date(now.getTime() - 6 * DAY_MS);
  start.setUTCHours(0, 0, 0, 0);

  const orders = await db
    .collection<OrderDoc>(COLLECTIONS.orders)
    .find({
      createdAt: { $gte: start },
      status: { $ne: "cancelled" },
      $or: [
        { "items.restaurantId": restaurantId },
        { "items.restaurant": restaurantName },
      ],
    })
    .toArray();

  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(start.getTime() + index * DAY_MS);
    return {
      date,
      day: formatShortWeekday(date).slice(0, 2),
      amount: 0,
    };
  });

  for (const order of orders) {
    const orderDay = Date.UTC(
      order.createdAt.getUTCFullYear(),
      order.createdAt.getUTCMonth(),
      order.createdAt.getUTCDate(),
    );
    const index = Math.round(
      (orderDay - start.getTime()) / DAY_MS,
    );
    if (index < 0 || index >= days.length) continue;
    const amount = order.items
      .filter((item) =>
        itemBelongsToRestaurant(item, restaurantId, restaurantName),
      )
      .reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
    days[index].amount += amount;
  }

  const max = Math.max(1, ...days.map((item) => item.amount));
  return days.map((item) => ({
    day: item.day,
    value: Math.max(8, Math.round((item.amount / max) * 100)),
    amount: item.amount,
  }));
}

async function loadNotifications(
  restaurantId: string,
): Promise<PartnerNotification[]> {
  const db = await getDb();
  const now = new Date();
  const docs = await db
    .collection<NotificationDoc>(COLLECTIONS.notifications)
    .find({
      audience: "restaurant",
      $or: [
        { audienceId: restaurantId },
        { audienceId: { $exists: false } },
      ],
    })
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

async function loadPartnerData(user: SessionUser): Promise<PartnerDashboardData> {
  const restaurant = await loadPartnerRestaurant(user);
  const [listings, orders, payouts, weeklyBars, notifications] =
    await Promise.all([
      loadListings(restaurant._id),
      loadOrders(restaurant._id, restaurant.name),
      loadPayouts(restaurant._id),
      loadWeeklyBars(restaurant._id, restaurant.name),
      loadNotifications(restaurant._id),
    ]);

  return {
    workspace: toWorkspace(user, restaurant),
    listings,
    orders,
    payouts,
    weeklyBars,
    notifications,
  };
}

/** Request-scoped read shared by the partner layout and pages. */
export const getPartnerDashboardData = cache(async () => {
  const user = await requireRole("restaurant");
  return loadPartnerData(user);
});

export async function savePartnerListing(input: unknown): Promise<ListingsMutationResult> {
  const parsed = listingInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Please check the listing fields and try again." };
  }
  const data = parsed.data;
  if (data.originalPrice <= data.price) {
    return {
      ok: false,
      error: "The original menu price should be higher than your selling price.",
    };
  }
  const discount = Math.round((1 - data.price / data.originalPrice) * 100);
  if (discount > 75) {
    return {
      ok: false,
      error: "Keep the discount at 75% or below — that’s the platform cap.",
    };
  }

  const user = await requireRole("restaurant");
  const restaurant = await loadPartnerRestaurant(user);
  const isApproved = restaurant.status === "live";
  const db = await getDb();
  const deals = db.collection<DealDoc>(COLLECTIONS.deals);
  const now = new Date();
  const photo = cuisineImage[data.cuisine] ?? cuisineImage.Desi;

  const listingId = (input as { id?: unknown } | null)?.id;
  if (typeof listingId === "string" && listingId.length > 0) {
    const existing = await deals.findOne({
      _id: listingId,
      restaurantId: restaurant._id,
    });
    if (!existing) {
      return { ok: false, error: "That listing no longer exists." };
    }

    const sold = existing.unitsTotal - existing.unitsLeft;
    const newLeft = Math.max(0, data.unitsTotal - sold);
    let nextStatus = listingStatusOf(existing);
    if (!isApproved) {
      nextStatus = "scheduled";
    } else {
      if (nextStatus === "live" && newLeft === 0) nextStatus = "sold_out";
      if (nextStatus === "sold_out" && newLeft > 0) nextStatus = "live";
    }

    await deals.updateOne(
      { _id: existing._id, restaurantId: restaurant._id },
      {
        $set: {
          title: data.title,
          cuisine: data.cuisine,
          description: data.description,
          price: data.price,
          originalPrice: data.originalPrice,
          unitsTotal: data.unitsTotal,
          unitsLeft: newLeft,
          pickup: data.pickup,
          image: photo.image,
          imageAlt: `${data.title} — surplus box from ${restaurant.name}`,
          listingStatus: nextStatus,
          active: nextStatus === "live" || nextStatus === "sold_out",
          updatedAt: now,
        },
      },
    );
  } else {
    const status: ListingStatus =
      data.publishNow && isApproved ? "live" : "scheduled";
    const deal: DealDoc = {
      _id: `listing-${randomUUID()}`,
      title: data.title,
      restaurant: restaurant.name,
      restaurantId: restaurant._id,
      cuisine: data.cuisine,
      area: restaurant.area,
      image: photo.image,
      imageAlt: `${data.title} — surplus box from ${restaurant.name}`,
      rating: restaurant.rating ?? 4.6,
      reviews: 0,
      distanceKm: 1.2,
      price: data.price,
      originalPrice: data.originalPrice,
      unitsLeft: data.unitsTotal,
      unitsTotal: data.unitsTotal,
      pickup: data.pickup,
      description: data.description,
      active: status === "live",
      listingStatus: status,
      sortOrder: Date.now(),
      createdAt: now,
      updatedAt: now,
    };
    await deals.insertOne(deal);
  }

  return { ok: true, listings: await loadListings(restaurant._id) };
}

export async function applyPartnerListingQuickAction(
  listingId: string,
): Promise<ListingsMutationResult> {
  if (typeof listingId !== "string" || listingId.length === 0) {
    return { ok: false, error: "Invalid listing reference." };
  }
  const user = await requireRole("restaurant");
  const restaurant = await loadPartnerRestaurant(user);
  if (restaurant.status !== "live") {
    return {
      ok: false,
      error:
        "Your kitchen is awaiting verification — listings go live once an admin approves your application.",
    };
  }
  const db = await getDb();
  const deals = db.collection<DealDoc>(COLLECTIONS.deals);
  const existing = await deals.findOne({
    _id: listingId,
    restaurantId: restaurant._id,
  });
  if (!existing) {
    return { ok: false, error: "That listing no longer exists." };
  }
  const status = listingStatusOf(existing);

  let nextStatus: ListingStatus;
  let unitsLeft = existing.unitsLeft;
  let unitsTotal = existing.unitsTotal;
  if (status === "live") {
    nextStatus = "paused";
  } else if (status === "paused") {
    if (unitsLeft > 0) {
      nextStatus = "live";
    } else {
      nextStatus = "live";
      unitsLeft += 5;
      unitsTotal += 5;
    }
  } else if (status === "scheduled") {
    nextStatus = "live";
  } else {
    nextStatus = "live";
    unitsLeft += 5;
    unitsTotal += 5;
  }

  await deals.updateOne(
    { _id: existing._id, restaurantId: restaurant._id },
    {
      $set: {
        unitsLeft,
        unitsTotal,
        listingStatus: nextStatus,
        active: nextStatus === "live",
        updatedAt: new Date(),
      },
    },
  );

  return { ok: true, listings: await loadListings(restaurant._id) };
}

export async function deletePartnerListing(
  listingId: string,
): Promise<ListingsMutationResult> {
  if (typeof listingId !== "string" || listingId.length === 0) {
    return { ok: false, error: "Invalid listing reference." };
  }
  const user = await requireRole("restaurant");
  const restaurant = await loadPartnerRestaurant(user);
  const db = await getDb();
  const result = await db
    .collection<DealDoc>(COLLECTIONS.deals)
    .deleteOne({ _id: listingId, restaurantId: restaurant._id });
  if (result.deletedCount === 0) {
    return { ok: false, error: "That listing no longer exists." };
  }
  return { ok: true, listings: await loadListings(restaurant._id) };
}

export async function updatePartnerOrderStatus(
  orderId: string,
  nextStatus: PartnerOrderStatus,
): Promise<OrdersMutationResult> {
  const targetCore = coreStatusForPartnerStatus(nextStatus);
  if (
    typeof orderId !== "string" ||
    orderId.length === 0 ||
    !targetCore ||
    nextStatus === "new"
  ) {
    return { ok: false, error: "Invalid order update." };
  }

  const user = await requireRole("restaurant");
  const restaurant = await loadPartnerRestaurant(user);
  const db = await getDb();
  const orders = db.collection<OrderDoc>(COLLECTIONS.orders);
  const order = await orders.findOne({ _id: orderId });
  if (!order) return { ok: false, error: "That order no longer exists." };

  const owned = order.items.filter((item) =>
    itemBelongsToRestaurant(item, restaurant._id, restaurant.name),
  );
  if (owned.length === 0) {
    return { ok: false, error: "That order isn’t part of your kitchen." };
  }
  if (order.status === "collected" || order.status === "cancelled") {
    return { ok: false, error: "That order is already closed." };
  }

  if (nextStatus === "cancelled") {
    const deals = db.collection<DealDoc>(COLLECTIONS.deals);
    for (const item of owned) {
      await deals.updateOne(
        { _id: item.dealId },
        {
          $inc: { unitsLeft: item.qty },
          $set: {
            active: true,
            listingStatus: "live",
            updatedAt: new Date(),
          },
        },
      );
    }
  } else {
    const valid =
      (order.status === "reserved" && nextStatus === "preparing") ||
      (order.status === "packing" && nextStatus === "ready") ||
      (order.status === "ready" && nextStatus === "collected");
    if (!valid) {
      return {
        ok: false,
        error: "Refresh the page — this order has already moved on.",
      };
    }
  }

  const now = new Date();
  await orders.updateOne(
    { _id: order._id },
    {
      $set: {
        status: targetCore,
        updatedAt: now,
        ...(targetCore === "collected" ? { collectedAt: now } : {}),
      },
    },
  );

  return {
    ok: true,
    orders: await loadOrders(restaurant._id, restaurant.name),
  };
}

export async function requestPartnerPayout(): Promise<PayoutMutationResult> {
  const user = await requireRole("restaurant");
  const restaurant = await loadPartnerRestaurant(user);
  if (restaurant.availableBalance <= 0) {
    return { ok: false, error: "There’s no available balance to withdraw yet." };
  }

  const db = await getDb();
  const now = new Date();
  const net = restaurant.availableBalance;
  const rate = restaurant.commissionRate || 0.15;
  const gross = Math.round(net / (1 - rate));
  const commission = gross - net;
  const ordersCount = await db
    .collection<OrderDoc>(COLLECTIONS.orders)
    .countDocuments({
      status: "collected",
      $or: [
        { "items.restaurantId": restaurant._id },
        { "items.restaurant": restaurant.name },
      ],
    });

  const settlement: SettlementDoc = {
    _id: `payout-${randomUUID()}`,
    partnerId: restaurant._id,
    partnerName: restaurant.name,
    partnerInitials: restaurant.initials,
    area: restaurant.area,
    periodLabel: "Today",
    orders: ordersCount,
    gross,
    commission,
    net,
    status: "processing",
    requestedAt: now,
    method: restaurant.payoutAccount
      ? `${restaurant.payoutAccount.bank} •••• ${restaurant.payoutAccount.last4}`
      : "Bank transfer",
    note: "Withdrawal requested from the partner dashboard.",
    createdAt: now,
    updatedAt: now,
  };

  await db
    .collection<SettlementDoc>(COLLECTIONS.settlements)
    .insertOne(settlement);

  await db.collection<RestaurantDoc>(COLLECTIONS.restaurants).updateOne(
    { _id: restaurant._id },
    { $set: { availableBalance: 0, updatedAt: now } },
  );

  const updatedRestaurant = {
    ...restaurant,
    availableBalance: 0,
    updatedAt: now,
  };

  return {
    ok: true,
    workspace: toWorkspace(user, updatedRestaurant),
    payouts: await loadPayouts(restaurant._id),
  };
}
