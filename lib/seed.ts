import { COLLECTIONS, getDb } from "./db";
import type {
  ActivityDoc,
  AlertDoc,
  AvatarTint,
  CustomerDoc,
  CustomerStatus,
  DealDoc,
  NotificationDoc,
  OrderDoc,
  RestaurantDoc,
  SettlementDoc,
  UserDoc,
  UserRole,
} from "./db-types";
import { seedDeals, type Cuisine } from "./data";
import {
  DEMO_ACCOUNTS,
  DEMO_CUSTOMER,
  DEMO_PASSWORD,
} from "./demo-account";
import { hashPassword } from "./password";
import type { OrderLine, OrderStatus } from "./orders";
import {
  adminActivityLog,
  adminAlerts,
  adminCustomers,
  adminNotifications,
  adminPartners,
  adminSettlements,
} from "./admin-data";
import {
  partnerListings,
  partnerNotifications,
  partnerPayouts,
  partnerOrders,
  partnerWorkspace,
} from "./restaurant-data";

const MINUTE_MS = 60_000;
const DAY_MS = 86_400_000;
const KARACHI_OFFSET_MS = 5 * 3_600_000;

/* -------------------------------------------------------------------------- */
/*                              Karachi time helpers                          */
/* -------------------------------------------------------------------------- */

/** Midnight in Karachi for the calendar day containing `date`. */
function karachiDayStart(date: Date) {
  const shifted = new Date(date.getTime() + KARACHI_OFFSET_MS);
  return new Date(
    Date.UTC(
      shifted.getUTCFullYear(),
      shifted.getUTCMonth(),
      shifted.getUTCDate(),
    ) - KARACHI_OFFSET_MS,
  );
}

/** A Karachi wall-clock time on today, or `daysAgo` days earlier. */
function karachiTodayAt(
  now: Date,
  hour: number,
  minute: number,
  daysAgo = 0,
) {
  return new Date(
    karachiDayStart(now).getTime() +
      (hour * 60 + minute) * MINUTE_MS -
      daysAgo * DAY_MS,
  );
}

const dayMonthFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Karachi",
  day: "numeric",
  month: "short",
});

function periodLabelFor(date: Date, now: Date) {
  const diff = Math.round(
    (karachiDayStart(now).getTime() - karachiDayStart(date).getTime()) /
      DAY_MS,
  );
  if (diff <= 0) return "Today";
  if (diff === 1) return "Yesterday";
  return dayMonthFormatter.format(date);
}

function phoneDigits(value: string) {
  return value.replace(/\D/g, "");
}

/* -------------------------------------------------------------------------- */
/*                              Restaurant seeds                              */
/* -------------------------------------------------------------------------- */

function buildRestaurantSeeds(now: Date): RestaurantDoc[] {
  const dayStart = karachiDayStart(now).getTime();

  const partners: RestaurantDoc[] = adminPartners.map((partner, index) => ({
    _id: partner.id,
    name: partner.name,
    ownerName: partner.owner,
    area: partner.area,
    cuisine: partner.cuisine,
    initials: partner.initials,
    tint: partner.tint,
    status: partner.status,
    rating: partner.rating,
    phone: partner.phone,
    email: partner.email,
    joinedLabel: partner.joined,
    ...(partner.submitted ? { submittedLabel: partner.submitted } : {}),
    ...(partner.expectedBoxes !== undefined
      ? { expectedBoxes: partner.expectedBoxes }
      : {}),
    ...(partner.docs ? { docs: partner.docs } : {}),
    ...(partner.note ? { note: partner.note } : {}),
    commissionRate: 0.15,
    availableBalance: 0,
    pendingClearance: 0,
    lifetimeRecovered: 0,
    nextPayoutLabel: "Daily · next working day",
    historicalOrders: partner.orders,
    historicalGmv: partner.gmv,
    historicalCommission: partner.commission,
    createdAt: new Date(dayStart - (80 - index) * DAY_MS),
    updatedAt: now,
  }));

  const workspace: RestaurantDoc = {
    _id: "ap-13",
    name: partnerWorkspace.name,
    ownerName: "Usman Tariq",
    ownerUserId: "partner-1",
    area: "Clifton",
    cuisine: "Desi",
    initials: partnerWorkspace.initials,
    tint: "leaf",
    status: "live",
    rating: 4.8,
    phone: "0300 5551301",
    email: "hello@dastarkhwan.pk",
    description:
      "Sindhi-style biryani, fresh karahi and charcoal grills packed for pickup in Clifton.",
    workspaceMeta: partnerWorkspace.meta,
    joinedLabel: "May 2026",
    commissionRate: partnerWorkspace.commissionRate,
    availableBalance: partnerWorkspace.availableBalance,
    pendingClearance: partnerWorkspace.pendingClearance,
    lifetimeRecovered: partnerWorkspace.lifetimeRecovered,
    nextPayoutLabel: partnerWorkspace.nextPayout,
    payoutAccount: partnerWorkspace.payoutAccount,
    historicalOrders: 0,
    historicalGmv: 0,
    historicalCommission: 0,
    createdAt: new Date(dayStart - 60 * DAY_MS),
    updatedAt: now,
  };

  const loaf: RestaurantDoc = {
    _id: "ap-14",
    name: "Loaf & Ladle",
    ownerName: "Sana Qureshi",
    area: "PECHS",
    cuisine: "Bakery",
    initials: "LL",
    tint: "cream",
    status: "live",
    rating: 4.8,
    phone: "0300 4447788",
    email: "hello@loafandladle.pk",
    description:
      "Small-batch sourdough loaves, butter pastries and soup boxes baked daily in PECHS.",
    workspaceMeta: "PECHS, Karachi",
    joinedLabel: "Oct 2026",
    commissionRate: 0.15,
    availableBalance: 0,
    pendingClearance: 0,
    lifetimeRecovered: 0,
    nextPayoutLabel: "Daily · next working day",
    payoutAccount: {
      bank: "HBL",
      title: "Loaf & Ladle",
      last4: "6621",
      iban: "PK11 HABB 0000 1122 3344 5566",
      schedule: "Daily · next working day",
    },
    historicalOrders: 0,
    historicalGmv: 0,
    historicalCommission: 0,
    createdAt: new Date(dayStart - 40 * DAY_MS),
    updatedAt: now,
  };

  return [...partners, workspace, loaf];
}

