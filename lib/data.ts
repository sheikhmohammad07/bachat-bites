export const cities = ["Lahore", "Karachi", "Islamabad"] as const;
export type City = (typeof cities)[number];

export const categories = [
  "All",
  "Desi",
  "BBQ",
  "Fast Food",
  "Bakery",
  "Healthy",
] as const;
export type Category = (typeof categories)[number];
export type Cuisine = Exclude<Category, "All">;

export type Deal = {
  id: string;
  title: string;
  restaurant: string;
  cuisine: Cuisine;
  city: City;
  area: string;
  image: string;
  imageAlt: string;
  rating: number;
  reviews: number;
  distanceKm: number;
  price: number;
  originalPrice: number;
  unitsLeft: number;
  unitsTotal: number;
  pickup: string;
  description: string;
  badge?: string;
};

export function unsplashPhoto(id: string, w = 1000) {
  return `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;
}

export function formatRs(amount: number) {
  return amount.toLocaleString("en-US");
}

const PHOTO = {
  biryani: "1631515243349-e0cb75fb8d3a",
  grill: "1555939594-58d7cb561ad1",
  burger: "1568901346375-23c9450c58cd",
  croissant: "1555507036-ab1f4038808a",
  cake: "1578985545062-69928b1d9587",
  bread: "1509440159596-0249088772ff",
  naan: "1613292443284-8d10ef9383fe",
  pizza: "1565299624946-b28f40a0ae38",
  bunCurry: "1606491956689-2ea866880c84",
  salad: "1546069901-ba9599a7e63c",
  steak: "1600891964092-4316c288032e",
  pancakes: "1567620905732-2d1ec7ab7445",
} as const;

export const deals: Deal[] = [
  // ---------------- Lahore ----------------
  {
    id: "lhr-dawat-box",
    title: "Family Dawat Box",
    restaurant: "Dastarkhwan Foods",
    cuisine: "Desi",
    city: "Lahore",
    area: "Gulberg III",
    image: unsplashPhoto(PHOTO.biryani, 900),
    imageAlt: "A bowl of chicken biryani topped with a chicken leg piece and coriander",
    rating: 4.9,
    reviews: 312,
    distanceKm: 1.2,
    price: 549,
    originalPrice: 1350,
    unitsLeft: 4,
    unitsTotal: 12,
    pickup: "8:00 – 10:00 PM",
    description: "Chicken biryani, salan, raita & salad — a full dawat in one box.",
    badge: "Top pick",
  },
  {
    id: "lhr-grill-platter",
    title: "Mixed Grill Platter",
    restaurant: "Tandoor 47",
    cuisine: "BBQ",
    city: "Lahore",
    area: "DHA Phase 3",
    image: unsplashPhoto(PHOTO.grill, 900),
    imageAlt: "Mixed grill platter with seekh kebabs, chicken tikka, lamb chops and grilled vegetables",
    rating: 4.8,
    reviews: 187,
    distanceKm: 2.4,
    price: 899,
    originalPrice: 2100,
    unitsLeft: 3,
    unitsTotal: 10,
    pickup: "9:00 – 11:00 PM",
    description: "Seekh kebab, chicken tikka, malai boti, naan & chutney.",
    badge: "Chef's special",
  },
  {
    id: "lhr-smash-box",
    title: "Double Smash Surprise",
    restaurant: "Bun & Run",
    cuisine: "Fast Food",
    city: "Lahore",
    area: "Johar Town",
    image: unsplashPhoto(PHOTO.burger, 900),
    imageAlt: "A tall double beef smash burger with melted cheese and house sauce",
    rating: 4.7,
    reviews: 421,
    distanceKm: 0.8,
    price: 449,
    originalPrice: 1050,
    unitsLeft: 6,
    unitsTotal: 15,
    pickup: "7:30 – 9:30 PM",
    description: "Two smash burgers, loaded fries and a cola — packed hot.",
  },
  {
    id: "lhr-bakers-dozen",
    title: "Baker's Dozen Box",
    restaurant: "Sheherzad Bakes",
    cuisine: "Bakery",
    city: "Lahore",
    area: "Model Town",
    image: unsplashPhoto(PHOTO.croissant, 900),
    imageAlt: "Butter croissants dusted with icing sugar on a dark slate board",
    rating: 4.9,
    reviews: 96,
    distanceKm: 3.1,
    price: 399,
    originalPrice: 1000,
    unitsLeft: 2,
    unitsTotal: 8,
    pickup: "6:00 – 8:00 PM",
    description: "A dozen croissants & danishes from this morning's bake.",
    badge: "Sells out fast",
  },
  {
    id: "lhr-karahi-combo",
    title: "Naan, Karahi & Samosa Combo",
    restaurant: "Dhaba Deluxe",
    cuisine: "Desi",
    city: "Lahore",
    area: "Liberty",
    image: unsplashPhoto(PHOTO.naan, 900),
    imageAlt: "Fresh naan with curry and crispy samosas on a steel plate",
    rating: 4.6,
    reviews: 154,
    distanceKm: 1.9,
    price: 349,
    originalPrice: 800,
    unitsLeft: 5,
    unitsTotal: 12,
    pickup: "8:30 – 10:30 PM",
    description: "Chicken karahi, two fresh naan and crispy samosas.",
  },
  {
    id: "lhr-tikka-pizza",
    title: "Chicken Tikka Pizza",
    restaurant: "Crust & Co.",
    cuisine: "Fast Food",
    city: "Lahore",
    area: "Askari X",
    image: unsplashPhoto(PHOTO.pizza, 900),
    imageAlt: "Sliced chicken tikka pizza with onions and coriander on a wooden board",
    rating: 4.7,
    reviews: 233,
    distanceKm: 3.6,
    price: 599,
    originalPrice: 1450,
    unitsLeft: 7,
    unitsTotal: 14,
    pickup: "9:00 – 10:30 PM",
    description: "Large tikka pizza with extra cheese — straight from the oven.",
  },

  // ---------------- Karachi ----------------
  {
    id: "khi-biryani-jumbo",
    title: "Chicken Biryani Jumbo Box",
    restaurant: "Biryani Bazaar",
    cuisine: "Desi",
    city: "Karachi",
    area: "Bahadurabad",
    image: unsplashPhoto(PHOTO.biryani, 900),
    imageAlt: "A bowl of chicken biryani topped with a chicken leg piece and coriander",
    rating: 4.8,
    reviews: 512,
    distanceKm: 2.1,
    price: 499,
    originalPrice: 1200,
    unitsLeft: 5,
    unitsTotal: 16,
    pickup: "9:00 – 11:00 PM",
    description: "Aromatic Sindhi-style chicken biryani with raita and salan.",
    badge: "Top pick",
  },
  {
    id: "khi-bun-curry",
    title: "Bun & Curry Combo",
    restaurant: "Bun Kebab Co.",
    cuisine: "Fast Food",
    city: "Karachi",
    area: "Clifton",
    image: unsplashPhoto(PHOTO.bunCurry, 900),
    imageAlt: "Soft toasted bun sliders served with spicy curry and lemon",
    rating: 4.6,
    reviews: 208,
    distanceKm: 1.5,
    price: 299,
    originalPrice: 650,
    unitsLeft: 8,
    unitsTotal: 14,
    pickup: "7:00 – 9:00 PM",
    description: "Soft bun sliders with spicy curry and chatpata chutney.",
  },
  {
    id: "khi-pizza",
    title: "Chicken Tikka Pizza",
    restaurant: "Slice Squad",
    cuisine: "Fast Food",
    city: "Karachi",
    area: "Gulshan-e-Iqbal",
    image: unsplashPhoto(PHOTO.pizza, 900),
    imageAlt: "Sliced chicken tikka pizza with onions and coriander on a wooden board",
    rating: 4.7,
    reviews: 341,
    distanceKm: 3.2,
    price: 599,
    originalPrice: 1450,
    unitsLeft: 4,
    unitsTotal: 12,
    pickup: "8:00 – 10:00 PM",
    description: "Large chicken tikka pizza with mint dip — oven fresh.",
  },
  {
    id: "khi-cake-box",
    title: "Midnight Cake Box",
    restaurant: "Bake House 21",
    cuisine: "Bakery",
    city: "Karachi",
    area: "DHA Phase 6",
    image: unsplashPhoto(PHOTO.cake, 900),
    imageAlt: "Chocolate fudge cake with piped chocolate frosting and dripping ganache",
    rating: 4.9,
    reviews: 128,
    distanceKm: 2.8,
    price: 449,
    originalPrice: 1100,
    unitsLeft: 3,
    unitsTotal: 9,
    pickup: "6:00 – 9:00 PM",
    description: "Chocolate fudge cake slices with brownies — perfect for dessert.",
    badge: "New",
  },
  {
    id: "khi-protein-bowl",
    title: "Protein Power Bowl",
    restaurant: "Salad Wala",
    cuisine: "Healthy",
    city: "Karachi",
    area: "Zamzama",
    image: unsplashPhoto(PHOTO.salad, 900),
    imageAlt: "A colourful bowl of grilled chicken, egg, corn, olives and fresh greens",
    rating: 4.8,
    reviews: 86,
    distanceKm: 1.8,
    price: 399,
    originalPrice: 900,
    unitsLeft: 6,
    unitsTotal: 10,
    pickup: "1:00 – 3:00 PM",
    description: "Grilled chicken, egg, corn, olives and greens with lemon dressing.",
  },
  {
    id: "khi-seekh-tikka",
    title: "Seekh & Tikka Platter",
    restaurant: "Grill Point",
    cuisine: "BBQ",
    city: "Karachi",
    area: "North Nazimabad",
    image: unsplashPhoto(PHOTO.grill, 900),
    imageAlt: "Mixed grill platter with seekh kebabs, chicken tikka, lamb chops and grilled vegetables",
    rating: 4.7,
    reviews: 176,
    distanceKm: 4.0,
    price: 849,
    originalPrice: 1950,
    unitsLeft: 2,
    unitsTotal: 10,
    pickup: "9:30 – 11:30 PM",
    description: "Charcoal-grilled seekh, tikka and malai boti with puri paratha.",
    badge: "Sells out fast",
  },

  // ---------------- Islamabad ----------------
  {
    id: "isb-margalla-platter",
    title: "Margalla Mixed Grill",
    restaurant: "Margalla Grill",
    cuisine: "BBQ",
    city: "Islamabad",
    area: "F-7 Markaz",
    image: unsplashPhoto(PHOTO.grill, 900),
    imageAlt: "Mixed grill platter with seekh kebabs, chicken tikka, lamb chops and grilled vegetables",
    rating: 4.9,
    reviews: 264,
    distanceKm: 2.0,
    price: 949,
    originalPrice: 2200,
    unitsLeft: 4,
    unitsTotal: 12,
    pickup: "9:00 – 11:00 PM",
    description: "Lamb chops, tikka, seekh and grilled veggies with naan.",
    badge: "Top pick",
  },
  {
    id: "isb-pancake-brunch",
    title: "Pancake & Chai Brunch",
    restaurant: "Chai Chaska",
    cuisine: "Bakery",
    city: "Islamabad",
    area: "F-6 Super Market",
    image: unsplashPhoto(PHOTO.pancakes, 900),
    imageAlt: "A tall stack of fluffy pancakes with maple syrup being poured on top",
    rating: 4.7,
    reviews: 119,
    distanceKm: 1.4,
    price: 349,
    originalPrice: 800,
    unitsLeft: 5,
    unitsTotal: 10,
    pickup: "10:00 AM – 12:00 PM",
    description: "Fluffy pancake stack, maple syrup and a hot cup of doodh patti.",
  },
  {
    id: "isb-haveli-combo",
    title: "Naan, Salan & Samosa Combo",
    restaurant: "Haveli Kitchen",
    cuisine: "Desi",
    city: "Islamabad",
    area: "G-11 Markaz",
    image: unsplashPhoto(PHOTO.naan, 900),
    imageAlt: "Fresh naan with curry and crispy samosas on a steel plate",
    rating: 4.6,
    reviews: 142,
    distanceKm: 3.3,
    price: 329,
    originalPrice: 750,
    unitsLeft: 7,
    unitsTotal: 14,
    pickup: "8:00 – 10:00 PM",
    description: "Homestyle salan, two tandoori naan and two samosas.",
  },
  {
    id: "isb-steak-box",
    title: "Steak & Fries Rescue Box",
    restaurant: "Blue Area Bistro",
    cuisine: "Fast Food",
    city: "Islamabad",
    area: "Blue Area",
    image: unsplashPhoto(PHOTO.steak, 900),
    imageAlt: "Grilled steak served with hand-cut fries on a white plate",
    rating: 4.8,
    reviews: 97,
    distanceKm: 1.1,
    price: 799,
    originalPrice: 1900,
    unitsLeft: 2,
    unitsTotal: 8,
    pickup: "8:30 – 10:30 PM",
    description: "Grilled steak, hand-cut fries and peppercorn sauce.",
    badge: "Sells out fast",
  },
  {
    id: "isb-sourdough",
    title: "Sourdough & Pastry Bundle",
    restaurant: "Loaf & Ladle",
    cuisine: "Bakery",
    city: "Islamabad",
    area: "E-11 Markaz",
    image: unsplashPhoto(PHOTO.bread, 900),
    imageAlt: "Freshly baked artisan sourdough loaves with wheat stalks",
    rating: 4.8,
    reviews: 73,
    distanceKm: 2.6,
    price: 349,
    originalPrice: 850,
    unitsLeft: 4,
    unitsTotal: 9,
    pickup: "6:00 – 8:00 PM",
    description: "Fresh sourdough loaves and butter pastries from today's bake.",
  },
  {
    id: "isb-gol-biryani",
    title: "Chicken Biryani Box",
    restaurant: "Gol Market Kitchen",
    cuisine: "Desi",
    city: "Islamabad",
    area: "G-9 Markaz",
    image: unsplashPhoto(PHOTO.biryani, 900),
    imageAlt: "A bowl of chicken biryani topped with a chicken leg piece and coriander",
    rating: 4.5,
    reviews: 198,
    distanceKm: 3.8,
    price: 379,
    originalPrice: 850,
    unitsLeft: 9,
    unitsTotal: 15,
    pickup: "8:00 – 10:00 PM",
    description: "Masala biryani with raita, salad and a piece of chicken.",
  },
];

export function dealsByCity(city: City) {
  return deals.filter((deal) => deal.city === city);
}

export type Testimonial = {
  quote: string;
  name: string;
  role: string;
  initials: string;
  tone: "saffron" | "leaf" | "chili";
  featured?: boolean;
};

export const testimonials: Testimonial[] = [
  {
    quote:
      "I used to plan my whole week around payday. Now I get biryani from Dastarkhwan for half the price and it's the same taste — honestly, better, because I'm not the one washing the deg.",
    name: "Ayesha Khan",
    role: "Foodie · Lahore",
    initials: "AK",
    tone: "saffron",
  },
  {
    quote:
      "We were binning 20–30 naan every night. Now our Naan & Karahi box sells out by 10pm, and half of those customers come back on the weekend at full price. It's not charity — it's smart business.",
    name: "Usman Tariq",
    role: "Owner, Bun & Run · Lahore",
    initials: "UT",
    tone: "leaf",
    featured: true,
  },
  {
    quote:
      "Student budget, full stomach. The surprise box is the highlight of my week — I've tried four kitchens I'd never have walked into otherwise.",
    name: "Hamza Raza",
    role: "Foodie · Islamabad",
    initials: "HR",
    tone: "chili",
  },
];

export type Faq = { question: string; answer: string };

export const faqs: Faq[] = [
  {
    question: "Is this food leftover or fresh?",
    answer:
      "Neither — it's surplus. Our partner kitchens list extra trays, unsold bakes and over-prepared dishes from the same day, within hours of making them. Every box is packed fresh for pickup, and partners follow our food-safety and labelling guide. If it isn't up to standard, it doesn't get listed.",
  },
  {
    question: "What exactly is a Surprise Box?",
    answer:
      "A Surprise Box is a curated bundle of a kitchen's extra food for the day — for example, a biryani box with salan and raita, or a baker's dozen of pastries. The exact contents depend on what the kitchen made extra, and the menu value is always at least twice what you pay.",
  },
  {
    question: "How do I pick up my order?",
    answer:
      "Reserve in the app, then collect from the restaurant during the pickup window shown on your box. Show your reservation code at the counter — no printing, no queues. If you're running late, call the kitchen before the window closes.",
  },
  {
    question: "Which cities is Bachat Bites live in?",
    answer:
      "Lahore, Karachi and Islamabad right now, with Faisalabad and Rawalpindi next in line. Drop your city in the newsletter below and we'll tell you the day we go live there.",
  },
  {
    question: "How do restaurants get paid?",
    answer:
      "Partners set their own discount and list in under two minutes. Every sale is settled to their bank account or wallet within one working day. There's no listing fee — we only take a small commission when a box actually sells.",
  },
  {
    question: "What if there's a problem with my box?",
    answer:
      "Tell us within 2 hours of pickup through the app or at salaam@bachatbites.pk and we'll make it right with a replacement or a full refund. Food-safety concerns go straight to our quality team.",
  },
];
