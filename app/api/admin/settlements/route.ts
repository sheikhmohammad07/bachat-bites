import { errorResponse, isRecord, jsonResponse, readJsonBody } from "@/lib/server/api";
import { requireApiRole } from "@/lib/server/api-auth";
import { getAdminSettlements, settleAllSettlements } from "@/lib/server/admin";

/** GET /api/admin/settlements - partner payouts and their status. */
export async function GET() {
  try {
    const auth = await requireApiRole("admin");
    if (!auth.ok) return auth.response;
    const settlements = await getAdminSettlements();
    return jsonResponse({ ok: true, settlements });
  } catch (error) {
    console.error("[api:admin/settlements] GET failed", error);
    return errorResponse(
      500,
      "SERVER_ERROR",
      "Could not load payouts. Please try again.",
    );
  }
}

/**
 * POST /api/admin/settlements - settle every pending/processing payout.
 * Body: `{ action: "settle_all" }`.
 */
export async function POST(request: Request) {
  try {
    const auth = await requireApiRole("admin");
    if (!auth.ok) return auth.response;
    const parsed = await readJsonBody(request);
    if (!parsed.ok) return parsed.response;
    if (!isRecord(parsed.data) || parsed.data.action !== "settle_all") {
      return errorResponse(
        400,
        "INVALID_INPUT",
        'action must be "settle_all".',
      );
    }

    const result = await settleAllSettlements();
    if (!result.ok) {
      return errorResponse(400, "INVALID_INPUT", result.error);
    }
    return jsonResponse({ ok: true, settlements: result.data });
  } catch (error) {
    console.error("[api:admin/settlements] POST failed", error);
    return errorResponse(
      500,
      "SERVER_ERROR",
      "We couldn't settle those payouts just now. Please try again.",
    );
  }
}
