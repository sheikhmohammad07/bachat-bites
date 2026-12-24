"use server";

import { updateTag } from "next/cache";
import { DEALS_CACHE_TAG } from "@/lib/server/deals";
import {
  applyPartnerListingQuickAction,
  deletePartnerListing,
  requestPartnerPayout,
  savePartnerListing,
  updatePartnerOrderStatus,
  type ListingsMutationResult,
  type OrdersMutationResult,
  type PayoutMutationResult,
} from "@/lib/server/restaurant";
import type {
  PartnerOrderStatus,
} from "@/lib/restaurant-data";

const GENERIC_ERROR =
  "We couldn’t save that change just now. Please try again.";

export async function partnerSaveListingAction(
  input: unknown,
): Promise<ListingsMutationResult> {
  try {
    const result = await savePartnerListing(input);
    if (result.ok) updateTag(DEALS_CACHE_TAG);
    return result;
  } catch (error) {
    console.error("[action:partnerSaveListingAction]", error);
    return { ok: false, error: GENERIC_ERROR };
  }
}

export async function partnerListingQuickActionAction(
  listingId: string,
): Promise<ListingsMutationResult> {
  try {
    const result = await applyPartnerListingQuickAction(listingId);
    if (result.ok) updateTag(DEALS_CACHE_TAG);
    return result;
  } catch (error) {
    console.error("[action:partnerListingQuickActionAction]", error);
    return { ok: false, error: GENERIC_ERROR };
  }
}

export async function partnerDeleteListingAction(
  listingId: string,
): Promise<ListingsMutationResult> {
  try {
    const result = await deletePartnerListing(listingId);
    if (result.ok) updateTag(DEALS_CACHE_TAG);
    return result;
  } catch (error) {
    console.error("[action:partnerDeleteListingAction]", error);
    return { ok: false, error: GENERIC_ERROR };
  }
}

export async function partnerOrderStatusAction(
  orderId: string,
  nextStatus: PartnerOrderStatus,
): Promise<OrdersMutationResult> {
  try {
    const result = await updatePartnerOrderStatus(orderId, nextStatus);
    if (result.ok) updateTag(DEALS_CACHE_TAG);
    return result;
  } catch (error) {
    console.error("[action:partnerOrderStatusAction]", error);
    return { ok: false, error: GENERIC_ERROR };
  }
}

export async function partnerRequestPayoutAction(): Promise<PayoutMutationResult> {
  try {
    return await requestPartnerPayout();
  } catch (error) {
    console.error("[action:partnerRequestPayoutAction]", error);
    return { ok: false, error: GENERIC_ERROR };
  }
}
