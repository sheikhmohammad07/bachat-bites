import { errorResponse, jsonResponse } from "@/lib/server/api";
import { requireApiRole } from "@/lib/server/api-auth";
import { getAdminOrders } from "@/lib/server/admin";

/** GET /api/admin/orders - every order across Karachi. */
export async function GET() {
  try {
    const auth = await requireApiRole("admin");
    if (!auth.ok) return auth.response;
    const orders = await getAdminOrders();
    return jsonResponse({ ok: true, orders });
  } catch (error) {
    console.error("[api:admin/orders] GET failed", error);
    return errorResponse(
      500,
      "SERVER_ERROR",
      "Could not load live orders. Please try again.",
    );
  }
}
