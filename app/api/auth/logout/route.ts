import { errorResponse, jsonResponse } from "@/lib/server/api";
import { signOutCurrentUser } from "@/lib/server/auth";

/** POST /api/auth/logout - revoke the current session and clear its cookie. */
export async function POST() {
  try {
    await signOutCurrentUser();
    return jsonResponse({ ok: true });
  } catch (error) {
    console.error("[api:auth/logout] POST failed", error);
    return errorResponse(
      500,
      "SERVER_ERROR",
      "We couldn't sign you out just now. Please try again.",
    );
  }
}
