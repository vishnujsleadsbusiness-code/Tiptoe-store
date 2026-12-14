"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { STATUS_LABEL, STATUS_TONE, getOrderStatus } from "@/lib/order-status";
import { cn } from "@/lib/utils";
import { useOrderStore } from "@/store/order-store";
import type { CartItem, Order, OrderStatus } from "@/types";

/** Current time held in state (never read during render) – refreshes every 30s. */
export function useNow(intervalMs = 30000) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const first = setTimeout(() => setNow(Date.now()), 0);
    const t = setInterval(() => setNow(Date.now()), intervalMs);
    return () => {
      clearTimeout(first);
      clearInterval(t);
    };
  }, [intervalMs]);
  return now;
}

export function useUserOrders(userId: string) {
  const orders = useOrderStore((s) => s.orders);
  return useMemo(
    () => orders.filter((o) => o.userId === userId).sort((a, b) => b.placedAt.localeCompare(a.placedAt)),
    [orders, userId],
  );
}

export function orderStatus(order: Order, now: number | null): OrderStatus {
  if (order.cancelledAt) return "cancelled";
  return now === null ? "placed" : getOrderStatus(order, now);
}

export function StatusBadge({ status, className }: { status: OrderStatus; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold", STATUS_TONE[status], className)}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {STATUS_LABEL[status]}
    </span>
  );
}

export function ItemThumbs({ items, max = 4 }: { items: CartItem[]; max?: number }) {
  const shown = items.slice(0, max);
  const extra = items.length - shown.length;
  return (
    <div className="flex -space-x-3">
      {shown.map((i) => (
        <div key={i.key} className="relative h-14 w-14 overflow-hidden rounded-xl border-2 border-card bg-surface">
          <Image src={i.image} alt={i.name} fill sizes="56px" className="object-cover" />
        </div>
      ))}
      {extra > 0 && (
        <div className="flex h-14 w-14 items-center justify-center rounded-xl border-2 border-card bg-surface text-xs font-semibold text-muted">
          +{extra}
        </div>
      )}
    </div>
  );
}
