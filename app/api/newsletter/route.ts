import {
  errorResponse,
  isRecord,
  jsonResponse,
  readJsonBody,
} from "@/lib/server/api";
import { subscribeToNewsletter } from "@/lib/server/newsletter";

/** POST /api/newsletter — body: `{ email: string }`. */
export async function POST(request: Request) {
  try {
    const parsed = await readJsonBody(request);
    if (!parsed.ok) return parsed.response;
    if (!isRecord(parsed.data) || typeof parsed.data.email !== "string") {
      return errorResponse(
        400,
        "INVALID_INPUT",
        "Please enter a valid email address.",
      );
    }

    const result = await subscribeToNewsletter(parsed.data.email);

    if (!result.ok) {
      return errorResponse(400, "INVALID_INPUT", result.error);
    }

    return jsonResponse(
      { ok: true, alreadySubscribed: result.alreadySubscribed },
      result.alreadySubscribed ? 200 : 201,
    );
  } catch (error) {
    console.error("[api:newsletter] POST failed", error);
    return errorResponse(
      500,
      "SERVER_ERROR",
      "We couldn’t save your email just now. Please try again in a moment.",
    );
  }
}
