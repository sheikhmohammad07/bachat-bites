import type { Cuisine } from "./data";
import type { OrderLine, OrderStatus } from "./orders";

/** MongoDB document shapes. Server-only: never import from Client Components. */

export type DealDoc = {
  _id: string;
  title: string;
  restaurant: string;
  cuisine: Cuisine;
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
  /** Hidden from storefronts when false. Sold-out deals stay active for history/SEO. */
  active: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
};

export type OrderDoc = {
  _id: string;
  code: string;
  customerId: string;
  items: OrderLine[];
  status: OrderStatus;
  subtotal: number;
  originalTotal: number;
  savings: number;
  idempotencyKey?: string;
  createdAt: Date;
  updatedAt: Date;
  collectedAt?: Date;
  rating?: number;
};

export type CustomerDoc = {
  _id: string;
  name: string;
  initials: string;
  email: string;
  area: string;
  roleLabel: string;
  createdAt: Date;
  updatedAt: Date;
};

export type NewsletterSubscriberDoc = {
  email: string;
  source: "footer";
  subscribedAt: Date;
};
