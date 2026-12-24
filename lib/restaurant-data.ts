import { unsplashPhoto } from "@/lib/data";

export type ListingStatus = "live" | "sold_out" | "paused" | "scheduled";

export type PartnerListing = {
  id: string;
  title: string;
  cuisine: string;
  description: string;
  image: string;
  imageAlt: string;
  price: number;
  originalPrice: number;
  unitsTotal: number;
  unitsLeft: number;
  pickup: string;
  status: ListingStatus;
};

export type PartnerOrderStatus =
  | "new"
  | "preparing"
  | "ready"
  | "collected"
  | "cancelled";

export type PartnerOrder = {
  id: string;
  code: string;
  customer: string;
  customerInitials: string;
  customerTint: "saffron" | "leaf" | "chili" | "cream";
  customerPhone: string;
  listingId: string;
  qty: number;
  amount?: number;
  pickup: string;
  placedAt: string;
  status: PartnerOrderStatus;
  payment: "Pay at pickup" | "Paid online";
  paymentDetail?: string;
  note?: string;
};

export type PartnerPayout = {
  id: string;
  date: string;
  orders: number;
  gross: number;
  commission: number;
  net: number;
  status: "paid" | "processing" | "on_hold";
  reference: string;
  method: string;
};

export type PartnerWorkspace = {
  name: string;
  meta: string;
  initials: string;
  status: "live" | "pending" | "suspended";
  user: {
    name: string;
    role: string;
    initials: string;
  };
  commissionRate: number;
  availableBalance: number;
  pendingClearance: number;
  lifetimeRecovered: number;
  nextPayout: string;
  payoutAccount: {
    bank: string;
    title: string;
    last4: string;
    iban: string;
    schedule: string;
  };
};

export const partnerWorkspace: PartnerWorkspace = {
  name: "Dastarkhwan Foods",
  meta: "Clifton, Karachi · 2 branches",
  initials: "DF",
  status: "live",
  user: {
    name: "Usman Tariq",
    role: "Owner · Managing partner",
    initials: "UT",
  },
  commissionRate: 0.15,
  availableBalance: 12600,
  pendingClearance: 8450,
  lifetimeRecovered: 184200,
  nextPayout: "Tomorrow · 11:00 AM",
  payoutAccount: {
    bank: "Meezan Bank",
    title: "Dastarkhwan Foods (Pvt) Ltd",
    last4: "4821",
    iban: "PK36 MEZN 0001 2345 6789 0123",
    schedule: "Daily · next working day",
  },
};

export const partnerListings: PartnerListing[] = [
  {
    id: "listing-biryani",
    title: "Chicken Biryani Jumbo Box",
    cuisine: "Desi",
    description:
      "Aromatic Sindhi-style chicken biryani with raita and salan. Serves 1–2.",
    image: unsplashPhoto("1631515243349-e0cb75fb8d3a", 400),
    imageAlt: "A bowl of chicken biryani topped with a chicken leg piece",
    price: 499,
    originalPrice: 1200,
    unitsTotal: 16,
    unitsLeft: 5,
    pickup: "9:00 – 11:00 PM",
    status: "live",
  },
  {
    id: "listing-naan-karahi",
    title: "Naan, Karahi & Samosa Combo",
    cuisine: "Desi",
    description: "Chicken karahi, two fresh naan and crispy samosas.",
    image: unsplashPhoto("1613292443284-8d10ef9383fe", 400),
    imageAlt: "Fresh naan with curry and crispy samosas on a steel plate",
    price: 349,
    originalPrice: 800,
    unitsTotal: 12,
    unitsLeft: 0,
    pickup: "8:30 – 10:30 PM",
    status: "sold_out",
  },
  {
    id: "listing-bun-curry",
    title: "Bun & Curry Combo",
    cuisine: "Fast Food",
    description: "Soft bun sliders with spicy curry and chatpata chutney.",
    image: unsplashPhoto("1606491956689-2ea866880c84", 400),
    imageAlt: "Soft toasted bun sliders served with spicy curry and lemon",
    price: 299,
    originalPrice: 650,
    unitsTotal: 14,
    unitsLeft: 3,
    pickup: "7:00 – 9:00 PM",
    status: "live",
  },
  {
    id: "listing-cake-box",
    title: "Midnight Cake Box",
    cuisine: "Bakery",
    description: "Chocolate fudge cake slices with brownies — perfect for dessert.",
    image: unsplashPhoto("1578985545062-69928b1d9587", 400),
    imageAlt: "Chocolate fudge cake with piped chocolate frosting",
    price: 449,
    originalPrice: 1100,
    unitsTotal: 9,
    unitsLeft: 3,
    pickup: "6:00 – 9:00 PM",
    status: "live",
  },
  {
    id: "listing-seekh-tikka",
    title: "Seekh & Tikka Platter",
    cuisine: "BBQ",
    description: "Charcoal-grilled seekh, tikka and malai boti with puri paratha.",
    image: unsplashPhoto("1555939594-58d7cb561ad1", 400),
    imageAlt: "Mixed grill platter with seekh kebabs and chicken tikka",
    price: 849,
    originalPrice: 1950,
    unitsTotal: 10,
    unitsLeft: 10,
    pickup: "9:30 – 11:30 PM",
    status: "scheduled",
  },
  {
    id: "listing-sourdough",
    title: "Sourdough & Pastry Bundle",
    cuisine: "Bakery",
    description: "Fresh sourdough loaves and butter pastries from today's bake.",
    image: unsplashPhoto("1509440159596-0249088772ff", 400),
    imageAlt: "Freshly baked artisan sourdough loaves with wheat stalks",
    price: 349,
    originalPrice: 850,
    unitsTotal: 9,
    unitsLeft: 6,
    pickup: "6:00 – 8:00 PM",
    status: "paused",
  },
];

