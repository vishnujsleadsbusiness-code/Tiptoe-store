import { createJSONStorage } from "zustand/middleware";

/**
 * LocalStorage-backed JSON storage. Every persisted store uses
 * `skipHydration: true`, and <StoreHydrator /> rehydrates them after mount,
 * so the server HTML and the first client render always match.
 */
export const localJSONStorage = createJSONStorage(() => localStorage);

export const STORAGE_KEYS = {
  auth: "tiptoe-auth",
  cart: "tiptoe-cart",
  wishlist: "tiptoe-wishlist",
  orders: "tiptoe-orders",
  prefs: "tiptoe-prefs",
} as const;

export const SESSION_FLAG = "tiptoe-session";
