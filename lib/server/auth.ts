import "server-only";

import { createHash, randomBytes, randomUUID } from "node:crypto";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { COLLECTIONS, getDb } from "@/lib/db";
import type { RestaurantDoc, SessionDoc, UserDoc, UserRole } from "@/lib/db-types";
import { formatMonthYear } from "@/lib/server/time";
import { hashPassword, verifyPassword } from "@/lib/password";

const SESSION_COOKIE = "bb_session";
const REMEMBER_DAYS = 30;
const SHORT_DAYS = 1;

export type SessionUser = {
  id: string;
  role: UserRole;
  name: string;
  email: string;
  phone: string;
  area: string;
  initials: string;
  roleLabel: string;
  restaurantId?: string;
};

export type AuthActionResult =
  | { ok: true; redirectTo: string }
  | { ok: false; error: string };

function normalizeEmail(value: string) {
  return value.trim().toLowerCase();
}

/** Accepts 03001234567, 3001234567, +923001234567 or spaced variants. */
export function normalizePhone(value: string) {
  let digits = value.replace(/\D/g, "");
  if (digits.startsWith("92") && digits.length === 12) {
    digits = `0${digits.slice(2)}`;
  } else if (digits.startsWith("3") && digits.length === 10) {
    digits = `0${digits}`;
  }
  return digits;
}

function isValidPakistaniMobile(value: string) {
  return /^03\d{9}$/.test(value);
}

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export { hashPassword, verifyPassword };

function initialsOf(value: string) {
  const words = value
    .replace(/[^a-zA-Z0-9\u00c0-\u024f ]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return "BB";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

export function homeForRole(role: UserRole) {
  if (role === "admin") return "/admin";
  if (role === "restaurant") return "/restaurant";
  return "/deals";
}

function toSessionUser(doc: UserDoc): SessionUser {
  return {
    id: doc._id,
    role: doc.role,
    name: doc.name,
    email: doc.email,
    phone: doc.phone,
    area: doc.area,
    initials: doc.initials,
    roleLabel: doc.roleLabel,
    ...(doc.restaurantId ? { restaurantId: doc.restaurantId } : {}),
  };
}

/** Resolved once per request so layouts, pages and Server Actions share it. */
export const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const db = await getDb();
  const now = new Date();
  const session = await db
    .collection<SessionDoc>(COLLECTIONS.sessions)
    .findOne({ tokenHash: hashToken(token), expiresAt: { $gt: now } });
  if (!session) return null;

  const user = await db
    .collection<UserDoc>(COLLECTIONS.users)
    .findOne({ _id: session.userId });
  if (!user || user.status !== "active") return null;

  return toSessionUser(user);
});

export async function getOptionalUser() {
  return getCurrentUser();
}

