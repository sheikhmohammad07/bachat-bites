import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { COLLECTIONS, getDb } from "@/lib/db";
import type { CustomerDoc } from "@/lib/db-types";
import { DEMO_CUSTOMER } from "@/lib/demo-account";
import type { CustomerProfile } from "@/lib/orders";

const CUSTOMER_CACHE_TAG = "customers";

/**
 * Single source of customer identity for order reads and writes.
 *
 * The storefront is still in demo mode, so this returns the seeded demo
 * customer. When real auth lands, resolve the signed-in user's id here (and
 * revoke the placeholder header note in the README) — every order query and
 * mutation already scopes by this id.
 */
export async function getCurrentCustomerId(): Promise<string> {
  return DEMO_CUSTOMER.id;
}

export async function getCurrentCustomer(): Promise<CustomerProfile> {
  "use cache";
  cacheLife("hours");
  cacheTag(CUSTOMER_CACHE_TAG);

  const db = await getDb();
  const doc = await db
    .collection<CustomerDoc>(COLLECTIONS.customers)
    .findOne({ _id: DEMO_CUSTOMER.id });

  if (!doc) {
    throw new Error("Demo customer is missing. Run `npm run db:seed` first.");
  }

  return {
    id: doc._id,
    name: doc.name,
    initials: doc.initials,
    roleLabel: doc.roleLabel,
  };
}
