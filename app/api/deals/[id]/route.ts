import { connection } from "next/server";
import { errorResponse, jsonResponse } from "@/lib/server/api";
import { getDealById, getRelatedDeals } from "@/lib/server/deals";

type DealRouteContext = {
  params: Promise<{ id: string }>;
};

/** GET /api/deals/:id — one deal (including sold-out stock) plus related boxes. */
export async function GET(_request: Request, { params }: DealRouteContext) {
  await connection();

  try {
    const { id } = await params;
    const deal = await getDealById(id);

    if (!deal) {
      return errorResponse(404, "NOT_FOUND", "That deal could not be found.");
    }

    const related = await getRelatedDeals(deal);
    return jsonResponse({ ok: true, deal, related });
  } catch (error) {
    console.error("[api:deals/:id] GET failed", error);
    return errorResponse(
      500,
      "SERVER_ERROR",
      "Could not load that deal. Please try again.",
    );
  }
}
