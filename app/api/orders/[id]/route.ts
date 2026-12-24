import { revalidateTag } from "next/cache";
import {
  errorResponse,
  isRecord,
  jsonResponse,
  readJsonBody,
} from "@/lib/server/api";
import { getCurrentCustomerId } from "@/lib/server/customers";
import { DEALS_CACHE_TAG } from "@/lib/server/deals";
import {
  cancelOrder,
  collectOrder,
  getOrderById,
  ordersCacheTag,
  rateOrder,
} from "@/lib/server/orders";
import type { OrderActionResult } from "@/lib/orders";

type OrderRouteContext = {
  params: Promise<{ id: string }>;
};

function actionErrorStatus(result: Extract<OrderActionResult, { ok: false }>) {
  if (result.code === "INVALID_INPUT") return 400;
  if (result.code === "NOT_FOUND") return 404;
  return 500;
}

/** GET /api/orders/:id — one order belonging to the signed-in customer. */
export async function GET(_request: Request, { params }: OrderRouteContext) {
  try {
    const { id } = await params;
    const customerId = await getCurrentCustomerId();
    const order = await getOrderById(customerId, id);

    if (!order) {
      return errorResponse(
        404,
        "NOT_FOUND",
        "That rescue order could not be found.",
      );
    }

    return jsonResponse({ ok: true, order });
  } catch (error) {
    console.error("[api:orders/:id] GET failed", error);
    return errorResponse(
      500,
      "SERVER_ERROR",
      "Could not load that order. Please try again.",
    );
  }
}

/**
 * PATCH /api/orders/:id — update one order.
 * Body:
 *   `{ action: "collect" }`
 *   `{ action: "cancel" }`
 *   `{ action: "rate", rating: 1..5, review?: string }`
 */
export async function PATCH(request: Request, { params }: OrderRouteContext) {
  try {
    const { id } = await params;
    const parsed = await readJsonBody(request);
    if (!parsed.ok) return parsed.response;
    if (!isRecord(parsed.data)) {
      return errorResponse(
        400,
        "INVALID_INPUT",
        "Request body must be a JSON object with an action.",
      );
    }

    const { action, rating, review, reviewNote } = parsed.data;
    const customerId = await getCurrentCustomerId();

    let result: OrderActionResult;
    let stockChanged = false;

    if (action === "collect") {
      result = await collectOrder(customerId, id);
    } else if (action === "cancel") {
      result = await cancelOrder(customerId, id);
      stockChanged = result.ok;
    } else if (action === "rate") {
      if (typeof rating !== "number" || !Number.isFinite(rating)) {
        return errorResponse(
          400,
          "INVALID_INPUT",
          "Choose a rating between 1 and 5 stars.",
        );
      }
      const noteSource = review ?? reviewNote;
      if (noteSource !== undefined && typeof noteSource !== "string") {
        return errorResponse(
          400,
          "INVALID_INPUT",
          "Your review must be text.",
        );
      }
      result = await rateOrder(customerId, id, rating, noteSource);
    } else {
      return errorResponse(
        400,
        "INVALID_INPUT",
        'action must be "collect", "cancel" or "rate".',
      );
    }

    if (!result.ok) {
      return errorResponse(
        actionErrorStatus(result),
        result.code,
        result.error,
      );
    }

    if (stockChanged) {
      revalidateTag(DEALS_CACHE_TAG, { expire: 0 });
    }
    revalidateTag(ordersCacheTag(customerId), { expire: 0 });

    const order = await getOrderById(customerId, result.orderId);
    return jsonResponse({ ok: true, orderId: result.orderId, order });
  } catch (error) {
    console.error("[api:orders/:id] PATCH failed", error);
    return errorResponse(
      500,
      "SERVER_ERROR",
      "We couldn’t update that pickup just now. Please try again.",
    );
  }
}
