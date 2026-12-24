import {
  errorResponse,
  isRecord,
  jsonResponse,
  readJsonBody,
} from "@/lib/server/api";
import { requireApiRole } from "@/lib/server/api-auth";
import { applyAlertAction } from "@/lib/server/admin";

type AlertRouteContext = {
  params: Promise<{ id: string }>;
};

/**
 * PATCH /api/admin/alerts/:id - investigate, resolve or reopen an alert.
 * Body: `{ action, note? }`.
 */
export async function PATCH(request: Request, { params }: AlertRouteContext) {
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
        "Include an action (investigate, resolve or reopen).",
      );
    }

    const note =
      typeof parsed.data.note === "string" ? parsed.data.note : undefined;
    const result = await applyAlertAction(
      id,
      parsed.data.action as Parameters<typeof applyAlertAction>[1],
      note,
    );
    if (!result.ok) {
      return errorResponse(400, "INVALID_INPUT", result.error);
    }
    return jsonResponse({ ok: true, alerts: result.data });
  } catch (error) {
    console.error("[api:admin/alerts/:id] PATCH failed", error);
    return errorResponse(
      500,
      "SERVER_ERROR",
      "We couldn't update that alert just now. Please try again.",
    );
  }
}
