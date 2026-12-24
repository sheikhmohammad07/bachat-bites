import { revalidateTag } from "next/cache";
import { connection } from "next/server";
import {
  errorResponse,
  isRecord,
  jsonResponse,
  readJsonBody,
} from "@/lib/server/api";
import {
  getCurrentCustomer,
  getCurrentCustomerId,
} from "@/lib/server/customers";
import { DEALS_CACHE_TAG } from "@/lib/server/deals";
import {
  createReservation,
  getCustomerOrders,
  ordersCacheTag,
} from "@/lib/server/orders";
import type { ReservationErrorCode } from "@/lib/orders";

const RESERVATION_ERROR_STATUS: Record<ReservationErrorCode, number> = {
  INVALID_INPUT: 400,
  OUT_OF_STOCK: 409,
  UNAVAILABLE: 409,
  SERVER_ERROR: 500,
};

/** GET /api/orders — the signed-in (currently demo) customer's orders + impact. */
export async function GET() {
  await connection();

  try {
    const customerId = await getCurrentCustomerId();
    const [profile, history] = await Promise.all([
      getCurrentCustomer(),
      getCustomerOrders(customerId),
    ]);

    return jsonResponse({
      ok: true,
      profile,
      active: history.active,
      past: history.past,
      impact: history.impact,
    });
  } catch (error) {
    console.error("[api:orders] GET failed", error);
    return errorResponse(
      500,
      "SERVER_ERROR",
      "Could not load your orders. Please try again.",
    );
  }
}

/**
 * POST /api/orders — reserve one or more boxes.
 * Body: `{ items: [{ dealId, qty }], idempotencyKey?: string,
 *   payment?: "pay_at_pickup" | "card" | "wallet",
 *   paymentDetail?: string, customerPhone?: string, note?: string }`.
 */
export async function POST(request: Request) {
  try {
    const parsed = await readJsonBody(request);
    if (!parsed.ok) return parsed.response;
    if (!isRecord(parsed.data)) {
      return errorResponse(
        400,
        "INVALID_INPUT",
        "Request body must be a JSON object with an items array.",
      );
    }

    const customerId = await getCurrentCustomerId();
    const result = await createReservation(customerId, parsed.data);

    if (!result.ok) {
      return errorResponse(
        RESERVATION_ERROR_STATUS[result.code],
        result.code,
        result.error,
      );
    }

    revalidateTag(DEALS_CACHE_TAG, { expire: 0 });
    revalidateTag(ordersCacheTag(customerId), { expire: 0 });

    return jsonResponse(
      {
        ok: true,
        receipt: result.receipt,
        replayed: result.replayed,
      },
      result.replayed ? 200 : 201,
    );
  } catch (error) {
    console.error("[api:orders] POST failed", error);
    return errorResponse(
      500,
      "SERVER_ERROR",
      "We couldn’t lock in your reservation just now. Please try again.",
    );
  }
}
