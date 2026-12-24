# Bachat Bites — Karachi surplus-food storefront

Bachat Bites is a full-stack Next.js App Router storefront for rescuing surplus food boxes from Karachi kitchens. Shoppers browse today's discounted boxes, reserve them in a bag, pay at pickup and track their rescue history. Deals, orders, the demo customer profile and newsletter signups are all persisted in MongoDB.

## Tech stack

- **Next.js 16.5** (App Router, Server Components, Server Actions, Route Handlers, Cache Components)
- **React 19**
- **MongoDB** via the official `mongodb` driver (shared cached `MongoClient` pool)
- **Zod** for request validation
- **Tailwind CSS 4**
- **TypeScript** and ESLint

## Quick start

1. **Requirements:** Node.js 20+ and a MongoDB deployment (local `mongod`, Docker, or MongoDB Atlas).
2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Configure the environment**

   ```bash
   cp .env.example .env.local
   ```

   Update `.env.local` with your connection string:

   ```env
   MONGODB_URI="mongodb://127.0.0.1:27017"
   MONGODB_DB="bachat_bites"
   ```

4. **Seed the database**

   ```bash
   npm run db:seed
   ```

5. **Start the app**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

> `next build` prerenders the home, deals, deal-detail and orders pages using Cache Components, so MongoDB must be reachable and seeded when you run `npm run build`.

### Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Production build (needs a reachable, seeded MongoDB) |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run `tsc --noEmit` |
| `npm run db:seed` | Idempotently seed deals, demo customer and sample orders |
| `npm run db:reset` | Wipe app collections and re-seed from scratch |

## Architecture

```text
app/
  (site)/                  Storefront pages (home, deals, deal detail, orders)
  actions/                 Server Actions for bag reservations, pickups and newsletter
  api/                     REST Route Handlers (deals, orders, newsletter, health)
components/                Client and presentational UI
lib/
  db.ts                    Cached MongoClient pool, collection names, index setup
  db-types.ts              MongoDB document shapes (server-only)
  orders.ts                Client-safe order DTOs, limits and result types
  data.ts                  Deal types, formatting helpers and the seed catalogue
  seed.ts                  Idempotent seed/reset logic
  server/                  server-only data access layer (DAL)
scripts/seed.ts            CLI wrapper for lib/seed.ts
```

### Data access layer

All database access lives in `lib/server/*`, which is guarded by `import "server-only"`:

- `lib/server/deals.ts` — cached deal list, detail lookup (`getDealById`) and related deals.
- `lib/server/orders.ts` — cached per-customer order history, reservations, collection and ratings.
- `lib/server/customers.ts` — customer identity and the demo profile.
- `lib/server/newsletter.ts` — newsletter subscription with duplicate handling.
- `lib/server/api.ts` — JSON envelopes, error responses and JSON body parsing.

Server Components, Server Actions and Route Handlers all call this same DAL, so prices, stock checks and ownership rules cannot be bypassed from the client. `lib/db.ts` reuses one `MongoClient` across hot reloads and creates the required indexes on first use.

### Collections and indexes

| Collection | Purpose | Key indexes |
| --- | --- | --- |
| `deals` | Surplus boxes, live stock and display metadata | `{ active, sortOrder }` |
| `orders` | Reservations with price snapshots and status | unique `code`; `{ customerId, createdAt }`; unique partial `{ customerId, idempotencyKey }` where `idempotencyKey` is a string |
| `customers` | Customer profiles | unique partial `email` |
| `newsletter_subscribers` | Footer newsletter signups | unique `email` |

### Seeding

`npm run db:seed` upserts the 8 catalogue deals, the demo customer and 7 sample orders (`ord-1`…`ord-3` active, `past-1`…`past-4` collected). Re-running it without `--reset` is safe: deal content is refreshed while live `unitsLeft`, order statuses/ratings and newsletter subscribers are preserved. `npm run db:reset` deletes the app's documents first, then seeds a clean state.

## Reservation flow

Reservations are the core write path and are designed to stay correct under retries and contention:

1. **Validation** — Zod validates `items` (1–12 lines, each `qty` 1–4) and the optional `idempotencyKey`. Repeated lines for the same deal are merged before enforcing the per-deal cap of 4.
2. **Idempotent replays** — A unique partial index on `{ customerId, idempotencyKey }` guarantees one order per key. Retrying a dropped response returns the original receipt with `replayed: true` and does not touch stock.
3. **Atomic stock claims** — Each line is claimed with a conditional `findOneAndUpdate` (`active: true`, `unitsLeft >= qty`, `$inc: { unitsLeft: -qty }`), so two shoppers can never claim the same last box.
4. **All-or-nothing rollback** — If a later line fails, every previously claimed line is released. The rollback helper is idempotent and also runs if the order insert fails.
5. **Server-side snapshot** — Totals and line prices are calculated from the database at reservation time, not trusted from the client. Order lines store a snapshot of deal details so past orders remain readable.
6. **Unique pickup codes** — Codes are generated server-side (`BB-####`, widening on collisions) under the unique `code` index.
7. **Scoped updates** — Collect and rate mutations filter by both order id and `customerId`, and only allow valid state transitions (`active → collected`; ratings only on collected orders).

## Caching and revalidation

The app uses Next.js Cache Components:

