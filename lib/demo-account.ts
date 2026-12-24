/**
 * Seeded demo identities used by authentication, the seed CLI and login hints.
 * These are real MongoDB user documents backed by password hashes in
 * `lib/seed.ts`; nothing here bypasses auth.
 */
export const DEMO_PASSWORD = "Bachat123";

export const DEMO_CUSTOMER = {
  id: "demo-customer",
  name: "Ayesha Khan",
  initials: "AK",
  email: "ayesha@bachatbites.pk",
  area: "Clifton, Karachi",
  roleLabel: "Foodie · Clifton, Karachi",
} as const;

export const DEMO_ACCOUNTS = {
  foodie: {
    role: "foodie",
    label: "Foodie",
    name: DEMO_CUSTOMER.name,
    email: DEMO_CUSTOMER.email,
    password: DEMO_PASSWORD,
    description: "Rescue boxes, track pickups and rate completed orders.",
  },
  restaurant: {
    role: "restaurant",
    label: "Restaurant partner",
    name: "Usman Tariq",
    email: "usman@dastarkhwan.pk",
    password: DEMO_PASSWORD,
    description: "Manage Dastarkhwan Foods listings, orders and payouts.",
  },
  admin: {
    role: "admin",
    label: "Admin",
    name: "Ayesha Siddiqui",
    email: "admin@bachatbites.pk",
    password: DEMO_PASSWORD,
    description: "Review partners, orders, settlements and safety alerts.",
  },
} as const;
