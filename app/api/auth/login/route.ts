import {
  errorResponse,
  isRecord,
  jsonResponse,
  readJsonBody,
} from "@/lib/server/api";
import { getCurrentUser, signInWithPassword } from "@/lib/server/auth";

/**
 * POST /api/auth/login - sign in with email/mobile and password.
 * The account record decides the role and destination workspace.
 * Body: `{ identifier | email, password, remember? }`.
 */
export async function POST(request: Request) {
  try {
    const parsed = await readJsonBody(request);
    if (!parsed.ok) return parsed.response;
    if (!isRecord(parsed.data)) {
      return errorResponse(
        400,
        "INVALID_INPUT",
        "Request body must be a JSON object.",
      );
    }

    const body = parsed.data;
    const identifier =
      typeof body.identifier === "string"
        ? body.identifier
        : typeof body.email === "string"
          ? body.email
          : "";

    const result = await signInWithPassword({
      identifier,
      password: typeof body.password === "string" ? body.password : "",
      remember: typeof body.remember === "boolean" ? body.remember : true,
    });

    if (!result.ok) {
      return errorResponse(401, "INVALID_CREDENTIALS", result.error);
    }

    const user = await getCurrentUser();
    return jsonResponse({ ok: true, redirectTo: result.redirectTo, user });
  } catch (error) {
    console.error("[api:auth/login] POST failed", error);
    return errorResponse(
      500,
      "SERVER_ERROR",
      "We couldn't sign you in just now. Please try again.",
    );
  }
}
