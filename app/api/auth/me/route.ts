import { connection } from "next/server";
import { jsonResponse } from "@/lib/server/api";
import { getOptionalUser, homeForRole } from "@/lib/server/auth";

/** GET /api/auth/me - the signed-in user (or null) plus their workspace home. */
export async function GET() {
  await connection();
  const user = await getOptionalUser();
  return jsonResponse({
    ok: true,
    user,
    ...(user ? { home: homeForRole(user.role) } : {}),
  });
}
