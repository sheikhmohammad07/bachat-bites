import { errorResponse, jsonResponse } from "@/lib/server/api";
import { requireApiRole } from "@/lib/server/api-auth";
import { getPartnerDashboardData } from "@/lib/server/restaurant";

/** GET /api/partner/dashboard - everything the signed-in partner sees. */
export async function GET() {
  try {
    const auth = await requireApiRole("restaurant");
    if (!auth.ok) return auth.response;
    const data = await getPartnerDashboardData();
    return jsonResponse({ ok: true, ...data });
  } catch (error) {
    console.error("[api:partner/dashboard] GET failed", error);
    return errorResponse(
      500,
      "SERVER_ERROR",
      "Could not load your partner workspace. Please try again.",
    );
  }
}
