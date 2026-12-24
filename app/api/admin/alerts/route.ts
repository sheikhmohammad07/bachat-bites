import { errorResponse, jsonResponse } from "@/lib/server/api";
import { requireApiRole } from "@/lib/server/api-auth";
import { getAdminAlerts } from "@/lib/server/admin";

/** GET /api/admin/alerts - safety, refund and compliance alerts. */
export async function GET() {
  try {
    const auth = await requireApiRole("admin");
    if (!auth.ok) return auth.response;
    const alerts = await getAdminAlerts();
    return jsonResponse({ ok: true, alerts });
  } catch (error) {
    console.error("[api:admin/alerts] GET failed", error);
    return errorResponse(
      500,
      "SERVER_ERROR",
      "Could not load alerts. Please try again.",
    );
  }
}