- Cached reads use `"use cache"` with `cacheLife("minutes")` (deals and orders) or `cacheLife("hours")` (customer profile) and explicit cache tags.
- Tags: `deals`, `orders:<customerId>` and `customers`.
- **Server Actions** call `updateTag(...)` after a successful mutation so the shopper sees fresh stock and order history immediately.
- **Route Handlers** call `revalidateTag(tag, { expire: 0 })` after a successful write.
- GET handlers call `await connection()` and every API response sets `Cache-Control: no-store`, keeping API responses per-request even though they read through the cached DAL.

## Demo customer and adding real authentication

Authentication is not wired up yet. `lib/server/customers.ts` resolves the signed-in customer through `getCurrentCustomerId()`, which currently returns the seeded demo customer from `lib/demo-account.ts` (`demo-customer`, Ayesha Khan). Every order query and mutation already scopes by that id.

To add real auth, replace `getCurrentCustomerId()` with your session lookup (and load the matching profile in `getCurrentCustomer()`). The rest of the DAL, Server Actions, Route Handlers and UI DTOs can stay unchanged. The seeded demo orders belong to `demo-customer`, so sign in as that account or seed an account with your auth provider's user id.

## API reference

All endpoints return JSON with `Cache-Control: no-store`.

- Success: `{ "ok": true, ... }`
- Error: `{ "ok": false, "code": "...", "error": "human readable message" }`

### `GET /api/health`

Checks that the database is reachable. Returns `503` with `DATABASE_UNAVAILABLE` if the ping fails.

```bash
curl http://localhost:3000/api/health
```

### `GET /api/deals`

Returns active deals with stock remaining (`unitsLeft > 0`), ordered by the seeded display order.

```bash
curl http://localhost:3000/api/deals
# { "ok": true, "deals": [ ... ] }
```

### `GET /api/deals/:id`

Returns one active deal (including sold-out deals with `unitsLeft: 0`) plus up to three related boxes. Unknown ids return `404 NOT_FOUND`.

```bash
curl http://localhost:3000/api/deals/khi-biryani-jumbo
# { "ok": true, "deal": { ... }, "related": [ ... ] }
```

### `GET /api/orders`

Returns the current customer's profile, active pickups, past rescues and impact stats.

```bash
curl http://localhost:3000/api/orders
# { "ok": true, "profile": { ... }, "active": [ ... ], "past": [ ... ], "impact": [ ... ] }
```

### `POST /api/orders`

Reserves every line in the bag. Returns `201` for a new reservation or `200` with `replayed: true` when the same `idempotencyKey` is retried.

```bash
curl -X POST http://localhost:3000/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "items": [
      { "dealId": "khi-biryani-jumbo", "qty": 1 },
      { "dealId": "khi-pizza", "qty": 2 }
    ],
    "idempotencyKey": "bag-8f0c2b8e-6a3b-4c1f-9a11-2b7f3c9d0e21"
  }'
```

```json
{
  "ok": true,
  "receipt": {
    "orderId": "…",
    "code": "BB-4821",
    "total": 1697,
    "savings": 950,
    "count": 3,
    "items": [{ "title": "Chicken Biryani Jumbo Box", "qty": 1, "pickup": "…" }]
  },
  "replayed": false
}
```

| Status | `code` | When |
| --- | --- | --- |
| `400` | `INVALID_INPUT` | Malformed JSON, empty/invalid items, or quantity above the per-deal cap |
| `409` | `OUT_OF_STOCK` | A requested line does not have enough boxes left (previous lines are rolled back) |
| `409` | `UNAVAILABLE` | A deal is unknown or no longer active |
| `500` | `SERVER_ERROR` | Unexpected server/database failure |

`idempotencyKey` is optional but recommended; when supplied it must be a string 8–128 characters long (the bag drawer generates a UUID and keeps it stable across retries of the same bag).

### `PATCH /api/orders/:id`

Collects an active pickup or rates a collected order.

```bash
# Mark an active pickup as collected
curl -X PATCH http://localhost:3000/api/orders/ord-1 \
  -H "Content-Type: application/json" \
  -d '{ "action": "collect" }'

# Rate a collected rescue (1–5)
curl -X PATCH http://localhost:3000/api/orders/past-3 \
  -H "Content-Type: application/json" \
  -d '{ "action": "rate", "rating": 5 }'
```

Returns `{ "ok": true, "orderId": "…" }`. Unknown or invalid state transitions return `404 NOT_FOUND`; invalid actions, missing ratings or out-of-range ratings return `400 INVALID_INPUT`.

### `POST /api/newsletter`

Subscribes an email address (case-insensitive, trimmed). Returns `201` for a new subscriber and `200` with `alreadySubscribed: true` for an existing one.

```bash
curl -X POST http://localhost:3000/api/newsletter \
  -H "Content-Type: application/json" \
  -d '{ "email": "you@example.com" }'
# { "ok": true, "alreadySubscribed": false }
```

## UI mutation paths

- **Bag drawer** (`components/bag-drawer.tsx`) calls the `reserveBagAction` Server Action, shows the pickup code and receipt, and links to `/orders`. It guards sold-out stock and per-deal caps, keeps a stable idempotency key while retrying the same bag, and surfaces server errors inline.
- **My orders** (`components/orders-client.tsx`) calls `collectOrderAction` and `rateOrderAction` and renders multi-item order DTOs. `updateTag` refreshes the cached order history after each mutation.
- **Newsletter** (`components/newsletter-form.tsx`) uses `useActionState` with `subscribeNewsletterAction`.
