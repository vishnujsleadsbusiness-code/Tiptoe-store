"use client";

import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Navigation, Package } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/misc";
import { cn, formatDate, formatINR } from "@/lib/utils";
import { useCurrentUser } from "@/store/auth-store";
import { useHydrated } from "@/store/hydration-store";
import type { OrderStatus } from "@/types";
import { AccountSectionTitle } from "./AccountShell";
import { ItemThumbs, StatusBadge, orderStatus, useNow, useUserOrders } from "./order-bits";

type Tab = "all" | "active" | "delivered" | "cancelled";
const tabs: { value: Tab; label: string }[] = [
  { value: "all", label: "All" },
  { value: "active", label: "In progress" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

function inTab(status: OrderStatus, tab: Tab) {
  if (tab === "all") return true;
  if (tab === "active") return status !== "delivered" && status !== "cancelled";
  return status === tab;
}

export function OrdersView() {
  const user = useCurrentUser();
  const hydrated = useHydrated();
  const orders = useUserOrders(user?.id ?? "");
  const now = useNow();
  const [tab, setTab] = useState<Tab>("all");
  if (!user || !hydrated) return null;

  const list = orders.filter((o) => inTab(orderStatus(o, now), tab));

  return (
    <div>
      <AccountSectionTitle title="My orders" description="Track, review and manage everything you've ordered." />

      {orders.length === 0 ? (
        <EmptyState
          icon={<Package className="h-7 w-7" />}
          title="You haven't ordered yet"
          description="Your order history and live tracking will appear here."
          action={<ButtonLink href="/shop">Explore the store</ButtonLink>}
        />
      ) : (
        <>
          <div className="scrollbar-none mb-5 flex gap-2 overflow-x-auto" role="tablist" aria-label="Filter orders">
            {tabs.map((t) => {
              const count = orders.filter((o) => inTab(orderStatus(o, now), t.value)).length;
              return (
                <button
                  key={t.value}
                  role="tab"
                  aria-selected={tab === t.value}
                  onClick={() => setTab(t.value)}
                  className={cn(
                    "shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition",
                    tab === t.value ? "border-lime bg-lime text-onlime" : "border-line text-muted hover:text-white",
                  )}
                >
                  {t.label} <span className="ml-1 opacity-70">{count}</span>
                </button>
              );
            })}
          </div>

          {list.length === 0 ? (
            <p className="rounded-3xl border border-dashed border-line px-6 py-12 text-center text-sm text-muted">No orders in this view.</p>
          ) : (
            <div className="space-y-4">
              {list.map((o, i) => {
                const status = orderStatus(o, now);
                const trackable = status !== "cancelled" && status !== "delivered";
                return (
                  <motion.article
                    key={o.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className="rounded-3xl border border-line bg-card p-5 transition hover:border-line-strong sm:p-6"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-4">
                      <div>
                        <p className="font-display text-lg font-semibold">{o.number}</p>
                        <p className="text-xs text-muted">Placed on {formatDate(o.placedAt)}</p>
                      </div>
                      <StatusBadge status={status} />
                    </div>
                    <div className="flex flex-col gap-4 pt-4 sm:flex-row sm:items-center">
                      <ItemThumbs items={o.items} />
                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-1 text-sm">{o.items.map((i) => i.name).join(", ")}</p>
                        <p className="mt-0.5 text-xs text-muted">
                          {o.items.reduce((n, i) => n + i.quantity, 0)} item(s) ·{" "}
                          {status === "cancelled"
                            ? `Cancelled ${o.cancelledAt ? formatDate(o.cancelledAt) : ""}`
                            : status === "delivered"
                              ? "Delivered"
                              : `Arriving by ${formatDate(o.estimatedDelivery, { weekday: "short", day: "numeric", month: "short" })}`}
                        </p>
                      </div>
                      <p className="font-display text-lg font-semibold">{formatINR(o.totals.total)}</p>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <ButtonLink href={`/account/orders/${o.id}`} size="sm" variant="secondary" icon={<ArrowRight className="h-3.5 w-3.5" />}>
                        View details
                      </ButtonLink>
                      {trackable && (
                        <Link
                          href={`/account/orders/${o.id}#tracking`}
                          className="inline-flex h-9 items-center gap-2 rounded-full px-4 text-sm font-semibold text-lime transition hover:bg-lime/10"
                        >
                          <Navigation className="h-3.5 w-3.5" /> Track order
                        </Link>
                      )}
                    </div>
                  </motion.article>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