export async function requireRole(role: UserRole): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?role=${role}`);
  if (user.role !== role) redirect(homeForRole(user.role));
  return user;
}

async function createSession(userId: string, remember: boolean) {
  const db = await getDb();
  const token = randomBytes(32).toString("hex");
  const now = new Date();
  const maxAgeSeconds = (remember ? REMEMBER_DAYS : SHORT_DAYS) * 86_400;
  const expiresAt = new Date(now.getTime() + maxAgeSeconds * 1000);

  await db.collection<SessionDoc>(COLLECTIONS.sessions).insertOne({
    _id: randomUUID(),
    userId,
    tokenHash: hashToken(token),
    expiresAt,
    createdAt: now,
  });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: maxAgeSeconds,
    expires: expiresAt,
  });
}

export async function signOutCurrentUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (token) {
    const db = await getDb();
    await db
      .collection<SessionDoc>(COLLECTIONS.sessions)
      .deleteOne({ tokenHash: hashToken(token) });
  }
  cookieStore.delete(SESSION_COOKIE);
}

const signInSchema = z.object({
  role: z.enum(["foodie", "restaurant", "admin"]),
  identifier: z.string().trim().min(3).max(160),
  password: z.string().min(1).max(200),
  remember: z.boolean().optional(),
});

export async function signInWithPassword(
  input: unknown,
): Promise<AuthActionResult> {
  const parsed = signInSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Enter your email or mobile number and password.",
    };
  }

  const { role, password } = parsed.data;
  const rawIdentifier = parsed.data.identifier.trim();
  const email = normalizeEmail(rawIdentifier);
  const phone = normalizePhone(rawIdentifier);
  const db = await getDb();
  const users = db.collection<UserDoc>(COLLECTIONS.users);

  const lookup = rawIdentifier.includes("@")
    ? { email }
    : /^[+\d\s-]+$/.test(rawIdentifier)
      ? { phone }
      : { email };

  const user = await users.findOne(lookup);
  const genericError = "That email/mobile or password doesn’t match an account.";
  if (!user) return { ok: false, error: genericError };

  if (!verifyPassword(password, user.passwordSalt, user.passwordHash)) {
    return { ok: false, error: genericError };
  }

  if (user.status === "blocked") {
    return {
      ok: false,
      error:
        "This account is blocked. Contact salaam@bachatbites.pk so our team can review it.",
    };
  }

  if (user.role !== role) {
    const label =
      user.role === "foodie"
        ? "a foodie"
        : user.role === "restaurant"
          ? "a restaurant partner"
          : "an admin";
    return {
      ok: false,
      error: `This account is registered as ${label}. Choose the matching workspace above.`,
    };
  }

  await users.updateOne(
    { _id: user._id },
    { $set: { lastLoginAt: new Date(), updatedAt: new Date() } },
  );
  await createSession(user._id, parsed.data.remember ?? false);

  return { ok: true, redirectTo: homeForRole(user.role) };
}

const signUpSchema = z.object({
  role: z.enum(["foodie", "restaurant"]),
  name: z.string().trim().min(2).max(80),
  kitchen: z.string().trim().max(90).optional(),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(160)
    .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Enter a valid email address."),
  phone: z.string().trim().min(10).max(20),
  password: z.string().min(8).max(200),
  agree: z.literal(true),
});

type DuplicateKeyError = { code?: number };

function isDuplicateKeyError(error: unknown): error is DuplicateKeyError {
  return (
    typeof error === "object" &&
    error !== null &&
    (error as DuplicateKeyError).code === 11000
  );
}

export async function registerAccount(
  input: unknown,
): Promise<AuthActionResult> {
  const parsed = signUpSchema.safeParse(input);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message;
    return {
      ok: false,
      error: firstIssue ?? "Please check the details in the form and try again.",
    };
  }

  const data = parsed.data;
  const phone = normalizePhone(data.phone);
  if (!isValidPakistaniMobile(phone)) {
    return {
      ok: false,
      error:
        "Enter a valid Pakistani mobile number after +92 (e.g. 300 1234567).",
    };
  }
  if (data.role === "restaurant" && (data.kitchen?.trim().length ?? 0) < 2) {
    return {
      ok: false,
      error:
        "Add your kitchen or restaurant name to continue as a partner.",
    };
  }

  const db = await getDb();
  const users = db.collection<UserDoc>(COLLECTIONS.users);
  const existing = await users.findOne({
    $or: [{ email: data.email }, { phone }],
  });
  if (existing) {
    return {
      ok: false,
      error:
        existing.email === data.email
          ? "An account with this email already exists. Try signing in instead."
          : "An account with this mobile number already exists. Try signing in instead.",
    };
  }

  const now = new Date();
  const userId = `usr-${randomUUID()}`;
  const { salt, hash } = hashPassword(data.password);
  const isPartner = data.role === "restaurant";
  const restaurantId = isPartner ? `rest-${randomUUID()}` : undefined;

  if (isPartner && restaurantId) {
    const kitchenName = data.kitchen!.trim();
    const restaurant: RestaurantDoc = {
      _id: restaurantId,
      name: kitchenName,
      ownerName: data.name,
      ownerUserId: userId,
      area: "Karachi",
      cuisine: "Desi",
      initials: initialsOf(kitchenName),
      tint: "saffron",
      status: "pending",
      rating: null,
      phone,
      email: data.email,
      workspaceMeta: "Pending verification · Karachi",
      joinedLabel: "Pending",
      submittedLabel: "Just now",
      expectedBoxes: 10,
      docs: [
        { label: "CNIC of owner", uploaded: false },
        { label: "NTN / business registration", uploaded: false },
        { label: "Halal certification", uploaded: false },
        { label: "Kitchen & storage photos", uploaded: false },
        { label: "Food handler certificate", uploaded: false },
      ],
      note:
        "New partner application submitted through signup — awaiting document upload and review.",
      commissionRate: 0.15,
      availableBalance: 0,
      pendingClearance: 0,
      lifetimeRecovered: 0,
      createdAt: now,
      updatedAt: now,
    };
    await db
      .collection<RestaurantDoc>(COLLECTIONS.restaurants)
      .insertOne(restaurant);
  }

  const user: UserDoc = {
    _id: userId,
    role: data.role,
    name: data.name,
    email: data.email,
    phone,
    area: "Karachi",
    initials: initialsOf(data.name),
    tint: isPartner ? "leaf" : "saffron",
    status: "active",
    ...(isPartner
      ? { roleLabel: "Owner · Pending verification", restaurantId }
      : {
          customerStatus: "new" as const,
          roleLabel: "Foodie · Karachi",
          favouriteKitchen: "",
          historicalOrders: 0,
          historicalMeals: 0,
          historicalSaved: 0,
          walletCredit: 0,
        }),
    passwordHash: hash,
    passwordSalt: salt,
    joinedLabel: formatMonthYear(now),
    createdAt: now,
    updatedAt: now,
  };

  try {
    await users.insertOne(user);
  } catch (error) {
    if (restaurantId) {
      await db
        .collection<RestaurantDoc>(COLLECTIONS.restaurants)
        .deleteOne({ _id: restaurantId });
    }
    if (isDuplicateKeyError(error)) {
      return {
        ok: false,
        error: "An account with this email or mobile number already exists.",
      };
    }
    throw error;
  }

  await createSession(user._id, true);
  return {
    ok: true,
    redirectTo: isPartner ? "/restaurant" : "/deals",
  };
}
