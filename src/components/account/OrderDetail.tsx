"use client";

import Image from "next/image";
import Link from "next/link";
import { use, useEffect, useState } from "react";
import { ArrowLeft, CalendarClock, CircleX, CreditCard, MapPin, Package, Wallet } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { EmptyState, Skeleton } from "@/components/ui/misc";
import { canCancel } from "@/lib/order-status";
import { cn, formatDate, formatDateTime, formatINR } from "@/lib/utils";
import { useCurrentUser } from "@/store/auth-store";
import { useHydrated } from "@/store/hydration-store";
import { useOrderStore } from "@/store/order-store";
import { toast } from "@/store/toast-store";
import { StatusBadge, orderStatus, useNow } from "./order-bits";
import { TrackingTimeline } from "./TrackingTimeline";

const reasons = [
  "Ordered the wrong size",
  "Found a better price elsewhere",
  "Delivery is taking too long",
  "Changed my mind",
  "Other",
];

export function OrderDetailSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-10 w-64" />
      <Skeleton className="h-44 w-full rounded-3xl" />
      <Skeleton className="h-64 w-full rounded-3xl" />
    </div>
  );
}

export function OrderDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const hydrated = useHydrated();
  const user = useCurrentUser();
  const order = useOrderStore((s) => s.orders.find((o) => o.id === id));
  const cancelOrder = useOrderStore((s) => s.cancelOrder);
  const now = useNow();
  const [cancelOpen, setCancelOpen] = useState(false);
  const [reason, setReason] = useState(reasons[0]);
  const [note, setNote] = useState("");

  // Honour #tracking deep links once the content is rendered.
  useEffect(() => {
    if (hydrated && order && window.location.hash === "#tracking") {
      document.getElementById("tracking")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [hydrated, order]);

  if (!hydrated || now === null) return <OrderDetailSkeleton />;

  if (!order || !user || order.userId !== user.id) {
    return (
      <EmptyState
        icon={<Package className="h-7 w-7" />}
        title="Order not found"
        description="We couldn't find this order in your account."
        action={<ButtonLink href="/account/orders">Back to my orders</ButtonLink>}
      />
    );
  }

  const status = orderStatus(order, now);
  const t = order.totals;
  const a = order.shippingAddress;

  const confirmCancel = () => {
    const finalReason = reason === "Other" ? note.trim() || "Other" : reason;
    cancelOrder(order.id, finalReason);
    setCancelOpen(false);
    toast.success("Order cancelled", { description: `${order.number} has been cancelled.` });
  };

  return (
    <div className="space-y-6">
      <div>
        <Link href="/account/orders" className="mb-4 inline-flex items-center gap-2 text-sm text-muted hover:text-white">
          <ArrowLeft className="h-4 w-4" /> All orders
        </Link>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-semibold tracking-tight">{order.number}</h1>
            <p className="mt-1 text-sm text-muted">Placed {formatDateTime(order.placedAt)}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge status={status} className="px-4 py-1.5 text-sm" />
            {canCancel(status) && (
              <Button variant="danger" size="sm" onClick={() => setCancelOpen(true)} icon={<CircleX className="h-4 w-4" />}>
                Cancel order
              </Button>
            )}
          </div>
        </div>
      </div>

      <section id="tracking" className="scroll-mt-28 rounded-3xl border border-line bg-card p-5 sm:p-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-xl font-semibold">Order tracking</h2>
          {status !== "cancelled" && (
            <p className="inline-flex items-center gap-2 text-sm text-muted">
              <CalendarClock className="h-4 w-4 text-lime" />
              {status === "delivered" ? "Delivered" : "Estimated delivery"}{" "}
              <span className="font-semibold text-white">{formatDate(order.estimatedDelivery, { weekday: "short", day: "numeric", month: "short" })}</span>
            </p>
          )}
        </div>
        <TrackingTimeline order={order} status={status} />
        <p className="mt-4 text-center text-[11px] text-subtle">Demo tracking — status advances automatically over time.</p>
      </section>

      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <section className="rounded-3xl border border-line bg-card p-5 sm:p-6">
          <h2 className="mb-4 font-display text-xl font-semibold">Items ({order.items.reduce((n, i) => n + i.quantity, 0)})</h2>
          <ul className="divide-y divide-line">
            {order.items.map((i) => (
              <li key={i.key} className="flex gap-4 py-4 first:pt-0 last:pb-0">
                <Link href={`/product/${i.slug}`} className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-line bg-surface">
                  <Image src={i.image} alt={i.name} fill sizes="80px" className="object-cover" />
                </Link>
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-subtle">{i.brand}</p>
                  <Link href={`/product/${i.slug}`} className="line-clamp-1 font-medium hover:text-lime">
                    {i.name}
                  </Link>
                  <p className="mt-1 flex flex-wrap items-center gap-x-3 text-xs text-muted">
                    <span>{i.sizeLabel}</span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-3 w-3 rounded-full border border-white/20" style={{ backgroundColor: i.colorHex }} />
                      {i.color}
                    </span>
                    <span>Qty {i.quantity}</span>
                  </p>
                  {i.customization && <p className="mt-1 text-xs text-lime">✦ {i.customization}</p>}
                </div>
                <p className="font-semibold">{formatINR(i.price * i.quantity)}</p>
              </li>
            ))}
          </ul>
        </section>

        <div className="space-y-6">
          <section className="rounded-3xl border border-line bg-card p-5 sm:p-6">
            <h2 className="mb-4 font-display text-xl font-semibold">Payment summary</h2>
            <dl className="space-y-2.5 text-sm">
              <Row label="Subtotal" value={formatINR(t.subtotal)} />
              {t.productSavings > 0 && <Row label="You saved on MRP" value={`−${formatINR(t.productSavings)}`} tone="lime" />}
              {t.couponDiscount > 0 && <Row label={`Coupon ${order.coupon ?? ""}`} value={`−${formatINR(t.couponDiscount)}`} tone="lime" />}
              <Row label={`Shipping (${order.delivery === "express" ? "Express" : "Standard"})`} value={t.shipping === 0 ? "Free" : formatINR(t.shipping)} />
              {t.codFee > 0 && <Row label="COD fee" value={formatINR(t.codFee)} />}
              <div className="flex items-center justify-between border-t border-line pt-3">
                <dt className="font-semibold">Total</dt>
                <dd className="font-display text-xl font-semibold">{formatINR(t.total)}</dd>
              </div>
            </dl>
            <div className="mt-5 flex items-center gap-3 rounded-2xl bg-white/5 p-3 text-sm">
              {order.payment.method === "card" ? <CreditCard className="h-5 w-5 text-lime" /> : <Wallet className="h-5 w-5 text-lime" />}
              <span className="text-muted">
                {order.payment.method === "card"
                  ? `${order.payment.cardBrand ?? "Card"} •••• ${order.payment.cardLast4 ?? "0000"} (demo)`
                  : "Cash on delivery"}
              </span>
            </div>
          </section>

          <section className="rounded-3xl border border-line bg-card p-5 sm:p-6">
            <h2 className="mb-4 flex items-center gap-2 font-display text-xl font-semibold">
              <MapPin className="h-5 w-5 text-lime" /> Shipping address
            </h2>
            <p className="font-semibold">{a.fullName}</p>
            <p className="mt-1 text-sm leading-relaxed text-muted">
              {a.line1}
              {a.line2 && <>, {a.line2}</>}
              <br />
              {a.city}, {a.state} – {a.pincode}
            </p>
            <p className="mt-2 text-sm text-muted">+91 {a.phone} · {a.email}</p>
          </section>
        </div>
      </div>

      <Modal open={cancelOpen} onClose={() => setCancelOpen(false)} title="Cancel this order?" description={order.number} size="sm">
        <div className="space-y-4 p-6">
          <fieldset className="space-y-2">
            <legend className="mb-2 text-sm font-medium">Why are you cancelling?</legend>
            {reasons.map((r) => (
              <label
                key={r}
                className={cn(
                  "flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm transition",
                  reason === r ? "border-lime/60 bg-lime/5 text-white" : "border-line text-muted hover:text-white",
                )}
              >
                <input type="radio" name="cancel-reason" value={r} checked={reason === r} onChange={() => setReason(r)} className="accent-lime" />
                {r}
              </label>
            ))}
          </fieldset>
          {reason === "Other" && (
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Tell us more (optional)"
              aria-label="Cancellation details"
              className="min-h-24 w-full rounded-xl border border-line bg-surface p-3 text-sm outline-none focus:border-lime/70"
            />
          )}
          <p className="text-xs text-subtle">
            {order.payment.method === "card" ? "Demo refund will be shown as initiated to your original card." : "No charges apply for cash on delivery orders."}
          </p>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setCancelOpen(false)}>
              Keep order
            </Button>
            <Button variant="danger" onClick={confirmCancel}>
              Confirm cancellation
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

function Row({ label, value, tone }: { label: string; value: string; tone?: "lime" }) {
  return (
    <div className="flex items-center justify-between">
      <dt className="text-muted">{label}</dt>
      <dd className={cn("font-medium", tone === "lime" && "text-lime")}>{value}</dd>
    </div>
  );
}
