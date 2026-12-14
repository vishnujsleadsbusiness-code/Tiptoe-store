"use client";

import Image from "next/image";
import { use } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Banknote, CalendarDays, CreditCard, MapPin, Package, SearchX } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/misc";
import { formatDate, formatDateTime, formatINR } from "@/lib/utils";
import { useHydrated } from "@/store/hydration-store";
import { useOrderStore } from "@/store/order-store";
import { TotalsBreakdown } from "./OrderSummary";

/** Deterministic burst particles (no randomness during render). */
const particles = Array.from({ length: 18 }, (_, i) => {
  const angle = (i / 18) * Math.PI * 2;
  const dist = 90 + (i % 3) * 28;
  return {
    x: Math.cos(angle) * dist,
    y: Math.sin(angle) * dist,
    size: 4 + (i % 4) * 2,
    color: i % 3 === 0 ? "var(--color-lime)" : i % 3 === 1 ? "var(--color-white)" : "var(--color-lime-deep)",
    delay: 0.45 + (i % 6) * 0.03,
  };
});

function SuccessBadge() {
  return (
    <div className="relative mx-auto flex h-36 w-36 items-center justify-center">
      <motion.span
        className="absolute inset-0 rounded-full bg-lime/20 blur-2xl"
        initial={{ scale: 0.4, opacity: 0 }}
        animate={{ scale: [0.4, 1.3, 1], opacity: [0, 1, 0.7] }}
        transition={{ duration: 1.2, ease: "easeOut" }}
      />
      {particles.map((p, i) => (
        <motion.span
          key={i}
          className="absolute rounded-full"
          style={{ width: p.size, height: p.size, backgroundColor: p.color }}
          initial={{ x: 0, y: 0, opacity: 0, scale: 0 }}
          animate={{ x: p.x, y: p.y, opacity: [0, 1, 0], scale: [0, 1, 0.6] }}
          transition={{ duration: 1.1, delay: p.delay, ease: "easeOut" }}
          aria-hidden
        />
      ))}
      <motion.svg
        viewBox="0 0 100 100"
        className="relative h-28 w-28"
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", damping: 12, stiffness: 160 }}
        aria-hidden
      >
        <circle cx="50" cy="50" r="46" className="fill-lime" />
        <motion.circle
          cx="50"
          cy="50"
          r="46"
          fill="none"
          className="stroke-lime-soft"
          strokeWidth="3"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.8, ease: "easeInOut" }}
        />
        <motion.path
          d="M30 52 L44 66 L72 36"
          fill="none"
          className="stroke-onlime"
          strokeWidth="8"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.5, delay: 0.35, ease: "easeOut" }}
        />
      </motion.svg>
    </div>
  );
}

function Card({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="rounded-3xl border border-line bg-surface p-5 sm:p-6">
      <h2 className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-[0.18em] text-subtle">
        <span className="text-lime">{icon}</span> {title}
      </h2>
      {children}
    </div>
  );
}

