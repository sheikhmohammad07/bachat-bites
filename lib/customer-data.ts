/**
 * Static "saved kitchens" shortcuts for the orders page. Order history, impact
 * and the customer profile now come from MongoDB via `lib/server/*`.
 */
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
