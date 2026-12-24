import { MongoClient, type Db } from "mongodb";

const DEFAULT_DB_NAME = "bachat_bites";

export const COLLECTIONS = {
  deals: "deals",
  orders: "orders",
  customers: "customers",
  newsletterSubscribers: "newsletter_subscribers",
} as const;

type MongoGlobals = typeof globalThis & {
  __bachatBitesMongoClient?: Promise<MongoClient>;
  __bachatBitesIndexes?: Map<string, Promise<void>>;
};

const mongoGlobal = globalThis as MongoGlobals;

function getMongoUri() {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    throw new Error(
      "MONGODB_URI is not configured. Copy .env.example to .env.local and add your MongoDB connection string.",
    );
  }
  return uri;
}

export function getMongoDbName() {
  return process.env.MONGODB_DB?.trim() || DEFAULT_DB_NAME;
}

async function getMongoClient() {
  if (!mongoGlobal.__bachatBitesMongoClient) {
    const client = new MongoClient(getMongoUri(), {
      appName: "bachat-bites",
      serverSelectionTimeoutMS: 8_000,
    });

    // Reuse one connection pool across hot reloads and requests.
    mongoGlobal.__bachatBitesMongoClient = client.connect().catch((error) => {
      mongoGlobal.__bachatBitesMongoClient = undefined;
      void client.close().catch(() => undefined);
      throw error;
    });
  }

  return mongoGlobal.__bachatBitesMongoClient;
}

async function createIndexes(db: Db) {
  await Promise.all([
    db
      .collection(COLLECTIONS.deals)
      .createIndex(
        { active: 1, sortOrder: 1 },
        { name: "deals_active_sort_order" },
      ),
    db
      .collection(COLLECTIONS.orders)
      .createIndex({ code: 1 }, { unique: true, name: "orders_code_unique" }),
    db
      .collection(COLLECTIONS.orders)
      .createIndex(
        { customerId: 1, createdAt: -1 },
        { name: "orders_customer_created" },
      ),
    db.collection(COLLECTIONS.orders).createIndex(
      { customerId: 1, idempotencyKey: 1 },
      {
        unique: true,
        name: "orders_customer_idempotency_unique",
        partialFilterExpression: { idempotencyKey: { $type: "string" } },
      },
    ),
    db.collection(COLLECTIONS.customers).createIndex(
      { email: 1 },
      {
        unique: true,
        name: "customers_email_unique",
        partialFilterExpression: { email: { $type: "string" } },
      },
    ),
    db
      .collection(COLLECTIONS.newsletterSubscribers)
      .createIndex(
        { email: 1 },
        { unique: true, name: "newsletter_email_unique" },
      ),
  ]);
}

async function ensureIndexes(db: Db) {
  const indexesByDb = (mongoGlobal.__bachatBitesIndexes ??= new Map());
  const existing = indexesByDb.get(db.databaseName);
  if (existing) return existing;

  const setup = createIndexes(db).catch((error) => {
    indexesByDb.delete(db.databaseName);
    throw error;
  });
  indexesByDb.set(db.databaseName, setup);
  return setup;
}

/**
 * Returns the shared database handle and makes sure indexes exist. Safe to
 * call from Server Components, Server Actions and Route Handlers.
 */
export async function getDb(): Promise<Db> {
  const client = await getMongoClient();
  const db = client.db(getMongoDbName());
  await ensureIndexes(db);
  return db;
}

/** Closes the pooled client. Used by CLI scripts and integration tests. */
export async function closeMongoConnection() {
  const pendingClient = mongoGlobal.__bachatBitesMongoClient;
  mongoGlobal.__bachatBitesMongoClient = undefined;
  mongoGlobal.__bachatBitesIndexes = undefined;
  if (!pendingClient) return;

  const client = await pendingClient.catch(() => null);
  await client?.close();
}