/* -------------------------------------------------------------------------- */
/*                                  User seeds                                */
/* -------------------------------------------------------------------------- */

type SeedUser = {
  id: string;
  role: UserRole;
  name: string;
  email: string;
  phone: string;
  area: string;
  initials: string;
  tint: AvatarTint;
  roleLabel: string;
  restaurantId?: string;
  joinedLabel: string;
  status: "active" | "blocked";
  customerStatus?: CustomerStatus;
  notes?: string;
  favouriteKitchen?: string;
  historicalOrders?: number;
  historicalMeals?: number;
  historicalSaved?: number;
  createdAt: Date;
};

function buildUserSeeds(now: Date): SeedUser[] {
  const base = karachiDayStart(now).getTime();

  const foodieSeeds: SeedUser[] = adminCustomers.map((customer, index) => {
    const isDemo = customer.id === "ac-1";
    return {
      id: isDemo ? DEMO_CUSTOMER.id : customer.id,
      role: "foodie",
      name: customer.name,
      email: isDemo ? DEMO_CUSTOMER.email : customer.email,
      phone: phoneDigits(customer.phone),
      area: isDemo ? DEMO_CUSTOMER.area : customer.area,
      initials: customer.initials,
      tint: customer.tint,
      roleLabel: isDemo
        ? DEMO_CUSTOMER.roleLabel
        : `Foodie · ${customer.area}, Karachi`,
      joinedLabel: customer.joined,
      status: customer.status === "blocked" ? "blocked" : "active",
      customerStatus: customer.status,
      ...(customer.notes ? { notes: customer.notes } : {}),
      favouriteKitchen: customer.favouriteKitchen,
      historicalOrders: customer.orders,
      historicalMeals: customer.meals,
      historicalSaved: customer.saved,
      createdAt: new Date(base - (45 - index) * DAY_MS),
    };
  });

  const extraFoodies: SeedUser[] = [
    {
      id: "ac-10",
      role: "foodie",
      name: "Areeba Khan",
      email: "areeba.khan@example.com",
      phone: "03009000010",
      area: "PECHS",
      initials: "AK",
      tint: "cream",
      roleLabel: "Foodie · PECHS, Karachi",
      joinedLabel: "Oct 2026",
      status: "active",
      customerStatus: "active",
      favouriteKitchen: "Loaf & Ladle",
      historicalOrders: 0,
      historicalMeals: 0,
      historicalSaved: 0,
      createdAt: new Date(base - 20 * DAY_MS),
    },
    {
      id: "ac-11",
      role: "foodie",
      name: "Danish Ali",
      email: "danish.ali@example.com",
      phone: "03009000011",
      area: "Gulshan-e-Iqbal",
      initials: "DA",
      tint: "leaf",
      roleLabel: "Foodie · Gulshan-e-Iqbal, Karachi",
      joinedLabel: "Nov 2026",
      status: "active",
      customerStatus: "active",
      favouriteKitchen: "Slice Squad",
      historicalOrders: 0,
      historicalMeals: 0,
      historicalSaved: 0,
      createdAt: new Date(base - 15 * DAY_MS),
    },
    {
      id: "ac-12",
      role: "foodie",
      name: "Mariam Javed",
      email: "mariam.javed@example.com",
      phone: "03009000012",
      area: "DHA Phase 6",
      initials: "MJ",
      tint: "chili",
      roleLabel: "Foodie · DHA Phase 6, Karachi",
      joinedLabel: "Dec 2026",
      status: "active",
      customerStatus: "active",
      favouriteKitchen: "Biryani Bazaar",
      historicalOrders: 0,
      historicalMeals: 0,
      historicalSaved: 0,
      createdAt: new Date(base - 10 * DAY_MS),
    },
  ];

  const staffSeeds: SeedUser[] = [
    {
      id: "admin-1",
      role: "admin",
      name: DEMO_ACCOUNTS.admin.name,
      email: DEMO_ACCOUNTS.admin.email,
      phone: "03000000001",
      area: "Karachi",
      initials: "AS",
      tint: "saffron",
      roleLabel: "Admin · Trust & safety",
      joinedLabel: "Jan 2026",
      status: "active",
      createdAt: new Date(base - 300 * DAY_MS),
    },
    {
      id: "partner-1",
      role: "restaurant",
      name: DEMO_ACCOUNTS.restaurant.name,
      email: DEMO_ACCOUNTS.restaurant.email,
      phone: "03005551301",
      area: "Clifton, Karachi",
      initials: "UT",
      tint: "leaf",
      roleLabel: "Owner · Managing partner",
      restaurantId: "ap-13",
      joinedLabel: "May 2026",
      status: "active",
      createdAt: new Date(base - 240 * DAY_MS),
    },
  ];

  return [...foodieSeeds, ...extraFoodies, ...staffSeeds];
}

/* -------------------------------------------------------------------------- */
/*                                 Deal seeds                                 */
/* -------------------------------------------------------------------------- */

