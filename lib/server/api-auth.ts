import "server-only";

import { errorResponse } from "@/lib/server/api";
import { getCurrentUser } from "@/lib/server/auth";
import type { UserRole } from "@/lib/db-types";

/**
 * API-route guard. Unlike `requireRole` (which redirects for pages), this
 * returns a ready-to-send JSON error response for unauthenticated or
 * wrong-workspace API calls.
 */
export async function requireApiRole(role?: UserRole) {
  const user = await getCurrentUser();
  if (!user) {
    return {
      ok: false as const,
      response: errorResponse(
        401,
        "UNAUTHENTICATED",
        "Sign in to continue.",
      ),
    };
  }
  if (role && user.role !== role) {
    return {
      ok: false as const,
      response: errorResponse(
        403,
        "FORBIDDEN",
        "This account doesn't have access to that workspace.",
      ),
    };
  }
  return { ok: true as const, user };
}