export const partnerOrders: PartnerOrder[] = [
  {
    id: "po-1",
    code: "BB-4821",
    customer: "Ayesha Khan",
    customerInitials: "AK",
    customerTint: "saffron",
    customerPhone: "0300 1234567",
    listingId: "listing-biryani",
    qty: 1,
    pickup: "9:00 – 11:00 PM",
    placedAt: "Today · 6:42 PM",
    status: "new",
    payment: "Pay at pickup",
    note: "No raita, extra salan please.",
  },
  {
    id: "po-2",
    code: "BB-4820",
    customer: "Hamza Raza",
    customerInitials: "HR",
    customerTint: "leaf",
    customerPhone: "0321 9876543",
    listingId: "listing-bun-curry",
    qty: 1,
    pickup: "7:00 – 9:00 PM",
    placedAt: "Today · 6:38 PM",
    status: "new",
    payment: "Paid online",
    paymentDetail: "Card · Rs. 299",
  },
  {
    id: "po-3",
    code: "BB-4818",
    customer: "Zainab Siddiqui",
    customerInitials: "ZS",
    customerTint: "chili",
    customerPhone: "0333 5550192",
    listingId: "listing-biryani",
    qty: 2,
    pickup: "9:00 – 11:00 PM",
    placedAt: "Today · 6:21 PM",
    status: "preparing",
    payment: "Paid online",
    paymentDetail: "JazzCash · Rs. 998",
    note: "Extra green chutney if possible.",
  },
  {
    id: "po-4",
    code: "BB-4815",
    customer: "Bilal Ahmed",
    customerInitials: "BA",
    customerTint: "cream",
    customerPhone: "0301 4448821",
    listingId: "listing-bun-curry",
    qty: 1,
    pickup: "7:00 – 9:00 PM",
    placedAt: "Today · 6:05 PM",
    status: "preparing",
    payment: "Pay at pickup",
  },
  {
    id: "po-5",
    code: "BB-4809",
    customer: "Fatima Noor",
    customerInitials: "FN",
    customerTint: "saffron",
    customerPhone: "0345 2227788",
    listingId: "listing-biryani",
    qty: 1,
    pickup: "9:00 – 11:00 PM",
    placedAt: "Today · 5:48 PM",
    status: "ready",
    payment: "Paid online",
    paymentDetail: "Card · Rs. 499",
  },
  {
    id: "po-6",
    code: "BB-4802",
    customer: "Ali Raza",
    customerInitials: "AR",
    customerTint: "leaf",
    customerPhone: "0312 6663094",
    listingId: "listing-bun-curry",
    qty: 2,
    pickup: "7:00 – 9:00 PM",
    placedAt: "Today · 5:30 PM",
    status: "ready",
    payment: "Pay at pickup",
  },
  {
    id: "po-7",
    code: "BB-4796",
    customer: "Sana Malik",
    customerInitials: "SM",
    customerTint: "chili",
    customerPhone: "0308 1119930",
    listingId: "listing-cake-box",
    qty: 1,
    pickup: "6:00 – 9:00 PM",
    placedAt: "Today · 5:12 PM",
    status: "collected",
    payment: "Paid online",
    paymentDetail: "Card · Rs. 449",
  },
  {
    id: "po-8",
    code: "BB-4788",
    customer: "Usman Sheikh",
    customerInitials: "US",
    customerTint: "cream",
    customerPhone: "0300 7774455",
    listingId: "listing-bun-curry",
    qty: 1,
    pickup: "7:00 – 9:00 PM",
    placedAt: "Today · 4:55 PM",
    status: "collected",
    payment: "Paid online",
    paymentDetail: "Card · Rs. 299",
  },
  {
    id: "po-9",
    code: "BB-4771",
    customer: "Hira Tariq",
    customerInitials: "HT",
    customerTint: "saffron",
    customerPhone: "0322 3330055",
    listingId: "listing-biryani",
    qty: 1,
    pickup: "9:00 – 11:00 PM",
    placedAt: "Today · 4:30 PM",
    status: "cancelled",
    payment: "Pay at pickup",
  },
];