function buildStorefrontDealDocs(
  now: Date,
  restaurantByName: Map<string, RestaurantDoc>,
): DealDoc[] {
  return seedDeals.map((deal, index) => {
    const restaurant = restaurantByName.get(deal.restaurant);
    if (!restaurant) {
      throw new Error(
        `Seed deal ${deal.id} points at missing restaurant ${deal.restaurant}`,
      );
    }
    return {
      _id: deal.id,
      title: deal.title,
      restaurant: deal.restaurant,
      restaurantId: restaurant._id,
      cuisine: deal.cuisine,
      area: deal.area,
      image: deal.image,
      imageAlt: deal.imageAlt,
      rating: deal.rating,
      reviews: deal.reviews,
      distanceKm: deal.distanceKm,
      price: deal.price,
      originalPrice: deal.originalPrice,
      unitsLeft: deal.unitsLeft,
      unitsTotal: deal.unitsTotal,
      pickup: deal.pickup,
      description: deal.description,
      ...(deal.badge !== undefined ? { badge: deal.badge } : {}),
      active: true,
      listingStatus: "live",
      sortOrder: index,
      createdAt: now,
      updatedAt: now,
    };
  });
}

function buildPartnerListingDocs(now: Date): DealDoc[] {
  return partnerListings.map((listing, index) => ({
    _id: listing.id,
    title: listing.title,
    restaurant: partnerWorkspace.name,
    restaurantId: "ap-13",
    cuisine: listing.cuisine as Cuisine,
    area: "Clifton",
    image: listing.image,
    imageAlt: listing.imageAlt,
    rating: 4.8,
    reviews: 286,
    distanceKm: 1.4,
    price: listing.price,
    originalPrice: listing.originalPrice,
    unitsLeft: listing.unitsLeft,
    unitsTotal: listing.unitsTotal,
    pickup: listing.pickup,
    description: listing.description,
    active: listing.status === "live" || listing.status === "sold_out",
    listingStatus: listing.status,
    sortOrder: 100 + index,
    // Staggered descending so `createdAt: -1` keeps the curated listing order.
    createdAt: new Date(now.getTime() - index * MINUTE_MS),
    updatedAt: now,
  }));
}

/* -------------------------------------------------------------------------- */
/*                                 Order seeds                                */
/* -------------------------------------------------------------------------- */

type SeedOrderSpec = {
  id: string;
  code: string;
  customerId: string;
  lines: { deal: DealDoc; qty: number }[];
  status: OrderStatus;
  createdAt: Date;
  collectedAt?: Date;
  rating?: number;
  payment?: "Pay at pickup" | "Paid online";
  paymentDetail?: string;
  partnerNote?: string;
  flagged?: boolean;
  flagReason?: string;
  customerPhone?: string;
};

function toOrderLine(deal: DealDoc, qty: number): OrderLine {
  return {
    dealId: deal._id,
    title: deal.title,
    restaurant: deal.restaurant,
    ...(deal.restaurantId ? { restaurantId: deal.restaurantId } : {}),
    area: deal.area,
    image: deal.image,
    imageAlt: deal.imageAlt,
    pickup: deal.pickup,
    qty,
    unitPrice: deal.price,
    originalUnitPrice: deal.originalPrice,
  };
}

