import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd());

async function main() {
  const [{ seedDatabase }, { closeMongoConnection }] = await Promise.all([
    import("../lib/seed"),
    import("../lib/db"),
  ]);

  const reset = process.argv.includes("--reset");
  const summary = await seedDatabase({ reset });

  console.log(
    `[db:seed] ${reset ? "Reset and seeded" : "Seeded"} MongoDB successfully.`,
  );
  console.log(
    `[db:seed] Users: ${summary.newUsers} new, ${summary.users - summary.newUsers} already present`,
  );
  console.log(
    `[db:seed] Restaurants: ${summary.newRestaurants} new, ${summary.restaurants - summary.newRestaurants} already present`,
  );
  console.log(
    `[db:seed] Deals: ${summary.deals} storefront (${summary.newDeals} new), ${summary.listings} partner listings (${summary.newListings} new)`,
  );
  console.log(
    `[db:seed] Orders: ${summary.newOrders} new, ${summary.existingOrders} already present`,
  );
  console.log(
    `[db:seed] Settlements: ${summary.newSettlements} new; alerts: ${summary.newAlerts} new; notifications: ${summary.newNotifications} new; activity: ${summary.newActivity} new`,
  );

  await closeMongoConnection();
}

main().catch(async (error) => {
  console.error("[db:seed] Failed:", error);
  try {
    const { closeMongoConnection } = await import("../lib/db");
    await closeMongoConnection();
  } catch {
    // Nothing left to close.
  }
  process.exitCode = 1;
});
