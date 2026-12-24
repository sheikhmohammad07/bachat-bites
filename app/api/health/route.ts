import { connection } from "next/server";
import { getDb, getMongoDbName } from "@/lib/db";
import { errorResponse, jsonResponse } from "@/lib/server/api";

/** GET /api/health — verifies MongoDB is reachable. */
export async function GET() {
  await connection();

  try {
    const db = await getDb();
    await db.command({ ping: 1 });
    return jsonResponse({
      ok: true,
      service: "bachat-bites",
      database: getMongoDbName(),
    });
  } catch (error) {
    console.error("[api:health] database ping failed", error);
    return errorResponse(
      503,
      "DATABASE_UNAVAILABLE",
      "Database is unavailable.",
    );
  }
}
