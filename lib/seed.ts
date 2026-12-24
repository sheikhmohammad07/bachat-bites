import { COLLECTIONS, getDb } from "./db";
import type { CustomerDoc, DealDoc, OrderDoc } from "./db-types";
import { seedDeals, type Deal } from "./data";
import { DEMO_CUSTOMER } from "./demo-account";
import type { OrderLine, OrderStatus } from "./orders";

const MINUTE_MS = 60_000;
const DAY_MS = 86_400_000;

type SeedOrderSpec = {
  id: string;
  code: string;
  dealId: string;
  qty: number;
  status: OrderStatus;
  createdAt: Date;
  collectedAt?: Date;
  rating?: number;
};

function toOrderLine(deal: Deal, qty: number): OrderLine {
  return {
    dealId: deal.id,
    title: deal.title,
    restaurant: deal.restaurant,
    area: deal.area,
    image: deal.image,
    imageAlt: deal.imageAlt,
    pickup: deal.pickup,
    qty,
    unitPrice: deal.price,
    originalUnitPrice: deal.originalPrice,
  };
}

function buildSeedOrders(now: Date): OrderDoc[] {
  const ago = (ms: number) => new Date(now.getTime() - ms);

  const specs: SeedOrderSpec[] = [
    // Active pickups — mirror the demo orders the storefront shipped with.
    {
      id: "ord-1",
      code: "BB-4821",
      dealId: "khi-biryani-jumbo",
      qty: 1,
      status: "ready",
      createdAt: ago(18 * MINUTE_MS),
    },
    {
      id: "ord-2",
      code: "BB-4790",
      dealId: "khi-pizza",
      qty: 1,
      status: "packing",
      createdAt: ago(45 * MINUTE_MS),
    },
    {
      id: "ord-3",
      code: "BB-4762",
      dealId: "khi-cake-box",
      qty: 2,
      status: "reserved",
      createdAt: ago(75 * MINUTE_MS),
    },
    // Rescue history.
    {
      id: "past-1",
      code: "BB-4512",
      dealId: "khi-seekh-tikka",
      qty: 1,
      status: "collected",
      createdAt: ago(3 * DAY_MS + 30 * MINUTE_MS),
      collectedAt: ago(3 * DAY_MS),
      rating: 5,
    },
    {
      id: "past-2",
      code: "BB-4488",
      dealId: "khi-karahi-combo",
      qty: 1,
      status: "collected",
      createdAt: ago(5 * DAY_MS + 30 * MINUTE_MS),
      collectedAt: ago(5 * DAY_MS),
      rating: 4,
    },
    {
      id: "past-3",
      code: "BB-4403",
      dealId: "khi-sourdough",
      qty: 2,
      status: "collected",
      createdAt: ago(8 * DAY_MS + 30 * MINUTE_MS),
      collectedAt: ago(8 * DAY_MS),
    },
    {
      id: "past-4",
      code: "BB-4310",
      dealId: "khi-bun-curry",
      qty: 1,
      status: "collected",
      createdAt: ago(14 * DAY_MS + 30 * MINUTE_MS),
      collectedAt: ago(14 * DAY_MS),
      rating: 5,
    },
  ];

  const dealsById = new Map(seedDeals.map((deal) => [deal.id, deal]));

  return specs.map((spec) => {
    const deal = dealsById.get(spec.dealId);
    if (!deal) {
      throw new Error(`Seed order ${spec.id} points at missing deal ${spec.dealId}`);
    }

    const items = [toOrderLine(deal, spec.qty)];
    const subtotal = items.reduce(
      (sum, item) => sum + item.unitPrice * item.qty,
      0,
    );
    const originalTotal = items.reduce(
      (sum, item) => sum + item.originalUnitPrice * item.qty,
      0,
    );

    return {
      _id: spec.id,
      code: spec.code,
      customerId: DEMO_CUSTOMER.id,
      items,
      status: spec.status,
      subtotal,
      originalTotal,
      savings: originalTotal - subtotal,
      createdAt: spec.createdAt,
      updatedAt: spec.collectedAt ?? spec.createdAt,
      ...(spec.collectedAt ? { collectedAt: spec.collectedAt } : {}),
      ...(spec.rating !== undefined ? { rating: spec.rating } : {}),
    };
  });
}

export type SeedSummary = {
  reset: boolean;
  deals: number;
  newDeals: number;
  newOrders: number;
  existingOrders: number;
};

/**
 * Loads the demo catalogue, customer profile and sample order history into
 * MongoDB. Idempotent: re-running without `reset` preserves live stock,
 * pickup statuses and newsletter subscribers. `reset: true` wipes the app's
 * collections first so the database matches the seed exactly.
 */
export async function seedDatabase({
  reset = false,
}: { reset?: boolean } = {}): Promise<SeedSummary> {
  const db = await getDb();
  const now = new Date();

  if (reset) {
    await Promise.all([
      db.collection(COLLECTIONS.deals).deleteMany({}),
      db.collection(COLLECTIONS.orders).deleteMany({}),
      db.collection(COLLECTIONS.customers).deleteMany({}),
      db.collection(COLLECTIONS.newsletterSubscribers).deleteMany({}),
    ]);
  }

  const dealsCollection = db.collection<DealDoc>(COLLECTIONS.deals);
  let newDeals = 0;

  for (const [index, deal] of seedDeals.entries()) {
    const { id, badge, unitsLeft, ...fields } = deal;
    const result = await dealsCollection.updateOne(
      { _id: id },
      {
        $set: {
          ...fields,
          active: true,
          sortOrder: index,
          updatedAt: now,
          ...(badge !== undefined ? { badge } : {}),
        },
        $setOnInsert: {
          unitsLeft,
          createdAt: now,
        },
        ...(badge === undefined ? { $unset: { badge: "" } } : {}),
      },
      { upsert: true },
    );
    // $setOnInsert.upsertedCount counts the document when it was inserted;
    // MongoDB only reports upsertedCount on the top-level result.
    if (result.upsertedCount > 0) newDeals += 1;
  }

  const customersCollection = db.collection<CustomerDoc>(COLLECTIONS.customers);
  await customersCollection.updateOne(
    { _id: DEMO_CUSTOMER.id },
    {
      $set: {
        name: DEMO_CUSTOMER.name,
        initials: DEMO_CUSTOMER.initials,
        email: DEMO_CUSTOMER.email,
        area: DEMO_CUSTOMER.area,
        roleLabel: DEMO_CUSTOMER.roleLabel,
        updatedAt: now,
      },
      $setOnInsert: {
        createdAt: now,
      },
    },
    { upsert: true },
  );

  const ordersCollection = db.collection<OrderDoc>(COLLECTIONS.orders);
  const seededOrders = buildSeedOrders(now);
  let newOrders = 0;

  for (const order of seededOrders) {
    const { _id, ...insertFields } = order;
    const result = await ordersCollection.updateOne(
      { _id },
      { $setOnInsert: insertFields },
      { upsert: true },
    );
    if (result.upsertedCount > 0) newOrders += 1;
  }

  return {
    reset,
    deals: seedDeals.length,
    newDeals,
    newOrders,
    existingOrders: seededOrders.length - newOrders,
  };
}
