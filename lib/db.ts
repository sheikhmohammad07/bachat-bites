import { MongoClient, type Db } from "mongodb";

const DEFAULT_DB_NAME = "bachat_bites";

export const COLLECTIONS = {
  users: "users",
  sessions: "sessions",
  restaurants: "restaurants",
  deals: "deals",
  orders: "orders",
  settlements: "settlements",
  alerts: "alerts",
  activity: "activity",
  notifications: "notifications",
  customers: "customers",
  newsletterSubscribers: "newsletter_subscribers",
} as const;

type MongoGlobals = typeof globalThis & {
  __bachatBitesMongoClient?: Promise<MongoClient>;
  __bachatBitesIndexes?: Map<string, Promise<void>>;
};

const mongoGlobal = globalThis as MongoGlobals;

const MONGODB_URI_SCHEME = /^mongodb(\+srv)?:\/\//i;

/**
 * Normalizes the configured URI. Values pasted through dashboards often keep
 * wrapping quotes or a BOM, which makes the driver reject them as an invalid
 * scheme even though the underlying connection string is fine.
 */
export function normalizeMongoUri(raw: string) {
  let uri = raw.replace(/^\uFEFF/, "").trim();

  // Some dashboards accept a pasted `.env` line verbatim.
  uri = uri.replace(/^(?:export\s+)?MONGODB_URI\s*=\s*/i, "").trim();

  if (
    uri.length >= 2 &&
    ((uri.startsWith('"') && uri.endsWith('"')) ||
      (uri.startsWith("'") && uri.endsWith("'")) ||
      (uri.startsWith("`") && uri.endsWith("`")))
  ) {
    uri = uri.slice(1, -1).trim();
  }

  return uri;
}

function getMongoUri() {
  const raw = process.env.MONGODB_URI;
  if (!raw?.trim()) {
    throw new Error(
      "MONGODB_URI is not configured. Copy .env.example to .env.local and add your MongoDB connection string.",
    );
  }

  const uri = normalizeMongoUri(raw);
  if (!MONGODB_URI_SCHEME.test(uri)) {
    const scheme = uri.includes("://")
      ? `${uri.slice(0, uri.indexOf("://"))}://`
      : "(missing scheme)";
    throw new Error(
      `MONGODB_URI must start with "mongodb://" or "mongodb+srv://" (received ${scheme}). ` +
        "Check the MONGODB_URI environment variable for this deployment — paste only the connection string, without extra quotes, labels, or whitespace.",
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
      .collection(COLLECTIONS.users)
      .createIndex(
        { email: 1 },
        { unique: true, name: "users_email_unique" },
      ),
    db
      .collection(COLLECTIONS.users)
      .createIndex(
        { phone: 1 },
        {
          unique: true,
          name: "users_phone_unique",
          partialFilterExpression: { phone: { $type: "string" } },
        },
      ),
    db.collection(COLLECTIONS.users).createIndex(
      { role: 1 },
      { name: "users_role" },
    ),
    db.collection(COLLECTIONS.sessions).createIndex(
      { tokenHash: 1 },
      { unique: true, name: "sessions_token_unique" },
    ),
    db
      .collection(COLLECTIONS.sessions)
      .createIndex(
        { expiresAt: 1 },
        { name: "sessions_expiry_ttl", expireAfterSeconds: 0 },
      ),
    db
      .collection(COLLECTIONS.sessions)
      .createIndex({ userId: 1 }, { name: "sessions_user" }),
    db
      .collection(COLLECTIONS.restaurants)
      .createIndex({ status: 1 }, { name: "restaurants_status" }),
    db
      .collection(COLLECTIONS.restaurants)
      .createIndex(
        { ownerUserId: 1 },
        {
          name: "restaurants_owner",
          partialFilterExpression: { ownerUserId: { $type: "string" } },
        },
      ),
    db
      .collection(COLLECTIONS.deals)
      .createIndex(
        { active: 1, sortOrder: 1 },
        { name: "deals_active_sort_order" },
      ),
    db
      .collection(COLLECTIONS.deals)
      .createIndex({ restaurantId: 1 }, { name: "deals_restaurant" }),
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
      { "items.restaurantId": 1, createdAt: -1 },
      { name: "orders_restaurant_created" },
    ),
    db.collection(COLLECTIONS.orders).createIndex(
      { customerId: 1, idempotencyKey: 1 },
      {
        unique: true,
        name: "orders_customer_idempotency_unique",
        partialFilterExpression: { idempotencyKey: { $type: "string" } },
      },
    ),
    db
      .collection(COLLECTIONS.settlements)
      .createIndex(
        { partnerId: 1, requestedAt: -1 },
        { name: "settlements_partner_requested" },
      ),
    db
      .collection(COLLECTIONS.settlements)
      .createIndex(
        { status: 1, requestedAt: -1 },
        { name: "settlements_status_requested" },
      ),
    db
      .collection(COLLECTIONS.alerts)
      .createIndex(
        { status: 1, createdAt: -1 },
        { name: "alerts_status_created" },
      ),
    db
      .collection(COLLECTIONS.activity)
      .createIndex({ createdAt: -1 }, { name: "activity_created" }),
    db
      .collection(COLLECTIONS.notifications)
      .createIndex(
        { audience: 1, audienceId: 1, createdAt: -1 },
        { name: "notifications_audience_created" },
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
