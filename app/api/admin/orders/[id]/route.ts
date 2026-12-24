import { revalidateTag } from "next/cache";
import { COLLECTIONS, getDb } from "@/lib/db";
import type { OrderDoc } from "@/lib/db-types";
import {
  errorResponse,
  isRecord,
  jsonResponse,
  readJsonBody,
} from "@/lib/server/api";
import { requireApiRole } from "@/lib/server/api-auth";
import { applyAdminOrderAction } from "@/lib/server/admin";
import { DEALS_CACHE_TAG } from "@/lib/server/deals";
import { ordersCacheTag } from "@/lib/server/orders";

type AdminOrderRouteContext = {
  params: Promise<{ id: string }>;
};

/**
 * PATCH /api/admin/orders/:id - cancel/refund or resolve a flag on an order.
 * Body: `{ action: "cancel" | "resolve_flag" }`.
 */
export async function PATCH(request: Request, { params }: AdminOrderRouteContext) {
  try {
    const auth = await requireApiRole("admin");
    if (!auth.ok) return auth.response;
    const { id } = await params;
    const parsed = await readJsonBody(request);
    if (!parsed.ok) return parsed.response;
    if (!isRecord(parsed.data) || typeof parsed.data.action !== "string") {
      return errorResponse(
        400,
        "INVALID_INPUT",
        "Include an action (cancel or resolve_flag).",
      );
    }

    const db = await getDb();
    const existing = await db
      .collection<OrderDoc>(COLLECTIONS.orders)
      .findOne({ _id: id }, { projection: { customerId: 1 } });

    const result = await applyAdminOrderAction(
      id,
      parsed.data.action as Parameters<typeof applyAdminOrderAction>[1],
    );
    if (!result.ok) {
      return errorResponse(400, "INVALID_INPUT", result.error);
    }

    if (parsed.data.action === "cancel") {
      revalidateTag(DEALS_CACHE_TAG, { expire: 0 });
    }
    if (existing?.customerId) {
      revalidateTag(ordersCacheTag(existing.customerId), { expire: 0 });
    }
    return jsonResponse({ ok: true, orders: result.data });
  } catch (error) {
    console.error("[api:admin/orders/:id] PATCH failed", error);
    return errorResponse(
      500,
      "SERVER_ERROR",
      "We couldn't update that order just now. Please try again.",
    );
  }
}
