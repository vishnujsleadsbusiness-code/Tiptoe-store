"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { computeTotals, validateCoupon } from "@/lib/pricing";
import type { CartItem, DeliveryMethod, PaymentMethod, Totals } from "@/types";
import { STORAGE_KEYS, localJSONStorage } from "./storage";

export type NewCartItem = Omit<CartItem, "key" | "quantity">;

type Result = { ok: true; message: string } | { ok: false; message: string };

interface CartState {
  items: CartItem[];
  couponCode: string | null;
  addItem: (item: NewCartItem, quantity?: number) => Result;
  removeItem: (key: string) => void;
  updateQuantity: (key: string, quantity: number) => void;
  clearCart: () => void;
  applyCoupon: (code: string) => Result;
  removeCoupon: () => void;
  getSubtotal: () => number;
  getTotals: (delivery?: DeliveryMethod, payment?: PaymentMethod) => Totals;
}

export function cartKey(productId: string, size: number, color: string, customization?: string) {
  return [productId, size, color, customization ?? ""].join("|");
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      couponCode: null,

      addItem: (item, quantity = 1) => {
        const key = cartKey(item.productId, item.size, item.color, item.customization);
        const existing = get().items.find((i) => i.key === key);
        if (existing) {
          const nextQty = Math.min(existing.quantity + quantity, item.maxQuantity);
          if (nextQty === existing.quantity) {
            return { ok: false, message: `Only ${item.maxQuantity} available in this size.` };
          }
          set({ items: get().items.map((i) => (i.key === key ? { ...i, quantity: nextQty } : i)) });
          return { ok: true, message: "Quantity updated in your bag." };
        }
        set({ items: [{ ...item, key, quantity: Math.min(quantity, item.maxQuantity) }, ...get().items] });
        return { ok: true, message: "Added to your bag." };
      },

      removeItem: (key) => {
        const items = get().items.filter((i) => i.key !== key);
        set({ items, couponCode: items.length ? get().couponCode : null });
      },

      updateQuantity: (key, quantity) => {
        if (quantity < 1) return get().removeItem(key);
        set({
          items: get().items.map((i) => (i.key === key ? { ...i, quantity: Math.min(quantity, i.maxQuantity) } : i)),
        });
      },

      clearCart: () => set({ items: [], couponCode: null }),

      applyCoupon: (code) => {
        const res = validateCoupon(code, get().getSubtotal());
        if (!res.ok) return res;
        set({ couponCode: res.coupon.code });
        return { ok: true, message: `${res.coupon.code} applied — ${res.coupon.label}.` };
      },

      removeCoupon: () => set({ couponCode: null }),

      getSubtotal: () => get().items.reduce((n, i) => n + i.price * i.quantity, 0),

      getTotals: (delivery = "standard", payment = "card") =>
        computeTotals(get().items, get().couponCode, delivery, payment),
    }),
    {
      name: STORAGE_KEYS.cart,
      storage: localJSONStorage,
      skipHydration: true,
      partialize: (s) => ({ items: s.items, couponCode: s.couponCode }),
    },
  ),
);

/** Reactive totals for components. */
export function useCartTotals(delivery: DeliveryMethod = "standard", payment: PaymentMethod = "card") {
  const items = useCartStore((s) => s.items);
  const couponCode = useCartStore((s) => s.couponCode);
  return computeTotals(items, couponCode, delivery, payment);
}

export const useCartCount = () => useCartStore((s) => s.items.reduce((n, i) => n + i.quantity, 0));
