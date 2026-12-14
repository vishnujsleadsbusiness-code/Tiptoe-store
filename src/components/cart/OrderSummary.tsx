"use client";

import { useState } from "react";
import { BadgePercent, Tag, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { coupons } from "@/data/site";
import { formatINR } from "@/lib/utils";
import { useCartStore } from "@/store/cart-store";
import { toast } from "@/store/toast-store";
import type { Totals } from "@/types";

export function CouponBox() {
  const couponCode = useCartStore((s) => s.couponCode);
  const applyCoupon = useCartStore((s) => s.applyCoupon);
  const removeCoupon = useCartStore((s) => s.removeCoupon);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [showList, setShowList] = useState(false);

  const apply = (value: string) => {
    if (!value.trim()) return setError("Enter a coupon code.");
    const res = applyCoupon(value);
    if (res.ok) {
      setError(null);
      setCode("");
      toast.success(res.message);
    } else setError(res.message);
  };

  if (couponCode) {
    const c = coupons.find((x) => x.code === couponCode);
    return (
      <div className="flex items-center justify-between rounded-2xl border border-lime/30 bg-lime/5 px-4 py-3">
        <div className="flex items-center gap-3">
          <BadgePercent className="h-5 w-5 text-lime" />
          <div>
            <p className="text-sm font-semibold text-lime">{couponCode} applied</p>
            {c && <p className="text-xs text-muted">{c.label}</p>}
          </div>
        </div>
        <button
          onClick={() => {
            removeCoupon();
            toast.info("Coupon removed");
          }}
          className="flex h-8 w-8 items-center justify-center rounded-full text-muted hover:bg-white/10 hover:text-white"
          aria-label="Remove coupon"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    );
  }

  return (
    <div>
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          apply(code);
        }}
      >
        <div className="relative flex-1">
          <Tag className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle" />
          <input
            value={code}
            onChange={(e) => {
              setCode(e.target.value.toUpperCase());
              setError(null);
            }}
            placeholder="Coupon code"
            aria-label="Coupon code"
            aria-invalid={!!error}
            className="h-11 w-full rounded-full border border-line bg-ink pl-10 pr-4 text-sm uppercase tracking-wider outline-none placeholder:normal-case placeholder:tracking-normal focus:border-lime/60"
          />
        </div>
        <Button type="submit" variant="secondary">
          Apply
        </Button>
      </form>
      {error && <p className="mt-2 text-xs text-danger" role="alert">{error}</p>}
      <button onClick={() => setShowList((s) => !s)} className="mt-2 text-xs font-semibold text-lime hover:underline">
        {showList ? "Hide" : "View"} available offers
      </button>
      {showList && (
        <ul className="mt-3 space-y-2">
          {coupons.map((c) => (
            <li key={c.code} className="flex items-center justify-between gap-3 rounded-xl border border-dashed border-line px-3 py-2">
              <div>
                <p className="text-sm font-bold tracking-wider">{c.code}</p>
                <p className="text-xs text-subtle">{c.label}</p>
              </div>
              <button onClick={() => apply(c.code)} className="text-xs font-bold text-lime hover:underline">
                Apply
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function TotalsBreakdown({ totals, deliveryLabel }: { totals: Totals; deliveryLabel?: string }) {
  const row = "flex items-center justify-between text-sm";
  return (
    <dl className="space-y-3">
      <div className={row}>
        <dt className="text-muted">MRP ({totals.itemCount} item{totals.itemCount === 1 ? "" : "s"})</dt>
        <dd>{formatINR(totals.mrpTotal)}</dd>
      </div>
      {totals.productSavings > 0 && (
        <div className={row}>
          <dt className="text-muted">Product discount</dt>
          <dd className="text-lime">− {formatINR(totals.productSavings)}</dd>
        </div>
      )}
      <div className={row}>
        <dt className="text-muted">Subtotal</dt>
        <dd>{formatINR(totals.subtotal)}</dd>
      </div>
      {totals.couponDiscount > 0 && (
        <div className={row}>
          <dt className="text-muted">Coupon discount</dt>
          <dd className="text-lime">− {formatINR(totals.couponDiscount)}</dd>
        </div>
      )}
      <div className={row}>
        <dt className="text-muted">Shipping{deliveryLabel ? ` (${deliveryLabel})` : ""}</dt>
        <dd>{totals.shipping === 0 ? <span className="font-semibold text-lime">FREE</span> : formatINR(totals.shipping)}</dd>
      </div>
      {totals.codFee > 0 && (
        <div className={row}>
          <dt className="text-muted">COD handling fee</dt>
          <dd>{formatINR(totals.codFee)}</dd>
        </div>
      )}
      <div className="flex items-end justify-between border-t border-line pt-4">
        <dt className="font-semibold">Total</dt>
        <dd className="text-right">
          <span className="font-display text-2xl font-semibold">{formatINR(totals.total)}</span>
          <span className="block text-xs text-subtle">Inclusive of all taxes</span>
        </dd>
      </div>
      {totals.productSavings + totals.couponDiscount > 0 && (
        <p className="rounded-xl bg-lime/10 px-3 py-2 text-center text-xs font-semibold text-lime">
          You&apos;re saving {formatINR(totals.productSavings + totals.couponDiscount)} on this order 🎉
        </p>
      )}
    </dl>
  );
}
