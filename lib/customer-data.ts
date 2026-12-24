export type ActiveOrderStatus = "reserved" | "packing" | "ready";

export type ActiveOrder = {
  id: string;
  code: string;
  dealId: string;
  qty: number;
  status: ActiveOrderStatus;
  window: string;
  placedAt: string;
  note?: string;
};

export type PastOrder = {
  id: string;
  code: string;
  dealId: string;
  qty: number;
  collectedOn: string;
  rating?: number;
};

export const activeOrders: ActiveOrder[] = [
  {
    id: "ord-1",
    code: "BB-4821",
    dealId: "khi-biryani-jumbo",
    qty: 1,
    status: "ready",
    window: "9:00 – 11:00 PM",
    placedAt: "Today · 6:42 PM",
    note: "The kitchen has packed your box — head over whenever you’re ready.",
  },
  {
    id: "ord-2",
    code: "BB-4790",
    dealId: "khi-pizza",
    qty: 1,
    status: "packing",
    window: "8:00 – 10:00 PM",
    placedAt: "Today · 6:15 PM",
    note: "Slice Squad is firing your pizza fresh. It’ll be boxed in about 15 minutes.",
  },
  {
    id: "ord-3",
    code: "BB-4762",
    dealId: "khi-cake-box",
    qty: 2,
    status: "reserved",
    window: "6:00 – 9:00 PM",
    placedAt: "Today · 5:30 PM",
    note: "Reserved — Bake House 21 will start packing closer to your pickup window.",
  },
];

export const pastOrders: PastOrder[] = [
  {
    id: "past-1",
    code: "BB-4512",
    dealId: "khi-seekh-tikka",
    qty: 1,
    collectedOn: "Last Saturday · 10:05 PM",
    rating: 5,
  },
  {
    id: "past-2",
    code: "BB-4488",
    dealId: "khi-karahi-combo",
    qty: 1,
    collectedOn: "Last Thursday · 9:12 PM",
    rating: 4,
  },
  {
    id: "past-3",
    code: "BB-4403",
    dealId: "khi-sourdough",
    qty: 2,
    collectedOn: "Last Tuesday · 7:20 PM",
  },
  {
    id: "past-4",
    code: "BB-4310",
    dealId: "khi-bun-curry",
    qty: 1,
    collectedOn: "2 weeks ago · 8:10 PM",
    rating: 5,
  },
];

export const favouriteKitchens = [
  {
    name: "Biryani Bazaar",
    area: "Bahadurabad",
    cuisine: "Desi",
    initials: "BB",
    tint: "bg-saffron",
    pickups: 5,
    rating: 4.8,
  },
  {
    name: "Bake House 21",
    area: "DHA Phase 6",
    cuisine: "Bakery",
    initials: "BH",
    tint: "bg-chili-soft",
    pickups: 3,
    rating: 4.9,
  },
  {
    name: "Grill Point",
    area: "North Nazimabad",
    cuisine: "BBQ",
    initials: "GP",
    tint: "bg-leaf-tint",
    pickups: 2,
    rating: 4.7,
  },
];

export const customerImpact = [
  { label: "Meals rescued", value: "14", note: "since you joined" },
  { label: "Saved so far", value: "Rs. 9,450", note: "vs. menu prices" },
  { label: "CO₂e avoided", value: "18.4 kg", note: "roughly 1 tree-month" },
  { label: "Kitchens tried", value: "6", note: "across Karachi" },
];
