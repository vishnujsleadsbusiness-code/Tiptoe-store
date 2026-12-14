import { coupons, siteConfig } from "@/data/site";
import type { CartItem, Coupon, DeliveryMethod, PaymentMethod, Totals } from "@/types";

export function findCoupon(code: string | null | undefined): Coupon | undefined {
  if (!code) return undefined;
  return coupons.find((c) => c.code === code.trim().toUpperCase());
}

export function validateCoupon(code: string, subtotal: number): { ok: true; coupon: Coupon } | { ok: false; message: string } {
  const coupon = findCoupon(code);
  if (!coupon) return { ok: false, message: "This coupon code is not valid." };
  if (subtotal < coupon.minSubtotal) {
    return {
      ok: false,
      message: `Add items worth ₹${(coupon.minSubtotal - subtotal).toLocaleString("en-IN")} more to use ${coupon.code}.`,
    };
  }
  return { ok: true, coupon };
}

export function shippingFor(subtotal: number, delivery: DeliveryMethod, coupon?: Coupon) {
  if (subtotal === 0) return 0;
  if (coupon?.type === "shipping") return 0;
  if (delivery === "express") return siteConfig.expressShipping;
  return subtotal >= siteConfig.freeShippingThreshold ? 0 : siteConfig.standardShipping;
}

export function computeTotals(
  items: CartItem[],
  couponCode: string | null,
  delivery: DeliveryMethod = "standard",
  payment: PaymentMethod = "card",
): Totals {
  const itemCount = items.reduce((n, i) => n + i.quantity, 0);
  const subtotal = items.reduce((n, i) => n + i.price * i.quantity, 0);
  const mrpTotal = items.reduce((n, i) => n + Math.max(i.originalPrice, i.price) * i.quantity, 0);

  let coupon = findCoupon(couponCode);
  if (coupon && subtotal < coupon.minSubtotal) coupon = undefined;

  let couponDiscount = 0;
  if (coupon?.type === "percent") {
    couponDiscount = Math.round((subtotal * coupon.value) / 100);
    if (coupon.maxDiscount) couponDiscount = Math.min(couponDiscount, coupon.maxDiscount);
  } else if (coupon?.type === "flat") {
    couponDiscount = Math.min(coupon.value, subtotal);
  }

  const shipping = shippingFor(subtotal, delivery, coupon);
  const codFee = payment === "cod" && subtotal > 0 ? siteConfig.codFee : 0;

  return {
    itemCount,
    subtotal,
    mrpTotal,
    productSavings: mrpTotal - subtotal,
    couponDiscount,
    shipping,
    codFee,
    total: Math.max(0, subtotal - couponDiscount + shipping + codFee),
  };
}
