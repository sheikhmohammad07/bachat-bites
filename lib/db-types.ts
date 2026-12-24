import type { Cuisine } from "./data";
import type { OrderLine, OrderStatus } from "./orders";

/** MongoDB document shapes. Server-only: never import from Client Components. */

export type UserRole = "foodie" | "restaurant" | "admin";
export type CustomerStatus = "active" | "new" | "at-risk" | "blocked";
export type AvatarTint = "saffron" | "leaf" | "chili" | "cream";

export type DealDoc = {
  _id: string;
  title: string;
  restaurant: string;
  restaurantId?: string;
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
  /** Partner-facing listing state. Storefronts only show live/sold_out rows. */
  listingStatus?: "live" | "sold_out" | "paused" | "scheduled";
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
  payment?: "Pay at pickup" | "Paid online";
  paymentDetail?: string;
  customerPhone?: string;
  note?: string;
  flagged?: boolean;
  flagReason?: string;
  partnerNote?: string;
  createdAt: Date;
  updatedAt: Date;
  collectedAt?: Date;
  cancelledAt?: Date;
  refundedAt?: Date;
  refundNote?: string;
  rating?: number;
  reviewNote?: string;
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

export type UserDoc = {
  _id: string;
  role: UserRole;
  name: string;
  email: string;
  phone: string;
  area: string;
  initials: string;
  tint: AvatarTint;
  /** Account access status: blocked users cannot sign in or reserve. */
  status: "active" | "blocked";
  customerStatus?: CustomerStatus;
  roleLabel: string;
  restaurantId?: string;
  passwordHash: string;
  passwordSalt: string;
  joinedLabel?: string;
  notes?: string;
  favouriteKitchen?: string;
  historicalOrders?: number;
  historicalMeals?: number;
  historicalSaved?: number;
  walletCredit?: number;
  createdAt: Date;
  updatedAt: Date;
  lastLoginAt?: Date;
};

export type SessionDoc = {
  _id: string;
  userId: string;
  tokenHash: string;
  expiresAt: Date;
  createdAt: Date;
};

export type RestaurantStatus = "live" | "pending" | "suspended";

export type RestaurantDoc = {
  _id: string;
  name: string;
  ownerName: string;
  ownerUserId?: string;
  area: string;
  cuisine: string;
  initials: string;
  tint: AvatarTint;
  status: RestaurantStatus;
  rating: number | null;
  phone: string;
  email: string;
  description?: string;
  workspaceMeta?: string;
  joinedLabel: string;
  submittedLabel?: string;
  expectedBoxes?: number;
  docs?: { label: string; uploaded: boolean }[];
  note?: string;
  commissionRate: number;
  availableBalance: number;
  pendingClearance: number;
  lifetimeRecovered: number;
  nextPayoutLabel?: string;
  payoutAccount?: {
    bank: string;
    title: string;
    last4: string;
    iban: string;
    schedule: string;
  };
  historicalOrders?: number;
  historicalGmv?: number;
  historicalCommission?: number;
  createdAt: Date;
  updatedAt: Date;
};

export type SettlementStatus = "pending" | "processing" | "paid" | "on_hold";

export type SettlementDoc = {
  _id: string;
  partnerId: string;
  partnerName: string;
  partnerInitials: string;
  area: string;
  periodLabel: string;
  orders: number;
  gross: number;
  commission: number;
  net: number;
  status: SettlementStatus;
  requestedAt: Date;
  method: string;
  reference?: string;
  note?: string;
  createdAt: Date;
  updatedAt: Date;
};

export type AlertCategory = "safety" | "refund" | "ops" | "compliance" | "quality";
export type AlertSeverity = "high" | "medium" | "low";
export type AlertStatus = "open" | "investigating" | "resolved";

export type AlertDoc = {
  _id: string;
  title: string;
  body: string;
  category: AlertCategory;
  severity: AlertSeverity;
  status: AlertStatus;
  partnerId?: string;
  partnerName?: string;
  orderCode?: string;
  assignee?: string;
  resolution?: string;
  createdAt: Date;
  updatedAt: Date;
};

export type ActivityDoc = {
  _id: string;
  actor: string;
  action: string;
  tone: "info" | "good" | "warn";
  createdAt: Date;
};

export type NotificationDoc = {
  _id: string;
  audience: "admin" | "restaurant" | "foodie";
  audienceId?: string;
  title: string;
  body: string;
  tone: "info" | "good" | "warn";
  createdAt: Date;
};

export type NewsletterSubscriberDoc = {
  email: string;
  source: "footer";
  subscribedAt: Date;
};
