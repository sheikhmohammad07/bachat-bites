import { revalidateTag } from "next/cache";
import {
  errorResponse,
  isRecord,
  jsonResponse,
  readJsonBody,
} from "@/lib/server/api";
import { requireApiRole } from "@/lib/server/api-auth";
import { DEALS_CACHE_TAG } from "@/lib/server/deals";
import {
  applyPartnerListingQuickAction,
  deletePartnerListing,
  getPartnerDashboardData,
  savePartnerListing,
} from "@/lib/server/restaurant";

/** GET /api/partner/listings - the signed-in kitchen's listings. */
export async function GET() {
  try {
    const auth = await requireApiRole("restaurant");
    if (!auth.ok) return auth.response;
    const { listings } = await getPartnerDashboardData();
    return jsonResponse({ ok: true, listings });
  } catch (error) {
    console.error("[api:partner/listings] GET failed", error);
    return errorResponse(
      500,
      "SERVER_ERROR",
      "Could not load your listings. Please try again.",
    );
  }
}

/**
 * POST /api/partner/listings - create or update one listing.
 * Body: `{ id?, title, cuisine, description, price, originalPrice,
 *   unitsTotal, pickup, publishNow }`.
 */
export async function POST(request: Request) {
  try {
    const auth = await requireApiRole("restaurant");
    if (!auth.ok) return auth.response;
    const parsed = await readJsonBody(request);
    if (!parsed.ok) return parsed.response;
    if (!isRecord(parsed.data)) {
      return errorResponse(
        400,
        "INVALID_INPUT",
        "Request body must be a JSON object with the listing fields.",
      );
    }

    const result = await savePartnerListing(parsed.data);
    if (!result.ok) {
      return errorResponse(400, "INVALID_INPUT", result.error);
    }

    revalidateTag(DEALS_CACHE_TAG, { expire: 0 });
    return jsonResponse({ ok: true, listings: result.listings }, 201);
  } catch (error) {
    console.error("[api:partner/listings] POST failed", error);
    return errorResponse(
      500,
      "SERVER_ERROR",
      "We couldn't save that listing just now. Please try again.",
    );
  }
}

/**
 * PATCH /api/partner/listings - quick action (pause / go live / restock).
 * Body: `{ id }`.
 */
export async function PATCH(request: Request) {
  try {
    const auth = await requireApiRole("restaurant");
    if (!auth.ok) return auth.response;
    const parsed = await readJsonBody(request);
    if (!parsed.ok) return parsed.response;
    if (!isRecord(parsed.data) || typeof parsed.data.id !== "string") {
      return errorResponse(
        400,
        "INVALID_INPUT",
        "Include the listing id to update.",
      );
    }

    const result = await applyPartnerListingQuickAction(parsed.data.id);
    if (!result.ok) {
      return errorResponse(400, "INVALID_INPUT", result.error);
    }

    revalidateTag(DEALS_CACHE_TAG, { expire: 0 });
    return jsonResponse({ ok: true, listings: result.listings });
  } catch (error) {
    console.error("[api:partner/listings] PATCH failed", error);
    return errorResponse(
      500,
      "SERVER_ERROR",
      "We couldn't update that listing just now. Please try again.",
    );
  }
}

/** DELETE /api/partner/listings?id=... - remove one listing. */
export async function DELETE(request: Request) {
  try {
    const auth = await requireApiRole("restaurant");
    if (!auth.ok) return auth.response;
    const id = new URL(request.url).searchParams.get("id") ?? "";
    if (!id) {
      return errorResponse(
        400,
        "INVALID_INPUT",
        "Include the listing id to delete.",
      );
    }

    const result = await deletePartnerListing(id);
    if (!result.ok) {
      return errorResponse(400, "INVALID_INPUT", result.error);
    }

    revalidateTag(DEALS_CACHE_TAG, { expire: 0 });
    return jsonResponse({ ok: true, listings: result.listings });
  } catch (error) {
    console.error("[api:partner/listings] DELETE failed", error);
    return errorResponse(
      500,
      "SERVER_ERROR",
      "We couldn't delete that listing just now. Please try again.",
    );
  }
}
