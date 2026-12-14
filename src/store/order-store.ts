"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { getProductBySlug } from "@/data/products";
import { formatSize } from "@/data/products";
import { computeTotals } from "@/lib/pricing";
import type { CartItem, DeliveryMethod, Order, OrderShippingAddress, PaymentMethod } from "@/types";
import { DEMO_USER_ID } from "./auth-store";
import { STORAGE_KEYS, localJSONStorage } from "./storage";

export interface PlaceOrderInput {
  userId: string;
  items: CartItem[];
  shippingAddress: OrderShippingAddress;
  delivery: DeliveryMethod;
  payment: Order["payment"];
  coupon: string | null;
}

interface OrderState {
  orders: Order[];
  seededDemo: boolean;
  placeOrder: (input: PlaceOrderInput) => Order;
  getOrdersForUser: (userId: string) => Order[];
  getOrder: (id: string) => Order | undefined;
  cancelOrder: (id: string, reason: string) => void;
  seedDemoOrders: () => void;
}

function orderNumber() {
  const n = Math.floor(100000 + Math.random() * 900000);
  return `TT-${new Date().getFullYear()}-${n}`;
}

function estimate(placedAt: number, delivery: DeliveryMethod) {
  const days = delivery === "express" ? 2 : 5;
  return new Date(placedAt + days * 86400000).toISOString();
}

function lineFromSlug(slug: string, size: number, colorIndex = 0, quantity = 1): CartItem | null {
  const p = getProductBySlug(slug);
  if (!p) return null;
  const color = p.colors[colorIndex] ?? p.colors[0];
  return {
    key: `${p.id}|${size}|${color.name}|`,
    productId: p.id,
    slug: p.slug,
    name: p.name,
    brand: p.brand,
    image: p.images[0],
    price: p.price,
    originalPrice: p.originalPrice,
    size,
    sizeLabel: formatSize(size, p.gender),
    color: color.name,
    colorHex: color.hex,
    quantity,
    maxQuantity: Math.min(10, p.stock),
  };
}

export const useOrderStore = create<OrderState>()(
  persist(
    (set, get) => ({
      orders: [],
      seededDemo: false,

      placeOrder: (input) => {
        const now = Date.now();
        const order: Order = {
          id: `ord_${now.toString(36)}${Math.random().toString(36).slice(2, 6)}`,
          number: orderNumber(),
          userId: input.userId,
          items: input.items,
          shippingAddress: input.shippingAddress,
          delivery: input.delivery,
          payment: input.payment,
          coupon: input.coupon,
          totals: computeTotals(input.items, input.coupon, input.delivery, input.payment.method as PaymentMethod),
          placedAt: new Date(now).toISOString(),
          estimatedDelivery: estimate(now, input.delivery),
        };
        set({ orders: [order, ...get().orders] });
        return order;
      },

      getOrdersForUser: (userId) =>
        get()
          .orders.filter((o) => o.userId === userId)
          .sort((a, b) => b.placedAt.localeCompare(a.placedAt)),

      getOrder: (id) => get().orders.find((o) => o.id === id),

      cancelOrder: (id, reason) =>
        set({
          orders: get().orders.map((o) =>
            o.id === id ? { ...o, cancelledAt: new Date().toISOString(), cancelReason: reason } : o,
          ),
        }),

      /** Gives the demo account a realistic order history on first run. */
      seedDemoOrders: () => {
        if (get().seededDemo) return;
        const now = Date.now();
        const address: OrderShippingAddress = {
          fullName: "Aarav Mehta",
          email: "demo@tiptoe.in",
          phone: "9876543210",
          line1: "Flat 1204, Skyline Residency",
          line2: "100 Feet Road, Indiranagar",
          city: "Bengaluru",
          state: "Karnataka",
          pincode: "560038",
        };
        const make = (
          ageMinutes: number,
          lines: (CartItem | null)[],
          delivery: DeliveryMethod,
          payment: Order["payment"],
          coupon: string | null,
          num: string,
        ): Order => {
          const placed = now - ageMinutes * 60000;
          const items = lines.filter(Boolean) as CartItem[];
          return {
            id: `ord_demo_${num}`,
            number: `TT-2026-${num}`,
            userId: DEMO_USER_ID,
            items,
            shippingAddress: address,
            delivery,
            payment,
            coupon,
            totals: computeTotals(items, coupon, delivery, payment.method),
            placedAt: new Date(placed).toISOString(),
            estimatedDelivery: estimate(placed, delivery),
          };
        };
        const demo: Order[] = [
          make(180, [lineFromSlug("vertex-one-midnight", 9, 0)], "express", { method: "card", cardLast4: "4242", cardBrand: "Visa" }, "SOLE10", "418273"),
          make(
            60 * 24 * 6,
            [lineFromSlug("shadow-low", 9, 0), lineFromSlug("burgundy-skate", 9, 0, 1)],
            "standard",
            { method: "cod" },
            null,
            "390615",
          ),
          {
            ...make(60 * 24 * 20, [lineFromSlug("cloud-574", 6, 1)], "standard", { method: "card", cardLast4: "1881", cardBrand: "Mastercard" }, null, "305552"),
            cancelledAt: new Date(now - 60 * 24 * 19.9 * 60000).toISOString(),
            cancelReason: "Ordered the wrong size",
          },
        ];
        set({ orders: [...get().orders, ...demo], seededDemo: true });
      },
    }),
    { name: STORAGE_KEYS.orders, storage: localJSONStorage, skipHydration: true },
  ),
);
