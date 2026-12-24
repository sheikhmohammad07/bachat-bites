import {
  errorResponse,
  isRecord,
  jsonResponse,
  readJsonBody,
} from "@/lib/server/api";
import { getCurrentUser, registerAccount } from "@/lib/server/auth";

/**
 * POST /api/auth/register - create a foodie or restaurant partner account.
 * Body: `{ role: "foodie" | "restaurant", name, kitchen?, email, phone,
 *   password, agree: true }`.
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
    const result = await registerAccount({
      role: body.role,
      name: typeof body.name === "string" ? body.name : "",
      kitchen: typeof body.kitchen === "string" ? body.kitchen : undefined,
      email: typeof body.email === "string" ? body.email : "",
      phone: typeof body.phone === "string" ? body.phone : "",
      password: typeof body.password === "string" ? body.password : "",
      agree: body.agree === true,
    });

    if (!result.ok) {
      const isConflict =
        result.error.includes("already exists") ||
        result.error.includes("already registered");
      return errorResponse(
        isConflict ? 409 : 400,
        isConflict ? "ACCOUNT_EXISTS" : "INVALID_INPUT",
        result.error,
      );
    }

    const user = await getCurrentUser();
    return jsonResponse(
      { ok: true, redirectTo: result.redirectTo, user },
      201,
    );
  } catch (error) {
    console.error("[api:auth/register] POST failed", error);
    return errorResponse(
      500,
      "SERVER_ERROR",
      "We couldn't create your account just now. Please try again.",
    );
  }
}
