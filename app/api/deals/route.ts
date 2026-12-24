import { connection } from "next/server";
import { errorResponse, jsonResponse } from "@/lib/server/api";
import { getDeals } from "@/lib/server/deals";

/** GET /api/deals — live boxes that can still be reserved. */
export async function GET() {
  // Keep `connection()` outside try/catch: at build time it bails out of
  // prerendering by throwing, and that signal must reach Next.js.
  await connection();

  try {
    const deals = await getDeals();
    return jsonResponse({ ok: true, deals });
  } catch (error) {
    console.error("[api:deals] GET failed", error);
    return errorResponse(
      500,
      "SERVER_ERROR",
      "Could not load today’s deals. Please try again.",
    );
  }
}