function SuccessContent({ orderId }: { orderId: string }) {
  const hydrated = useHydrated();
  const order = useOrderStore((s) => s.orders.find((o) => o.id === orderId));

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <Skeleton className="mx-auto h-36 w-36 rounded-full" />
        <Skeleton className="mx-auto h-10 w-2/3" />
        <Skeleton className="h-64 rounded-3xl" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center py-16 text-center">
        <span className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-danger/10 text-danger">
          <SearchX className="h-7 w-7" />
        </span>
        <h1 className="font-display text-3xl font-semibold">Order not found</h1>
        <p className="mt-3 text-muted">
          We couldn&apos;t find an order with this reference on this device. Orders are stored locally in this demo, so they only appear in the browser where they were placed.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/account/orders" variant="secondary">
            My orders
          </ButtonLink>
          <ButtonLink href="/shop">Continue shopping</ButtonLink>
        </div>
      </div>
    );
  }

  const a = order.shippingAddress;

  return (
    <div className="mx-auto max-w-4xl">
      <div className="text-center">
        <SuccessBadge />
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.6 }}>
          <p className="mt-6 text-xs font-bold uppercase tracking-[0.25em] text-lime">Order confirmed</p>
          <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight sm:text-5xl">Thank you, {a.fullName.split(" ")[0]}!</h1>
          <p className="mx-auto mt-3 max-w-xl text-muted">
            Your order has been placed. A confirmation has been sent to <span className="text-white">{a.email}</span> (demo — no real email is sent).
          </p>
          <div className="mt-6 inline-flex flex-wrap items-center justify-center gap-x-6 gap-y-2 rounded-full border border-line bg-surface px-6 py-3 text-sm">
            <span>
              Order <span className="font-semibold text-lime">{order.number}</span>
            </span>
            <span className="text-subtle">{formatDateTime(order.placedAt)}</span>
          </div>
        </motion.div>
      </div>

      <motion.div
        className="mt-12 grid gap-6 lg:grid-cols-[1.4fr_1fr]"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.75, duration: 0.6 }}
      >
        <div className="space-y-6">
          <Card title="Items ordered" icon={<Package className="h-4 w-4" />}>
            <ul className="space-y-4">
              {order.items.map((item) => (
                <li key={item.key} className="flex gap-4">
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-line bg-card">
                    <Image src={item.image} alt={item.name} fill sizes="80px" className="object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-subtle">{item.brand}</p>
                    <p className="font-medium">{item.name}</p>
                    <p className="mt-1 text-xs text-muted">
                      {item.sizeLabel} · {item.color} · Qty {item.quantity}
                    </p>
                    {item.customization && <p className="mt-0.5 text-xs text-lime">✦ {item.customization}</p>}
                  </div>
                  <p className="font-semibold">{formatINR(item.price * item.quantity)}</p>
                </li>
              ))}
            </ul>
            <div className="mt-6 border-t border-line pt-5">
              <TotalsBreakdown totals={order.totals} />
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card title="Estimated delivery" icon={<CalendarDays className="h-4 w-4" />}>
            <p className="font-display text-2xl font-semibold">
              {formatDate(order.estimatedDelivery, { weekday: "long", day: "numeric", month: "long" })}
            </p>
            <p className="mt-1 text-sm text-muted">{order.delivery === "express" ? "Express delivery · 1–2 days" : "Standard delivery · 4–6 days"}</p>
          </Card>
          <Card title="Shipping to" icon={<MapPin className="h-4 w-4" />}>
            <address className="text-sm not-italic leading-relaxed text-muted">
              <span className="font-semibold text-white">{a.fullName}</span>
              <br />
              {a.line1}
              {a.line2 && (
                <>
                  <br />
                  {a.line2}
                </>
              )}
              <br />
              {a.city}, {a.state} – {a.pincode}
              <br />
              +91 {a.phone}
            </address>
          </Card>
          <Card title="Payment" icon={order.payment.method === "card" ? <CreditCard className="h-4 w-4" /> : <Banknote className="h-4 w-4" />}>
            <p className="text-sm">
              {order.payment.method === "card"
                ? `${order.payment.cardBrand ?? "Card"} ending in ${order.payment.cardLast4} (demo)`
                : "Cash on delivery"}
            </p>
            {order.coupon && <p className="mt-1 text-xs text-lime">Coupon {order.coupon} applied</p>}
          </Card>
        </div>
      </motion.div>

      <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
        <ButtonLink href="/shop" variant="secondary" size="lg">
          Continue shopping
        </ButtonLink>
        <ButtonLink href={`/account/orders/${order.id}`} size="lg" icon={<ArrowRight className="h-4 w-4" />} className="flex-row-reverse">
          View order
        </ButtonLink>
      </div>
    </div>
  );
}

export function OrderSuccessView({ params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = use(params);
  return <SuccessContent orderId={decodeURIComponent(orderId)} />;
}
