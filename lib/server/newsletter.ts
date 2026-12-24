import "server-only";

import { z } from "zod";
import { COLLECTIONS, getDb } from "@/lib/db";
import type { NewsletterSubscriberDoc } from "@/lib/db-types";

const emailSchema = z.string().trim().max(254).pipe(z.email());

export type NewsletterSubscribeResult =
  | { ok: true; alreadySubscribed: boolean }
  | { ok: false; error: string };

function isDuplicateKeyError(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    (error as { code?: number }).code === 11000
  );
}

export async function subscribeToNewsletter(
  input: string,
): Promise<NewsletterSubscribeResult> {
  const parsed = emailSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Please enter a valid email address." };
  }

  const email = parsed.data.toLowerCase();
  const db = await getDb();

  try {
    const result = await db
      .collection<NewsletterSubscriberDoc>(COLLECTIONS.newsletterSubscribers)
      .updateOne(
        { email },
        {
          $setOnInsert: {
            email,
            source: "footer",
            subscribedAt: new Date(),
          },
        },
        { upsert: true },
      );

    return { ok: true, alreadySubscribed: result.upsertedCount === 0 };
  } catch (error) {
    // Two simultaneous signups for the same address: the unique index picks
    // one winner, and the other should still see a friendly success state.
    if (isDuplicateKeyError(error)) {
      return { ok: true, alreadySubscribed: true };
    }
    throw error;
  }
}
