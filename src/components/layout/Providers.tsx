"use client";

import { useEffect, type ReactNode } from "react";
import { MotionConfig } from "framer-motion";
import { useAuthStore } from "@/store/auth-store";
import { useCartStore } from "@/store/cart-store";
import { useHydrationStore } from "@/store/hydration-store";
import { useOrderStore } from "@/store/order-store";
import { useWishlistStore } from "@/store/wishlist-store";
import { Toaster } from "./Toaster";

/** Reads every persisted store from LocalStorage once the app has mounted. */
function StoreHydrator() {
  useEffect(() => {
    Promise.all([
      useAuthStore.persist.rehydrate(),
      useCartStore.persist.rehydrate(),
      useWishlistStore.persist.rehydrate(),
      useOrderStore.persist.rehydrate(),
    ]).then(() => {
      useOrderStore.getState().seedDemoOrders();
      useHydrationStore.getState().setHydrated();
    });

    // Keep tabs in sync.
    const onStorage = (e: StorageEvent) => {
      if (!e.key?.startsWith("tiptoe-")) return;
      useAuthStore.persist.rehydrate();
      useCartStore.persist.rehydrate();
      useWishlistStore.persist.rehydrate();
      useOrderStore.persist.rehydrate();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
  return null;
}

export function Providers({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <StoreHydrator />
      {children}
      <Toaster />
    </MotionConfig>
  );
}
