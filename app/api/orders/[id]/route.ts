import { revalidateTag } from "next/cache";
import {
  errorResponse,
  isRecord,
  jsonResponse,
  readJsonBody,
} from "@/lib/server/api";
import { getCurrentCustomerId } from "@/lib/server/customers";
import {
  collectOrder,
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

/**
 * PATCH /api/orders/:id — update one order.
 * Body: `{ action: "collect" }` or `{ action: "rate", rating: 1..5 }`.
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

    const { action, rating } = parsed.data;
    const customerId = await getCurrentCustomerId();

    let result: OrderActionResult;

    if (action === "collect") {
      result = await collectOrder(customerId, id);
    } else if (action === "rate") {
      if (typeof rating !== "number" || !Number.isFinite(rating)) {
        return errorResponse(
          400,
          "INVALID_INPUT",
          "Choose a rating between 1 and 5 stars.",
        );
      }
      result = await rateOrder(customerId, id, rating);
    } else {
      return errorResponse(
        400,
        "INVALID_INPUT",
        'action must be either "collect" or "rate".',
      );
    }

    if (!result.ok) {
      return errorResponse(
        actionErrorStatus(result),
        result.code,
        result.error,
      );
    }

    revalidateTag(ordersCacheTag(customerId), { expire: 0 });
    return jsonResponse({ ok: true, orderId: result.orderId });
  } catch (error) {
    console.error("[api:orders/:id] PATCH failed", error);
    return errorResponse(
      500,
      "SERVER_ERROR",
      "We couldn’t update that pickup just now. Please try again.",
    );
  }
}
