import { errorResponse, jsonResponse } from "@/lib/server/api";
import { requireApiRole } from "@/lib/server/api-auth";
import { getAdminOverviewData } from "@/lib/server/admin";

/** GET /api/admin/overview - city overview snapshot for admins. */
export async function GET() {
  try {
    const auth = await requireApiRole("admin");
    if (!auth.ok) return auth.response;
    const data = await getAdminOverviewData();
    return jsonResponse({ ok: true, ...data });
  } catch (error) {
    console.error("[api:admin/overview] GET failed", error);
    return errorResponse(
      500,
      "SERVER_ERROR",
      "Could not load the city overview. Please try again.",
    );
  }
}