function buildSeedOrders(
  now: Date,
  storefrontDealDocs: DealDoc[],
  partnerListingDocs: DealDoc[],
): OrderDoc[] {
  const dealById = new Map(
    [...storefrontDealDocs, ...partnerListingDocs].map((deal) => [
      deal._id,
      deal,
    ]),
  );
  const deal = (id: string) => {
    const found = dealById.get(id);
    if (!found) throw new Error(`Seed order points at missing deal ${id}`);
    return found;
  };

  const ago = (ms: number) => new Date(now.getTime() - ms);
  const at = (hour: number, minute: number, daysAgo = 0) =>
    karachiTodayAt(now, hour, minute, daysAgo);

  const specs: SeedOrderSpec[] = [
    /* ------------------------- Storefront demo orders ------------------------ */
    {
      id: "ord-1",
      code: "BB-4821",
      customerId: DEMO_CUSTOMER.id,
      lines: [{ deal: deal("khi-biryani-jumbo"), qty: 1 }],
      status: "ready",
      createdAt: ago(18 * MINUTE_MS),
      payment: "Pay at pickup",
    },
    {
      id: "ord-2",
      code: "BB-4790",
      customerId: DEMO_CUSTOMER.id,
      lines: [{ deal: deal("khi-pizza"), qty: 1 }],
      status: "packing",
      createdAt: ago(45 * MINUTE_MS),
      payment: "Pay at pickup",
    },
    {
      id: "ord-3",
      code: "BB-4762",
      customerId: DEMO_CUSTOMER.id,
      lines: [{ deal: deal("khi-cake-box"), qty: 2 }],
      status: "reserved",
      createdAt: ago(75 * MINUTE_MS),
      payment: "Pay at pickup",
    },
    {
      id: "past-1",
      code: "BB-4512",
      customerId: DEMO_CUSTOMER.id,
      lines: [{ deal: deal("khi-seekh-tikka"), qty: 1 }],
      status: "collected",
      createdAt: ago(3 * DAY_MS + 30 * MINUTE_MS),
      collectedAt: ago(3 * DAY_MS),
      rating: 5,
    },
    {
      id: "past-2",
      code: "BB-4488",
      customerId: DEMO_CUSTOMER.id,
      lines: [{ deal: deal("khi-karahi-combo"), qty: 1 }],
      status: "collected",
      createdAt: ago(5 * DAY_MS + 30 * MINUTE_MS),
      collectedAt: ago(5 * DAY_MS),
      rating: 4,
    },
    {
      id: "past-3",
      code: "BB-4403",
      customerId: DEMO_CUSTOMER.id,
      lines: [{ deal: deal("khi-sourdough"), qty: 2 }],
      status: "collected",
      createdAt: ago(8 * DAY_MS + 30 * MINUTE_MS),
      collectedAt: ago(8 * DAY_MS),
    },
    {
      id: "past-4",
      code: "BB-4310",
      customerId: DEMO_CUSTOMER.id,
      lines: [{ deal: deal("khi-bun-curry"), qty: 1 }],
      status: "collected",
      createdAt: ago(14 * DAY_MS + 30 * MINUTE_MS),
      collectedAt: ago(14 * DAY_MS),
      rating: 5,
    },

    /* ------------------- Dastarkhwan partner orders (po-*) ------------------- */
    // po-1 originally shared BB-4821 with ord-1; resolved to BB-4822.
    {
      id: "po-1",
      code: "BB-4822",
      customerId: DEMO_CUSTOMER.id,
      lines: [{ deal: deal("listing-biryani"), qty: 1 }],
      status: "reserved",
      createdAt: at(18, 42),
      payment: "Pay at pickup",
      partnerNote: "No raita, extra salan please.",
      customerPhone: partnerOrders[0].customerPhone,
    },
    {
      id: "po-2",
      code: "BB-4820",
      customerId: "ac-4",
      lines: [{ deal: deal("listing-bun-curry"), qty: 1 }],
      status: "reserved",
      createdAt: at(18, 38),
      payment: "Paid online",
      paymentDetail: "Card · Rs. 299",
      customerPhone: partnerOrders[1].customerPhone,
    },
    {
      id: "po-3",
      code: "BB-4818",
      customerId: "ac-2",
      lines: [{ deal: deal("listing-biryani"), qty: 2 }],
      status: "packing",
      createdAt: at(18, 21),
      payment: "Paid online",
      paymentDetail: "JazzCash · Rs. 998",
      partnerNote: "Extra green chutney if possible.",
      customerPhone: partnerOrders[2].customerPhone,
    },
    {
      id: "po-4",
      code: "BB-4815",
      customerId: "ac-5",
      lines: [{ deal: deal("listing-bun-curry"), qty: 1 }],
      status: "packing",
      createdAt: at(18, 5),
      payment: "Pay at pickup",
      customerPhone: partnerOrders[3].customerPhone,
    },
    {
      id: "po-5",
      code: "BB-4809",
      customerId: "ac-3",
      lines: [{ deal: deal("listing-biryani"), qty: 1 }],
      status: "ready",
      createdAt: at(17, 48),
      payment: "Paid online",
      paymentDetail: "Card · Rs. 499",
      customerPhone: partnerOrders[4].customerPhone,
    },
    {
      id: "po-6",
      code: "BB-4802",
      customerId: "ac-7",
      lines: [{ deal: deal("listing-bun-curry"), qty: 2 }],
      status: "ready",
      createdAt: at(17, 30),
      payment: "Pay at pickup",
      customerPhone: partnerOrders[5].customerPhone,
    },
    {
      id: "po-7",
      code: "BB-4796",
      customerId: "ac-6",
      lines: [{ deal: deal("listing-cake-box"), qty: 1 }],
      status: "collected",
      createdAt: at(17, 12),
      collectedAt: at(17, 25),
      payment: "Paid online",
      paymentDetail: "Card · Rs. 449",
      customerPhone: partnerOrders[6].customerPhone,
    },
    {
      id: "po-8",
      code: "BB-4788",
      customerId: "ac-9",
      lines: [{ deal: deal("listing-bun-curry"), qty: 1 }],
      status: "collected",
      createdAt: at(16, 55),
      collectedAt: at(17, 10),
      payment: "Paid online",
      paymentDetail: "Card · Rs. 299",
      customerPhone: partnerOrders[7].customerPhone,
    },
    {
      id: "po-9",
      code: "BB-4771",
      customerId: "ac-8",
      lines: [{ deal: deal("listing-biryani"), qty: 1 }],
      status: "cancelled",
      createdAt: at(16, 30),
      payment: "Pay at pickup",
      customerPhone: partnerOrders[8].customerPhone,
    },

    /* -------------------- Extra admin orders (ao-3 … ao-12) ------------------ */
    // ao-1/ao-2 mirrored po-1/po-2 and were intentionally skipped.
    {
      id: "ao-3",
      code: "BB-4819",
      customerId: "ac-2",
      lines: [{ deal: deal("khi-biryani-jumbo"), qty: 2 }],
      status: "packing",
      createdAt: at(18, 31),
      payment: "Paid online",
      paymentDetail: "Card · Rs. 998",
    },
    {
      id: "ao-4",
      code: "BB-4817",
      customerId: "ac-3",
      lines: [{ deal: deal("khi-pizza"), qty: 1 }],
      status: "ready",
      createdAt: at(18, 20),
      payment: "Paid online",
    },
    {
      id: "ao-5",
      code: "BB-4814",
      customerId: "ac-7",
      lines: [{ deal: deal("khi-seekh-tikka"), qty: 1 }],
      status: "ready",
      flagged: true,
      flagReason: "Food safety report — customer says seekh was undercooked.",
      createdAt: at(18, 2),
      payment: "Paid online",
    },
    {
      id: "ao-6",
      code: "BB-4811",
      customerId: "ac-6",
      lines: [{ deal: deal("khi-cake-box"), qty: 1 }],
      status: "collected",
      createdAt: at(17, 44),
      collectedAt: at(18, 5),
      payment: "Paid online",
    },
    {
      id: "ao-7",
      code: "BB-4808",
      customerId: "ac-5",
      lines: [{ deal: deal("khi-bun-curry"), qty: 2 }],
      status: "collected",
      createdAt: at(17, 30),
      collectedAt: at(17, 50),
      payment: "Pay at pickup",
    },
    {
      id: "ao-8",
      code: "BB-4805",
      customerId: "ac-8",
      lines: [{ deal: deal("khi-karahi-combo"), qty: 1 }],
      status: "cancelled",
      createdAt: at(17, 18),
      payment: "Pay at pickup",
    },
    {
      id: "ao-9",
      code: "BB-4801",
      customerId: "ac-9",
      lines: [{ deal: deal("khi-protein-bowl"), qty: 1 }],
      status: "ready",
      createdAt: at(17, 5),
      payment: "Paid online",
    },
    {
      id: "ao-10",
      code: "BB-4797",
      customerId: "ac-10",
      lines: [{ deal: deal("khi-sourdough"), qty: 1 }],
      status: "collected",
      createdAt: at(16, 48),
      collectedAt: at(17, 0),
      payment: "Pay at pickup",
    },
    {
      id: "ao-11",
      code: "BB-4793",
      customerId: "ac-11",
      lines: [{ deal: deal("khi-pizza"), qty: 1 }],
      status: "packing",
      createdAt: at(16, 33),
      payment: "Paid online",
    },
    {
      id: "ao-12",
      code: "BB-4789",
      customerId: "ac-12",
      lines: [{ deal: deal("khi-biryani-jumbo"), qty: 1 }],
      status: "collected",
      createdAt: at(16, 15),
      collectedAt: at(16, 40),
      payment: "Paid online",
    },
  ];

  return specs.map((spec) => {
    const items = spec.lines.map(({ deal: source, qty }) =>
      toOrderLine(source, qty),
    );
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
      customerId: spec.customerId,
      items,
      status: spec.status,
      subtotal,
      originalTotal,
      savings: originalTotal - subtotal,
      ...(spec.payment ? { payment: spec.payment } : {}),
      ...(spec.paymentDetail ? { paymentDetail: spec.paymentDetail } : {}),
      ...(spec.partnerNote ? { partnerNote: spec.partnerNote } : {}),
      ...(spec.flagged ? { flagged: true } : {}),
      ...(spec.flagReason ? { flagReason: spec.flagReason } : {}),
      ...(spec.customerPhone ? { customerPhone: spec.customerPhone } : {}),
      createdAt: spec.createdAt,
      updatedAt: spec.collectedAt ?? spec.createdAt,
      ...(spec.collectedAt ? { collectedAt: spec.collectedAt } : {}),
      ...(spec.rating !== undefined ? { rating: spec.rating } : {}),
    };
  });
}

