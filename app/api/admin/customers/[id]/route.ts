import {
  errorResponse,
  isRecord,
  jsonResponse,
  readJsonBody,
} from "@/lib/server/api";
import { requireApiRole } from "@/lib/server/api-auth";
import { applyCustomerAction } from "@/lib/server/admin";

type CustomerRouteContext = {
  params: Promise<{ id: string }>;
};

/**
 * PATCH /api/admin/customers/:id - block, unblock or credit a foodie account.
 * Body: `{ action: "block" | "unblock" | "credit" }`.
 */
export async function PATCH(request: Request, { params }: CustomerRouteContext) {
  try {
    const auth = await requireApiRole("admin");
    if (!auth.ok) return auth.response;
    const { id } = await params;
    const parsed = await readJsonBody(request);
    if (!parsed.ok) return parsed.response;
    if (!isRecord(parsed.data) || typeof parsed.data.action !== "string") {
      return errorResponse(
        400,
        "INVALID_INPUT",
        "Include an action (block, unblock or credit).",
      );
    }

    const result = await applyCustomerAction(
      id,
      parsed.data.action as Parameters<typeof applyCustomerAction>[1],
    );
    if (!result.ok) {
      return errorResponse(400, "INVALID_INPUT", result.error);
    }
    return jsonResponse({ ok: true, customers: result.data });
  } catch (error) {
    console.error("[api:admin/customers/:id] PATCH failed", error);
    return errorResponse(
      500,
      "SERVER_ERROR",
      "We couldn't update that customer just now. Please try again.",
    );
  }
}
