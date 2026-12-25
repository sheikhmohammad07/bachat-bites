import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { COLLECTIONS, getDb } from "@/lib/db";
import type { DealDoc } from "@/lib/db-types";
import { seedDeals, type Deal } from "@/lib/data";

export const DEALS_CACHE_TAG = "deals";

function toDeal(doc: DealDoc): Deal {
  return {
    id: doc._id,
    title: doc.title,
    restaurant: doc.restaurant,
    cuisine: doc.cuisine,
    area: doc.area,
    image: doc.image,
    imageAlt: doc.imageAlt,
    rating: doc.rating,
    reviews: doc.reviews,
    distanceKm: doc.distanceKm,
    price: doc.price,
    originalPrice: doc.originalPrice,
    unitsLeft: doc.unitsLeft,
    unitsTotal: doc.unitsTotal,
    pickup: doc.pickup,
    description: doc.description,
    ...(doc.badge ? { badge: doc.badge } : {}),
  };
}

function warnDealsFallback(error: unknown) {
  const message = error instanceof Error ? error.message : String(error);
  console.warn(`[deals] Using seed deals fallback: ${message}`);
}

/**
 * Live boxes that can still be reserved. Cached and tagged so Server Actions
 * can refresh stock immediately with `updateTag("deals")`.
 */
export async function getDeals(): Promise<Deal[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(DEALS_CACHE_TAG);

  try {
    const db = await getDb();
    const docs = await db
      .collection<DealDoc>(COLLECTIONS.deals)
      .find({ active: true, unitsLeft: { $gt: 0 } })
      .sort({ sortOrder: 1, _id: 1 })
      .toArray();

    return docs.map(toDeal);
  } catch (error) {
    // Keep public storefront renderable when DB/env is missing in preview builds.
    warnDealsFallback(error);
    return seedDeals.filter((deal) => deal.unitsLeft > 0);
  }
}

export async function getActiveDealIds(): Promise<string[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(DEALS_CACHE_TAG);

  try {
    const db = await getDb();
    const docs = await db
      .collection<Pick<DealDoc, "_id">>(COLLECTIONS.deals)
      .find({ active: true }, { projection: { _id: 1 } })
      .sort({ sortOrder: 1, _id: 1 })
      .toArray();

    return docs.map((doc) => doc._id);
  } catch (error) {
    warnDealsFallback(error);
    return seedDeals.map((deal) => deal.id);
  }
}

/**
 * Detail lookup. Keeps sold-out deals readable (with zero stock) so shared
 * links keep working and the UI can show the sold-out state honestly.
 */
export async function getDealById(id: string): Promise<Deal | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag(DEALS_CACHE_TAG);

  if (id.length === 0 || id.length > 120) return null;

  try {
    const db = await getDb();
    const doc = await db
      .collection<DealDoc>(COLLECTIONS.deals)
      .findOne({ _id: id, active: true });

    return doc ? toDeal(doc) : null;
  } catch (error) {
    warnDealsFallback(error);
    return seedDeals.find((deal) => deal.id === id) ?? null;
  }
}

/** Same-cuisine first, then closest to the buyer. */
export async function getRelatedDeals(deal: Deal, limit = 3): Promise<Deal[]> {
  const all = await getDeals();
  return all
    .filter((item) => item.id !== deal.id)
    .sort((a, b) => {
      const sameA = a.cuisine === deal.cuisine ? 1 : 0;
      const sameB = b.cuisine === deal.cuisine ? 1 : 0;
      return sameB - sameA || a.distanceKm - b.distanceKm;
    })
    .slice(0, limit);
}