/* -------------------------------------------------------------------------- */
/*                     Settlements / alerts / activity seeds                  */
/* -------------------------------------------------------------------------- */

const adminSettlementTiming: Record<
  string,
  { daysAgo: number; hour: number; minute: number }
> = {
  "st-1": { daysAgo: 0, hour: 11, minute: 2 },
  "st-2": { daysAgo: 0, hour: 11, minute: 5 },
  "st-3": { daysAgo: 0, hour: 11, minute: 6 },
  "st-4": { daysAgo: 0, hour: 11, minute: 8 },
  "st-5": { daysAgo: 0, hour: 11, minute: 9 },
  "st-6": { daysAgo: 0, hour: 11, minute: 10 },
  "st-7": { daysAgo: 1, hour: 11, minute: 4 },
  "st-8": { daysAgo: 1, hour: 11, minute: 7 },
  "st-9": { daysAgo: 1, hour: 11, minute: 11 },
  "st-10": { daysAgo: 3, hour: 11, minute: 3 },
};

const partnerPayoutTiming: Record<
  string,
  { daysAgo: number; hour: number; minute: number }
> = {
  "pay-1": { daysAgo: 0, hour: 11, minute: 2 },
  "pay-2": { daysAgo: 1, hour: 11, minute: 4 },
  "pay-3": { daysAgo: 2, hour: 11, minute: 1 },
  "pay-4": { daysAgo: 3, hour: 11, minute: 6 },
  "pay-5": { daysAgo: 4, hour: 11, minute: 3 },
};

function buildSettlementDocs(
  now: Date,
  restaurantByName: Map<string, RestaurantDoc>,
): SettlementDoc[] {
  const docs: SettlementDoc[] = [];

  for (const item of adminSettlements) {
    const timing = adminSettlementTiming[item.id] ?? {
      daysAgo: 0,
      hour: 11,
      minute: 0,
    };
    const requestedAt = karachiTodayAt(
      now,
      timing.hour,
      timing.minute,
      timing.daysAgo,
    );
    const partner = restaurantByName.get(item.partner);
    const partnerId = partner?._id ?? `partner-${item.id}`;
    docs.push({
      _id: item.id,
      partnerId,
      partnerName: item.partner,
      partnerInitials: item.partnerInitials,
      area: item.area,
      periodLabel: item.period,
      orders: item.orders,
      gross: item.gross,
      commission: item.commission,
      net: item.net,
      status: item.status,
      requestedAt,
      method: item.method,
      ...(item.reference ? { reference: item.reference } : {}),
      ...(item.note ? { note: item.note } : {}),
      createdAt: requestedAt,
      updatedAt: requestedAt,
    });
  }

  for (const payout of partnerPayouts) {
    const timing = partnerPayoutTiming[payout.id] ?? {
      daysAgo: 0,
      hour: 11,
      minute: 0,
    };
    const requestedAt = karachiTodayAt(
      now,
      timing.hour,
      timing.minute,
      timing.daysAgo,
    );
    docs.push({
      _id: payout.id,
      partnerId: "ap-13",
      partnerName: partnerWorkspace.name,
      partnerInitials: partnerWorkspace.initials,
      area: "Clifton",
      periodLabel: periodLabelFor(requestedAt, now),
      orders: payout.orders,
      gross: payout.gross,
      commission: payout.commission,
      net: payout.net,
      status: payout.status,
      requestedAt,
      method: payout.method,
      reference: payout.reference,
      createdAt: requestedAt,
      updatedAt: requestedAt,
    });
  }

  return docs;
}

