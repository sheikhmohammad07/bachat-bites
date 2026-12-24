import type { CustomerOrder, OrderStatus } from "@/lib/orders";

export type OrderStatusMeta = {
  label: string;
  shortLabel: string;
  pill: string;
  description: string;
};

export const orderStatusMeta: Record<OrderStatus, OrderStatusMeta> = {
  reserved: {
    label: "Reserved",
    shortLabel: "Reserved",
    pill: "border-ink bg-saffron-soft text-ink",
    description:
      "Your boxes are locked in. The kitchen will start packing closer to your pickup window.",
  },
  packing: {
    label: "Being packed",
    shortLabel: "Packing",
    pill: "border-ink bg-chili-soft text-ink",
    description:
      "The kitchen is packing your rescue fresh right now. Give it about 15 minutes.",
  },
  ready: {
    label: "Ready for pickup",
    shortLabel: "Ready",
    pill: "border-ink bg-leaf text-cream",
    description:
      "Your box is packed and waiting at the counter. Head over during your pickup window.",
  },
  collected: {
    label: "Collected",
    shortLabel: "Collected",
    pill: "border-ink bg-leaf-tint text-leaf-deep",
    description:
      "Picked up and rescued. Rate your kitchen to help other foodies find the good stuff.",
  },
  cancelled: {
    label: "Cancelled",
    shortLabel: "Cancelled",
    pill: "border-ink bg-chili-soft text-ink",
    description:
      "This reservation was cancelled and the boxes went back to today’s deals.",
  },
};

export const timelineSteps = [
  { key: "reserved", label: "Reserved", hint: "Boxes locked in" },
  { key: "packing", label: "Packing", hint: "Kitchen is packing" },
  { key: "ready", label: "Ready", hint: "Waiting at counter" },
  { key: "collected", label: "Collected", hint: "Rescue complete" },
] as const;

export const statusStepIndex: Record<OrderStatus, number> = {
  reserved: 0,
  packing: 1,
  ready: 2,
  collected: 3,
  cancelled: -1,
};

export function isActiveStatus(status: OrderStatus) {
  return status === "reserved" || status === "packing" || status === "ready";
}

export function orderBoxLabel(count: number) {
  return `${count} ${count === 1 ? "box" : "boxes"}`;
}

export function orderEtaLabel(status: OrderStatus) {
  switch (status) {
    case "reserved":
      return "Usually ready in 30–45 min";
    case "packing":
      return "Ready in about 15 min";
    case "ready":
      return "Ready now — show your code";
    case "collected":
      return "Rescue complete";
    case "cancelled":
      return "Released back to deals";
  }
}

/** Record used by the order detail header and pickup cards. */
export function orderPaymentSummary(order: CustomerOrder) {
  if (order.payment === "Paid online") {
    return order.paymentDetail
      ? `${order.paymentDetail} · demo payment`
      : "Paid online · demo payment";
  }
  return "Pay cash or card at the counter";
}
