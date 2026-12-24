import { errorResponse, jsonResponse } from "@/lib/server/api";
import { requireApiRole } from "@/lib/server/api-auth";
import { getAdminCustomers } from "@/lib/server/admin";

/** GET /api/admin/customers - foodie accounts and their rescue history. */
export async function GET() {
  try {
    const auth = await requireApiRole("admin");
    if (!auth.ok) return auth.response;
    const customers = await getAdminCustomers();
    return jsonResponse({ ok: true, customers });
  } catch (error) {
    console.error("[api:admin/customers] GET failed", error);
    return errorResponse(
      500,
      "SERVER_ERROR",
      "Could not load customers. Please try again.",
    );
  }
}