const alertTimingMinutes: Record<string, number> = {
  "al-1": 12,
  "al-2": 24,
  "al-3": 41,
  "al-4": 60,
  "al-5": 120,
};

function buildAlertDocs(
  now: Date,
  restaurantByName: Map<string, RestaurantDoc>,
): AlertDoc[] {
  return adminAlerts.map((alert) => {
    const createdAt =
      alert.id === "al-6"
        ? karachiTodayAt(now, 9, 30, 1)
        : new Date(
            now.getTime() -
              (alertTimingMinutes[alert.id] ?? 60) * MINUTE_MS,
          );
    // The Dastarkhwan order that shared BB-4821 is now BB-4822.
    const isDastarkhwanCodeFix = alert.orderCode === "BB-4821";
    const orderCode = isDastarkhwanCodeFix ? "BB-4822" : alert.orderCode;
    const body = isDastarkhwanCodeFix
      ? alert.body.replaceAll("BB-4821", "BB-4822")
      : alert.body;
    const partner = alert.partner
      ? restaurantByName.get(alert.partner)
      : undefined;

    return {
      _id: alert.id,
      title: alert.title,
      body,
      category: alert.category,
      severity: alert.severity,
      status: alert.status,
      ...(alert.partner ? { partnerName: alert.partner } : {}),
      ...(partner ? { partnerId: partner._id } : {}),
      ...(orderCode ? { orderCode } : {}),
      ...(alert.assignee ? { assignee: alert.assignee } : {}),
      ...(alert.resolution ? { resolution: alert.resolution } : {}),
      createdAt,
      updatedAt: createdAt,
    };
  });
}

function buildNotificationDocs(now: Date): NotificationDoc[] {
  const docs: NotificationDoc[] = [];
  const adminTimes = [12, 60, 120];
  const partnerTimes = [2, 14, 26];

  adminNotifications.forEach((notification, index) => {
    docs.push({
      _id: notification.id,
      audience: "admin",
      title: notification.title,
      body: notification.body,
      tone: notification.tone,
      createdAt: new Date(
        now.getTime() - (adminTimes[index] ?? 60) * MINUTE_MS,
      ),
    });
  });

  partnerNotifications.forEach((notification, index) => {
    docs.push({
      _id: notification.id,
      audience: "restaurant",
      audienceId: "ap-13",
      // po-1 was re-coded from BB-4821 to BB-4822 to avoid the unique clash.
      title: notification.title.replace("BB-4821", "BB-4822"),
      body: notification.body.replace("BB-4821", "BB-4822"),
      tone: notification.tone,
      createdAt: new Date(
        now.getTime() - (partnerTimes[index] ?? 10) * MINUTE_MS,
      ),
    });
  });

  return docs;
}

const activityTimes: { hour: number; minute: number }[] = [
  { hour: 11, minute: 9 },
  { hour: 11, minute: 6 },
  { hour: 10, minute: 48 },
  { hour: 10, minute: 15 },
  { hour: 9, minute: 52 },
];

function buildActivityDocs(now: Date): ActivityDoc[] {
  return adminActivityLog.map((entry, index) => {
    const time = activityTimes[index] ?? { hour: 9, minute: 0 };
    return {
      _id: entry.id,
      actor: entry.actor,
      action: entry.action,
      tone: entry.tone,
      createdAt: karachiTodayAt(now, time.hour, time.minute),
    };
  });
}

/* -------------------------------------------------------------------------- */
/*                                 Seed runner                                */
/* -------------------------------------------------------------------------- */

export type SeedSummary = {
  reset: boolean;
  deals: number;
  newDeals: number;
  listings: number;
  newListings: number;
  users: number;
  newUsers: number;
  restaurants: number;
  newRestaurants: number;
  orders: number;
  newOrders: number;
  existingOrders: number;
  settlements: number;
  newSettlements: number;
  alerts: number;
  newAlerts: number;
  notifications: number;
  newNotifications: number;
  activity: number;
  newActivity: number;
};

/**
 * Loads the full Bachat Bites dataset into MongoDB: restaurant partners, real
 * user accounts (with hashed demo passwords), storefront deals, Dastarkhwan
 * listings, unified orders, settlements, alerts, activity and notifications.
 *
 * Idempotent: re-running without `reset` preserves live stock, order statuses,
 * account changes, admin actions and newsletter subscribers. `reset: true`
 * wipes the app's collections first so the database matches the seed exactly.
 */
