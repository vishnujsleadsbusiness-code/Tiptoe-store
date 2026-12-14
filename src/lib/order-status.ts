import type { Order, OrderStatus } from "@/types";

export const TRACKING_STEPS: { status: Exclude<OrderStatus, "cancelled">; label: string; description: string }[] = [
  { status: "placed", label: "Order Placed", description: "We've received your order." },
  { status: "confirmed", label: "Confirmed", description: "Payment verified and order confirmed." },
  { status: "processing", label: "Processing", description: "Your pairs are being quality-checked and packed." },
  { status: "shipped", label: "Shipped", description: "Handed over to our delivery partner." },
  { status: "out-for-delivery", label: "Out for Delivery", description: "Your courier is on the way." },
  { status: "delivered", label: "Delivered", description: "Enjoy your new pairs!" },
];

/**
 * Mock status progression – an order advances through the timeline
 * based on how long ago it was placed (demo only, no backend).
 */
const THRESHOLDS_MIN: Record<Exclude<OrderStatus, "cancelled" | "placed">, number> = {
  confirmed: 1,
  processing: 5,
  shipped: 120,
  "out-for-delivery": 60 * 24,
  delivered: 60 * 48,
};

export function getOrderStatus(order: Order, now: number): OrderStatus {
  if (order.cancelledAt) return "cancelled";
  const minutes = (now - new Date(order.placedAt).getTime()) / 60000;
  let status: OrderStatus = "placed";
  for (const [s, min] of Object.entries(THRESHOLDS_MIN) as [OrderStatus, number][]) {
    if (minutes >= min) status = s;
  }
  return status;
}

export function getStepTime(order: Order, status: Exclude<OrderStatus, "cancelled">) {
  const base = new Date(order.placedAt).getTime();
  const offset = status === "placed" ? 0 : THRESHOLDS_MIN[status];
  return new Date(base + offset * 60000).toISOString();
}

export function statusIndex(status: OrderStatus) {
  return TRACKING_STEPS.findIndex((s) => s.status === status);
}

export function canCancel(status: OrderStatus) {
  return status === "placed" || status === "confirmed" || status === "processing";
}

export const STATUS_LABEL: Record<OrderStatus, string> = {
  placed: "Order Placed",
  confirmed: "Confirmed",
  processing: "Processing",
  shipped: "Shipped",
  "out-for-delivery": "Out for Delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export const STATUS_TONE: Record<OrderStatus, string> = {
  placed: "bg-white/10 text-white",
  confirmed: "bg-sky-400/15 text-sky-300",
  processing: "bg-amber-400/15 text-amber-300",
  shipped: "bg-violet-400/15 text-violet-300",
  "out-for-delivery": "bg-lime/15 text-lime",
  delivered: "bg-emerald-400/15 text-emerald-300",
  cancelled: "bg-danger/15 text-danger",
};
