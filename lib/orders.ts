/**
 * Client-safe order types shared by Server Components, Server Actions, API
 * route handlers and the orders UI.
 */

export const MAX_QTY_PER_DEAL = 4;
export const MAX_LINES_PER_ORDER = 12;

export type OrderStatus =
  | "reserved"
  | "packing"
  | "ready"
  | "collected"
  | "cancelled";

/** Snapshot of a deal at the time it was reserved. */
export type OrderLine = {
  dealId: string;
  title: string;
  restaurant: string;
  restaurantId?: string;
  area: string;
  image: string;
  imageAlt: string;
  pickup: string;
  qty: number;
  unitPrice: number;
  originalUnitPrice: number;
};

export type OrderPaymentMethod = "pay_at_pickup" | "card" | "wallet";
export type OrderPaymentLabel = "Pay at pickup" | "Paid online";

export type CustomerOrder = {
  id: string;
  code: string;
  status: OrderStatus;
  items: OrderLine[];
  boxCount: number;
  subtotal: number;
  originalTotal: number;
  savings: number;
  placedAt: string;
  /** ISO timestamp of when the order was placed (used for sortable timelines). */
  placedAtIso: string;
  /** Human label for the last status change. */
  statusUpdatedAt: string;
  collectedOn?: string;
  cancelledOn?: string;
  rating?: number;
  reviewNote?: string;
  payment: OrderPaymentLabel;
  paymentDetail?: string;
  customerPhone?: string;
  customerNote?: string;
  note: string;
};

export type CustomerProfile = {
  id: string;
  name: string;
  initials: string;
  roleLabel: string;
  phone?: string;
  email?: string;
  area?: string;
};

export type ImpactStat = {
  label: string;
  value: string;
  note: string;
};

export type CustomerOrderHistory = {
  active: CustomerOrder[];
  past: CustomerOrder[];
  impact: ImpactStat[];
};

export type CustomerOrdersView = CustomerOrderHistory & {
  profile: CustomerProfile;
};

export type ReservationInput = {
  items: { dealId: string; qty: number }[];
  idempotencyKey?: string;
  payment?: OrderPaymentMethod;
  paymentDetail?: string;
  customerPhone?: string;
  note?: string;
};

export type ReservationReceipt = {
  orderId: string;
  code: string;
  total: number;
  savings: number;
  count: number;
  items: { title: string; qty: number; pickup: string }[];
  status?: OrderStatus;
  payment?: OrderPaymentLabel;
  paymentDetail?: string;
};

export type ReservationErrorCode =
  | "INVALID_INPUT"
  | "OUT_OF_STOCK"
  | "UNAVAILABLE"
  | "SERVER_ERROR";

export type ReservationResult =
  | { ok: true; receipt: ReservationReceipt; replayed: boolean }
  | { ok: false; code: ReservationErrorCode; error: string };

export type OrderErrorCode =
  | "INVALID_INPUT"
  | "NOT_FOUND"
  | "SERVER_ERROR";

export type OrderActionResult =
  | { ok: true; orderId: string }
  | { ok: false; code: OrderErrorCode; error: string };
