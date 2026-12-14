"use client";

import Image from "next/image";
import { useState } from "react";
import { BadgePercent, Lock, Ticket, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { coupons } from "@/data/site";
import { formatINR } from "@/lib/utils";
import { useCartStore } from "@/store/cart-store";
import { toast } from "@/store/toast-store";
import type { CartItem, Totals } from "@/types";

export function CouponForm() {
  const couponCode = useCartStore((s) => s.couponCode);
  const applyCoupon = useCartStore((s) => s.applyCoupon);
  const removeCoupon = useCartStore((s) => s.removeCoupon);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);

  const apply = (value: string) => {
    if (!value.trim()) {
      setError("Enter a coupon code.");
      return;
    }
    const res = applyCoupon(value);
    if (res.ok) {
      setError(null);
      setCode("");
      toast.success(res.message);
    } else setError(res.message);
  };

  if (couponCode) {
    return (
      <div className="flex items-center justify-between rounded-2xl border border-lime/30 bg-lime/10 px-4 py-3">
        <span className="flex items-center gap-2 text-sm">
          <BadgePercent className="h-4 w-4 text-lime" />
          <span className="font-semibold text-lime">{couponCode}</span> applied
        </span>
        <button
          type="button"
          onClick={() => {
            removeCoupon();
            toast.info(`${couponCode} removed`);
          }}
          className="flex h-8 w-8 items-center justify-center rounded-full text-muted transition hover:bg-white/10 hover:text-white"
          aria-label="Remove coupon"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Ticket className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle" />
          <input
            value={code}
            onChange={(e) => {
              setCode(e.target.value.toUpperCase());
              setError(null);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                apply(code);
              }
            }}
            placeholder="Coupon code"
            aria-label="Coupon code"
            aria-invalid={!!error}
            className="h-11 w-full rounded-full border border-line bg-surface pl-10 pr-4 text-sm uppercase tracking-wider outline-none placeholder:normal-case placeholder:tracking-normal placeholder:text-subtle focus:border-lime/70 aria-[invalid=true]:border-danger/60"
          />
        </div>
        <Button variant="secondary" onClick={() => apply(code)}>
          Apply
        </Button>
      </div>
      {error && (
        <p role="alert" className="mt-2 text-xs font-medium text-danger">
          {error}
        </p>
      )}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {coupons.map((c) => (
          <button
            key={c.code}
            type="button"
            onClick={() => apply(c.code)}
            title={c.label}
            className="rounded-full border border-dashed border-line-strong px-2.5 py-1 text-[11px] font-semibold tracking-wider text-muted transition hover:border-lime hover:text-lime"
          >
            {c.code}
          </button>
        ))}
      </div>
    </div>
  );
}

function Row({ label, value, tone }: { label: string; value: string; tone?: "lime" | "muted" }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-muted">{label}</span>
      <span className={tone === "lime" ? "font-medium text-lime" : "font-medium"}>{value}</span>
    </div>
  );
}

export function TotalsBreakdown({ totals, showCod = true }: { totals: Totals; showCod?: boolean }) {
  return (
    <div className="space-y-3">
      <Row label={`Subtotal (${totals.itemCount} ${totals.itemCount === 1 ? "item" : "items"})`} value={formatINR(totals.subtotal)} />
      {totals.productSavings > 0 && <Row label="Product savings" value={`− ${formatINR(totals.productSavings)}`} tone="lime" />}
      {totals.couponDiscount > 0 && <Row label="Coupon discount" value={`− ${formatINR(totals.couponDiscount)}`} tone="lime" />}
      <Row label="Shipping" value={totals.shipping === 0 ? "Free" : formatINR(totals.shipping)} tone={totals.shipping === 0 ? "lime" : undefined} />
      {showCod && totals.codFee > 0 && <Row label="Cash on delivery fee" value={formatINR(totals.codFee)} />}
      <div className="flex items-end justify-between border-t border-line pt-4">
        <div>
          <p className="font-semibold">Total</p>
          <p className="text-xs text-subtle">Inclusive of all taxes</p>
        </div>
        <p className="font-display text-2xl font-semibold">{formatINR(totals.total)}</p>
      </div>
    </div>
  );
}

export function OrderSummary({ items, totals, footer }: { items: CartItem[]; totals: Totals; footer?: React.ReactNode }) {
  return (
    <aside className="rounded-3xl border border-line bg-surface p-5 sm:p-6 lg:sticky lg:top-24">
      <h2 className="font-display text-xl font-semibold">Order summary</h2>
      <ul className="mt-5 max-h-80 space-y-4 overflow-y-auto pr-1">
        {items.map((item) => (
          <li key={item.key} className="flex gap-3">
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-line bg-card">
              <Image src={item.image} alt={item.name} fill sizes="64px" className="object-cover" />
              <span className="absolute right-1 top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-lime px-1 text-[10px] font-bold text-onlime">
                {item.quantity}
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="line-clamp-1 text-sm font-medium">{item.name}</p>
              <p className="mt-0.5 text-xs text-subtle">
                {item.sizeLabel} · {item.color}
              </p>
              {item.customization && <p className="mt-0.5 line-clamp-1 text-xs text-lime">✦ {item.customization}</p>}
            </div>
            <p className="text-sm font-semibold">{formatINR(item.price * item.quantity)}</p>
          </li>
        ))}
      </ul>
      <div className="my-5 border-t border-line pt-5">
        <CouponForm />
      </div>
      <TotalsBreakdown totals={totals} />
      {footer && <div className="mt-6">{footer}</div>}
      <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-subtle">
        <Lock className="h-3.5 w-3.5" /> Secure demo checkout — no real payment is processed
      </p>
    </aside>
  );
}
