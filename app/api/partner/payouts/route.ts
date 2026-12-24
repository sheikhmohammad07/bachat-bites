import { errorResponse, jsonResponse } from "@/lib/server/api";
import { requireApiRole } from "@/lib/server/api-auth";
import { getPartnerDashboardData, requestPartnerPayout } from "@/lib/server/restaurant";

/** GET /api/partner/payouts - settlement history for the partner. */
export async function GET() {
  try {
    const auth = await requireApiRole("restaurant");
    if (!auth.ok) return auth.response;
    const { payouts, workspace } = await getPartnerDashboardData();
    return jsonResponse({ ok: true, payouts, workspace });
  } catch (error) {
    console.error("[api:partner/payouts] GET failed", error);
    return errorResponse(
      500,
      "SERVER_ERROR",
      "Could not load your payouts. Please try again.",
    );
  }
}

/** POST /api/partner/payouts - request a withdrawal of the available balance. */
export async function POST() {
  try {
    const auth = await requireApiRole("restaurant");
    if (!auth.ok) return auth.response;
    const result = await requestPartnerPayout();
    if (!result.ok) {
      return errorResponse(400, "INVALID_INPUT", result.error);
    }
    return jsonResponse(
      { ok: true, workspace: result.workspace, payouts: result.payouts },
      201,
    );
  } catch (error) {
    console.error("[api:partner/payouts] POST failed", error);
    return errorResponse(
      500,
      "SERVER_ERROR",
      "We couldn't request that payout just now. Please try again.",
    );
  }
}
