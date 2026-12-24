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
    `[db:seed] Deals: ${summary.deals} (${summary.newDeals} new, ${
      summary.deals - summary.newDeals
    } already present)`,
  );
  console.log(
    `[db:seed] Orders: ${summary.newOrders} new, ${summary.existingOrders} already present`,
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
