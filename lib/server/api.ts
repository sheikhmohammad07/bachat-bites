import "server-only";

const NO_STORE_HEADERS = { "Cache-Control": "no-store" } as const;

/** JSON response that browsers and CDNs must never cache. */
export function jsonResponse<T>(body: T, status = 200): Response {
  return Response.json(body, { status, headers: NO_STORE_HEADERS });
}

/** Uniform API error envelope: `{ ok: false, code, error }`. */
export function errorResponse(
  status: number,
  code: string,
  error: string,
): Response {
  return jsonResponse({ ok: false, code, error }, status);
}

/** Parses a JSON request body or returns a ready-to-send 400 response. */
export async function readJsonBody(
  request: Request,
): Promise<
  { ok: true; data: unknown } | { ok: false; response: Response }
> {
  try {
    return { ok: true, data: await request.json() };
  } catch {
    return {
      ok: false,
      response: errorResponse(
        400,
        "INVALID_INPUT",
        "Request body must be valid JSON.",
      ),
    };
  }
}

/** True when a parsed JSON value is a plain object. */
export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
