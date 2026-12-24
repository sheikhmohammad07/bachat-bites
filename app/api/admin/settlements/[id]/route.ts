import {
  errorResponse,
  isRecord,
  jsonResponse,
  readJsonBody,
} from "@/lib/server/api";
import { requireApiRole } from "@/lib/server/api-auth";
import { applySettlementAction } from "@/lib/server/admin";

type SettlementRouteContext = {
  params: Promise<{ id: string }>;
};

/**
 * PATCH /api/admin/settlements/:id - settle, mark paid, hold or release a payout.
 * Body: `{ action: "settle" | "mark_paid" | "hold" | "release" }`.
 */
export async function PATCH(request: Request, { params }: SettlementRouteContext) {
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
        "Include an action (settle, mark_paid, hold or release).",
      );
    }

    const result = await applySettlementAction(
      id,
      parsed.data.action as Parameters<typeof applySettlementAction>[1],
    );
    if (!result.ok) {
      return errorResponse(400, "INVALID_INPUT", result.error);
    }
    return jsonResponse({ ok: true, settlements: result.data });
  } catch (error) {
    console.error("[api:admin/settlements/:id] PATCH failed", error);
    return errorResponse(
      500,
      "SERVER_ERROR",
      "We couldn't update that payout just now. Please try again.",
    );
  }
}
