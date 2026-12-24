import { revalidateTag } from "next/cache";
import {
  errorResponse,
  isRecord,
  jsonResponse,
  readJsonBody,
} from "@/lib/server/api";
import { requireApiRole } from "@/lib/server/api-auth";
import { applyPartnerAction } from "@/lib/server/admin";
import { DEALS_CACHE_TAG } from "@/lib/server/deals";

type PartnerRouteContext = {
  params: Promise<{ id: string }>;
};

/**
 * PATCH /api/admin/partners/:id - approve, decline, suspend, reinstate or
 * request changes on a partner application.
 * Body: `{ action, note? }`.
 */
export async function PATCH(request: Request, { params }: PartnerRouteContext) {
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
        "Include an action (approve, decline, suspend, reinstate or request_changes).",
      );
    }

    const note =
      typeof parsed.data.note === "string" ? parsed.data.note : undefined;
    const result = await applyPartnerAction(
      id,
      parsed.data.action as Parameters<typeof applyPartnerAction>[1],
      note,
    );
    if (!result.ok) {
      return errorResponse(400, "INVALID_INPUT", result.error);
    }

    revalidateTag(DEALS_CACHE_TAG, { expire: 0 });
    return jsonResponse({ ok: true, partners: result.data });
  } catch (error) {
    console.error("[api:admin/partners/:id] PATCH failed", error);
    return errorResponse(
      500,
      "SERVER_ERROR",
      "We couldn't update that partner just now. Please try again.",
    );
  }
}
