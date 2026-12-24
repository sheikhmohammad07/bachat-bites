"use server";

import { updateTag } from "next/cache";
import {
  MAX_LINES_PER_ORDER,
  type OrderActionResult,
  type ReservationInput,
  type ReservationResult,
} from "@/lib/orders";
import { getCurrentCustomerId } from "@/lib/server/customers";
import { DEALS_CACHE_TAG } from "@/lib/server/deals";
import {
  cancelOrder,
  collectOrder,
  createReservation,
  ordersCacheTag,
  rateOrder,
} from "@/lib/server/orders";

const GENERIC_RESERVE_ERROR =
  "We couldn’t lock in your reservation just now. Please try again.";
const GENERIC_ORDER_ERROR =
  "We couldn’t update that pickup just now. Please try again.";

/**
 * Reserves every line in the rescue bag for the current customer, then
 * refreshes the cached storefront stock and that customer's order history.
 */
export async function reserveBagAction(
  input: ReservationInput,
): Promise<ReservationResult> {
  // Cheap early guard; the DAL repeats full validation.
  if (
    !input ||
    !Array.isArray(input.items) ||
    input.items.length === 0 ||
    input.items.length > MAX_LINES_PER_ORDER
  ) {
    return {
      ok: false,
      code: "INVALID_INPUT",
      error: "Your bag looks invalid — please refresh the page and try again.",
    };
  }

  try {
    const customerId = await getCurrentCustomerId();
    const result = await createReservation(customerId, input);

    if (result.ok) {
      updateTag(DEALS_CACHE_TAG);
      updateTag(ordersCacheTag(customerId));
    }

    return result;
  } catch (error) {
    console.error("[action:reserveBag]", error);
    return { ok: false, code: "SERVER_ERROR", error: GENERIC_RESERVE_ERROR };
  }
}

/** Marks one of the current customer's active pickups as collected. */
export async function collectOrderAction(
  orderId: string,
): Promise<OrderActionResult> {
  try {
    const customerId = await getCurrentCustomerId();
    const result = await collectOrder(customerId, orderId);

    if (result.ok) {
      updateTag(ordersCacheTag(customerId));
    }

    return result;
  } catch (error) {
    console.error("[action:collectOrder]", error);
    return { ok: false, code: "SERVER_ERROR", error: GENERIC_ORDER_ERROR };
  }
}

/** Cancels one of the current customer's active pickups and restores stock. */
export async function cancelOrderAction(
  orderId: string,
): Promise<OrderActionResult> {
  try {
    const customerId = await getCurrentCustomerId();
    const result = await cancelOrder(customerId, orderId);

    if (result.ok) {
      updateTag(DEALS_CACHE_TAG);
      updateTag(ordersCacheTag(customerId));
    }

    return result;
  } catch (error) {
    console.error("[action:cancelOrder]", error);
    return { ok: false, code: "SERVER_ERROR", error: GENERIC_ORDER_ERROR };
  }
}

/** Rates a collected order (1–5 stars) and refreshes the orders view. */
export async function rateOrderAction(
  orderId: string,
  rating: number,
  reviewNote?: string,
): Promise<OrderActionResult> {
  try {
    const customerId = await getCurrentCustomerId();
    const result = await rateOrder(customerId, orderId, rating, reviewNote);

    if (result.ok) {
      updateTag(ordersCacheTag(customerId));
    }

    return result;
  } catch (error) {
    console.error("[action:rateOrder]", error);
    return { ok: false, code: "SERVER_ERROR", error: GENERIC_ORDER_ERROR };
  }
}
