import { loadEnvConfig } from "@next/env";
loadEnvConfig(process.cwd());
import { MongoClient } from "mongodb";
import { normalizeMongoUri } from "../lib/db";

async function main() {
  const client = new MongoClient(normalizeMongoUri(process.env.MONGODB_URI!));
  const db = client.db(process.env.MONGODB_DB || "bachat_bites");
  await db.command({ ping: 1 });
  const collections = await db.listCollections().toArray();
  for (const c of collections) {
    const count = await db.collection(c.name).countDocuments();
    console.log(c.name, count);
  }
  const users = await db
    .collection("users")
    .find(
      {},
      {
        projection: {
          _id: 1,
          role: 1,
          name: 1,
          email: 1,
          restaurantId: 1,
          status: 1,
        },
      },
    )
    .toArray();
  console.log("USERS", JSON.stringify(users, null, 2));
  const restaurants = await db
    .collection("restaurants")
    .find(
      {},
      { projection: { _id: 1, name: 1, ownerUserId: 1, status: 1 } },
    )
    .toArray();
  console.log("RESTAURANTS", JSON.stringify(restaurants, null, 2));
  await client.close();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
