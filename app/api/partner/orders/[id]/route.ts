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
import { DEALS_CACHE_TAG } from "@/lib/server/deals";
import { ordersCacheTag } from "@/lib/server/orders";
import { updatePartnerOrderStatus } from "@/lib/server/restaurant";
import type { PartnerOrderStatus } from "@/lib/restaurant-data";

type PartnerOrderRouteContext = {
  params: Promise<{ id: string }>;
};

const partnerStatuses: PartnerOrderStatus[] = [
  "preparing",
  "ready",
  "collected",
  "cancelled",
];

/**
 * PATCH /api/partner/orders/:id - move an order along the pickup pipeline.
 * Body: `{ status: "preparing" | "ready" | "collected" | "cancelled" }`.
 */
export async function PATCH(request: Request, { params }: PartnerOrderRouteContext) {
  try {
    const auth = await requireApiRole("restaurant");
    if (!auth.ok) return auth.response;
    const { id } = await params;
    const parsed = await readJsonBody(request);
    if (!parsed.ok) return parsed.response;
    if (!isRecord(parsed.data)) {
      return errorResponse(
        400,
        "INVALID_INPUT",
        "Request body must be a JSON object with a status.",
      );
    }

    const status = parsed.data.status;
    if (
      typeof status !== "string" ||
      !partnerStatuses.includes(status as PartnerOrderStatus)
    ) {
      return errorResponse(
        400,
        "INVALID_INPUT",
        "status must be one of preparing, ready, collected or cancelled.",
      );
    }

    const db = await getDb();
    const existing = await db
      .collection<OrderDoc>(COLLECTIONS.orders)
      .findOne({ _id: id }, { projection: { customerId: 1 } });

    const result = await updatePartnerOrderStatus(id, status as PartnerOrderStatus);
    if (!result.ok) {
      return errorResponse(400, "INVALID_INPUT", result.error);
    }

    revalidateTag(DEALS_CACHE_TAG, { expire: 0 });
    if (existing?.customerId) {
      revalidateTag(ordersCacheTag(existing.customerId), { expire: 0 });
    }
    return jsonResponse({ ok: true, orders: result.orders });
  } catch (error) {
    console.error("[api:partner/orders/:id] PATCH failed", error);
    return errorResponse(
      500,
      "SERVER_ERROR",
      "We couldn't update that order just now. Please try again.",
    );
  }
}