export async function seedDatabase({
  reset = false,
}: { reset?: boolean } = {}): Promise<SeedSummary> {
  const db = await getDb();
  const now = new Date();

  if (reset) {
    await Promise.all([
      db.collection(COLLECTIONS.users).deleteMany({}),
      db.collection(COLLECTIONS.sessions).deleteMany({}),
      db.collection(COLLECTIONS.restaurants).deleteMany({}),
      db.collection(COLLECTIONS.deals).deleteMany({}),
      db.collection(COLLECTIONS.orders).deleteMany({}),
      db.collection(COLLECTIONS.settlements).deleteMany({}),
      db.collection(COLLECTIONS.alerts).deleteMany({}),
      db.collection(COLLECTIONS.activity).deleteMany({}),
      db.collection(COLLECTIONS.notifications).deleteMany({}),
      db.collection(COLLECTIONS.customers).deleteMany({}),
      db.collection(COLLECTIONS.newsletterSubscribers).deleteMany({}),
    ]);
  }

  /* ------------------------------ Restaurants ----------------------------- */

  const restaurantSeeds = buildRestaurantSeeds(now);
  const restaurantByName = new Map(
    restaurantSeeds.map((restaurant) => [restaurant.name, restaurant]),
  );
  const restaurantsCollection =
    db.collection<RestaurantDoc>(COLLECTIONS.restaurants);
  let newRestaurants = 0;

  for (const restaurant of restaurantSeeds) {
    const result = await restaurantsCollection.updateOne(
      { _id: restaurant._id },
      {
        $set: {
          name: restaurant.name,
          ownerName: restaurant.ownerName,
          area: restaurant.area,
          cuisine: restaurant.cuisine,
          initials: restaurant.initials,
          tint: restaurant.tint,
          rating: restaurant.rating,
          phone: restaurant.phone,
          email: restaurant.email,
          commissionRate: restaurant.commissionRate,
          updatedAt: now,
          ...(restaurant.ownerUserId
            ? { ownerUserId: restaurant.ownerUserId }
            : {}),
          ...(restaurant.description
            ? { description: restaurant.description }
            : {}),
          ...(restaurant.workspaceMeta
            ? { workspaceMeta: restaurant.workspaceMeta }
            : {}),
          ...(restaurant.nextPayoutLabel
            ? { nextPayoutLabel: restaurant.nextPayoutLabel }
            : {}),
          ...(restaurant.payoutAccount
            ? { payoutAccount: restaurant.payoutAccount }
            : {}),
        },
        $setOnInsert: {
          status: restaurant.status,
          joinedLabel: restaurant.joinedLabel,
          availableBalance: restaurant.availableBalance,
          pendingClearance: restaurant.pendingClearance,
          lifetimeRecovered: restaurant.lifetimeRecovered,
          createdAt: restaurant.createdAt,
          ...(restaurant.submittedLabel
            ? { submittedLabel: restaurant.submittedLabel }
            : {}),
          ...(restaurant.expectedBoxes !== undefined
            ? { expectedBoxes: restaurant.expectedBoxes }
            : {}),
          ...(restaurant.docs ? { docs: restaurant.docs } : {}),
          ...(restaurant.note ? { note: restaurant.note } : {}),
          ...(restaurant.historicalOrders !== undefined
            ? { historicalOrders: restaurant.historicalOrders }
            : {}),
          ...(restaurant.historicalGmv !== undefined
            ? { historicalGmv: restaurant.historicalGmv }
            : {}),
          ...(restaurant.historicalCommission !== undefined
            ? { historicalCommission: restaurant.historicalCommission }
            : {}),
        },
      },
      { upsert: true },
    );
    if (result.upsertedCount > 0) newRestaurants += 1;
  }

  /* --------------------------------- Users -------------------------------- */

  const userSeeds = buildUserSeeds(now);
  const usersCollection = db.collection<UserDoc>(COLLECTIONS.users);
  const existingUsers = await usersCollection
    .find(
      { _id: { $in: userSeeds.map((user) => user.id) } },
      { projection: { _id: 1, passwordHash: 1, passwordSalt: 1 } },
    )
    .toArray();
  const existingUserById = new Map(
    existingUsers.map((user) => [user._id, user]),
  );
  let newUsers = 0;

  for (const seed of userSeeds) {
    const existing = existingUserById.get(seed.id);
    const needsPassword =
      !existing || !existing.passwordHash || !existing.passwordSalt;
    const credentials = needsPassword
      ? hashPassword(DEMO_PASSWORD)
      : undefined;

    if (!existing) {
      const user: UserDoc = {
        _id: seed.id,
        role: seed.role,
        name: seed.name,
        email: seed.email,
        phone: seed.phone,
        area: seed.area,
        initials: seed.initials,
        tint: seed.tint,
        status: seed.status,
        ...(seed.customerStatus
          ? { customerStatus: seed.customerStatus }
          : {}),
        roleLabel: seed.roleLabel,
        ...(seed.restaurantId ? { restaurantId: seed.restaurantId } : {}),
        passwordHash: credentials!.hash,
        passwordSalt: credentials!.salt,
        joinedLabel: seed.joinedLabel,
        ...(seed.notes ? { notes: seed.notes } : {}),
        ...(seed.favouriteKitchen
          ? { favouriteKitchen: seed.favouriteKitchen }
          : {}),
        ...(seed.historicalOrders !== undefined
          ? { historicalOrders: seed.historicalOrders }
          : {}),
        ...(seed.historicalMeals !== undefined
          ? { historicalMeals: seed.historicalMeals }
          : {}),
        ...(seed.historicalSaved !== undefined
          ? { historicalSaved: seed.historicalSaved }
          : {}),
        ...(seed.role === "foodie" ? { walletCredit: 0 } : {}),
        createdAt: seed.createdAt,
        updatedAt: now,
      };
      await usersCollection.insertOne(user);
      newUsers += 1;
      continue;
    }

    await usersCollection.updateOne(
      { _id: seed.id },
      {
        $set: {
          role: seed.role,
          name: seed.name,
          email: seed.email,
          phone: seed.phone,
          area: seed.area,
          initials: seed.initials,
          tint: seed.tint,
          ...(seed.restaurantId ? { restaurantId: seed.restaurantId } : {}),
          ...(credentials
            ? {
                passwordHash: credentials.hash,
                passwordSalt: credentials.salt,
              }
            : {}),
          updatedAt: now,
        },
      },
    );
  }

  // Legacy mirror for older development tools; reads use `users` only.
  await db.collection<CustomerDoc>(COLLECTIONS.customers).updateOne(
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
      $setOnInsert: { createdAt: now },
    },
    { upsert: true },
  );

  /* --------------------------------- Deals -------------------------------- */

  const dealsCollection = db.collection<DealDoc>(COLLECTIONS.deals);
  const storefrontDealDocs = buildStorefrontDealDocs(now, restaurantByName);
  let newDeals = 0;

  for (const deal of storefrontDealDocs) {
    const result = await dealsCollection.updateOne(
      { _id: deal._id },
      {
        $set: {
          title: deal.title,
          restaurant: deal.restaurant,
          restaurantId: deal.restaurantId,
          cuisine: deal.cuisine,
          area: deal.area,
          image: deal.image,
          imageAlt: deal.imageAlt,
          rating: deal.rating,
          reviews: deal.reviews,
          distanceKm: deal.distanceKm,
          price: deal.price,
          originalPrice: deal.originalPrice,
          unitsTotal: deal.unitsTotal,
          pickup: deal.pickup,
          description: deal.description,
          sortOrder: deal.sortOrder,
          updatedAt: now,
          ...(deal.badge !== undefined ? { badge: deal.badge } : {}),
        },
        ...(deal.badge === undefined ? { $unset: { badge: "" } } : {}),
        $setOnInsert: {
          unitsLeft: deal.unitsLeft,
          active: deal.active,
          listingStatus: deal.listingStatus,
          createdAt: now,
        },
      },
      { upsert: true },
    );
    if (result.upsertedCount > 0) newDeals += 1;
  }

  const partnerListingDocs = buildPartnerListingDocs(now);
  let newListings = 0;

  for (const listing of partnerListingDocs) {
    const { _id, ...fields } = listing;
    const result = await dealsCollection.updateOne(
      { _id },
      { $setOnInsert: fields },
      { upsert: true },
    );
    if (result.upsertedCount > 0) newListings += 1;
  }

  /* -------------------------------- Orders -------------------------------- */

  const ordersCollection = db.collection<OrderDoc>(COLLECTIONS.orders);
  const seededOrders = buildSeedOrders(
    now,
    storefrontDealDocs,
    partnerListingDocs,
  );
  let newOrders = 0;

  for (const order of seededOrders) {
    const { _id, ...fields } = order;
    const result = await ordersCollection.updateOne(
      { _id },
      { $setOnInsert: fields },
      { upsert: true },
    );
    if (result.upsertedCount > 0) newOrders += 1;
  }

  /* ------------------------------ Settlements ----------------------------- */

  const settlementsCollection =
    db.collection<SettlementDoc>(COLLECTIONS.settlements);
  const seededSettlements = buildSettlementDocs(now, restaurantByName);
  let newSettlements = 0;

  for (const settlement of seededSettlements) {
    const { _id, ...fields } = settlement;
    const result = await settlementsCollection.updateOne(
      { _id },
      { $setOnInsert: fields },
      { upsert: true },
    );
    if (result.upsertedCount > 0) newSettlements += 1;
  }

  /* -------------------------------- Alerts -------------------------------- */

  const alertsCollection = db.collection<AlertDoc>(COLLECTIONS.alerts);
  const seededAlerts = buildAlertDocs(now, restaurantByName);
  let newAlerts = 0;

  for (const alert of seededAlerts) {
    const { _id, ...fields } = alert;
    const result = await alertsCollection.updateOne(
      { _id },
      { $setOnInsert: fields },
      { upsert: true },
    );
    if (result.upsertedCount > 0) newAlerts += 1;
  }

  /* ----------------------------- Notifications ---------------------------- */

  const notificationsCollection =
    db.collection<NotificationDoc>(COLLECTIONS.notifications);
  const seededNotifications = buildNotificationDocs(now);
  let newNotifications = 0;

  for (const notification of seededNotifications) {
    const { _id, ...fields } = notification;
    const result = await notificationsCollection.updateOne(
      { _id },
      { $setOnInsert: fields },
      { upsert: true },
    );
    if (result.upsertedCount > 0) newNotifications += 1;
  }

  /* ------------------------------- Activity ------------------------------- */

  const activityCollection = db.collection<ActivityDoc>(COLLECTIONS.activity);
  const seededActivity = buildActivityDocs(now);
  let newActivity = 0;

  for (const entry of seededActivity) {
    const { _id, ...fields } = entry;
    const result = await activityCollection.updateOne(
      { _id },
      { $setOnInsert: fields },
      { upsert: true },
    );
    if (result.upsertedCount > 0) newActivity += 1;
  }

  return {
    reset,
    deals: storefrontDealDocs.length,
    newDeals,
    listings: partnerListingDocs.length,
    newListings,
    users: userSeeds.length,
    newUsers,
    restaurants: restaurantSeeds.length,
    newRestaurants,
    orders: seededOrders.length,
    newOrders,
    existingOrders: seededOrders.length - newOrders,
    settlements: seededSettlements.length,
    newSettlements,
    alerts: seededAlerts.length,
    newAlerts,
    notifications: seededNotifications.length,
    newNotifications,
    activity: seededActivity.length,
    newActivity,
  };
}
