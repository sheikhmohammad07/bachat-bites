import "server-only";

import { COLLECTIONS, getDb } from "@/lib/db";
import type { UserDoc } from "@/lib/db-types";
import { requireRole } from "@/lib/server/auth";
import type { CustomerProfile } from "@/lib/orders";

/**
 * Single source of customer identity for order reads and writes. Orders are
 * always scoped to the signed-in foodie resolved from the session cookie.
 */
export async function getCurrentCustomerId(): Promise<string> {
  const user = await requireRole("foodie");
  return user.id;
}

export async function getCurrentCustomer(): Promise<CustomerProfile> {
  const user = await requireRole("foodie");
  const db = await getDb();
  const doc = await db
    .collection<UserDoc>(COLLECTIONS.users)
    .findOne({ _id: user.id });

  if (!doc) {
    throw new Error("Signed-in customer profile is missing.");
  }

  return {
    id: doc._id,
    name: doc.name,
    initials: doc.initials,
    roleLabel: doc.roleLabel,
    phone: doc.phone,
    email: doc.email,
    area: doc.area,
  };
}
