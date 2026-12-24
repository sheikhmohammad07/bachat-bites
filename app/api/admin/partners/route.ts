import { errorResponse, jsonResponse } from "@/lib/server/api";
import { requireApiRole } from "@/lib/server/api-auth";
import { getAdminPartners } from "@/lib/server/admin";

/** GET /api/admin/partners - every partner kitchen and its status. */
export async function GET() {
  try {
    const auth = await requireApiRole("admin");
    if (!auth.ok) return auth.response;
    const partners = await getAdminPartners();
    return jsonResponse({ ok: true, partners });
  } catch (error) {
    console.error("[api:admin/partners] GET failed", error);
    return errorResponse(
      500,
      "SERVER_ERROR",
      "Could not load partners. Please try again.",
    );
  }
}