export const partnerPayouts: PartnerPayout[] = [
  {
    id: "pay-1",
    date: "Today · 11:02 AM",
    orders: 11,
    gross: 4790,
    commission: 718,
    net: 4072,
    status: "paid",
    reference: "MEZN-884120",
    method: "Meezan Bank •••• 4821",
  },
  {
    id: "pay-2",
    date: "Yesterday · 11:04 AM",
    orders: 18,
    gross: 7860,
    commission: 1179,
    net: 6681,
    status: "paid",
    reference: "MEZN-883904",
    method: "Meezan Bank •••• 4821",
  },
  {
    id: "pay-3",
    date: "23 Dec · 11:01 AM",
    orders: 14,
    gross: 6240,
    commission: 936,
    net: 5304,
    status: "paid",
    reference: "MEZN-883677",
    method: "Meezan Bank •••• 4821",
  },
  {
    id: "pay-4",
    date: "22 Dec · 11:06 AM",
    orders: 9,
    gross: 3990,
    commission: 598,
    net: 3392,
    status: "paid",
    reference: "MEZN-883410",
    method: "Meezan Bank •••• 4821",
  },
  {
    id: "pay-5",
    date: "21 Dec · 11:03 AM",
    orders: 16,
    gross: 6980,
    commission: 1047,
    net: 5933,
    status: "paid",
    reference: "MEZN-883155",
    method: "Meezan Bank •••• 4821",
  },
];

export type WeeklyBar = { day: string; value: number; amount: number };

export const partnerWeeklyBars: WeeklyBar[] = [
  { day: "M", value: 36, amount: 6200 },
  { day: "T", value: 54, amount: 8100 },
  { day: "W", value: 42, amount: 7100 },
  { day: "T", value: 68, amount: 11200 },
  { day: "F", value: 58, amount: 9600 },
  { day: "S", value: 88, amount: 18400 },
  { day: "S", value: 72, amount: 13600 },
];

export type PartnerNotification = {
  id: string;
  title: string;
  body: string;
  time: string;
  tone: "info" | "good" | "warn";
};

export const partnerNotifications: PartnerNotification[] = [
  {
    id: "pn-1",
    title: "New order · BB-4821",
    body: "Ayesha Khan reserved 1 × Chicken Biryani Jumbo Box for 9:00 PM pickup.",
    time: "2 min ago",
    tone: "info" as const,
  },
  {
    id: "pn-2",
    title: "Order ready for pickup",
    body: "Fatima Noor’s box is packed and waiting at the counter.",
    time: "14 min ago",
    tone: "good" as const,
  },
  {
    id: "pn-3",
    title: "Only 3 Bun & Curry boxes left",
    body: "11 of 14 sold — add a few more so you don’t sell out early.",
    time: "26 min ago",
    tone: "warn" as const,
  },
];
