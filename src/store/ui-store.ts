"use client";

import { create } from "zustand";

interface UIState {
  cartOpen: boolean;
  searchOpen: boolean;
  mobileNavOpen: boolean;
  quickViewSlug: string | null;
  setCartOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  setMobileNavOpen: (open: boolean) => void;
  openQuickView: (slug: string) => void;
  closeQuickView: () => void;
  closeAll: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  cartOpen: false,
  searchOpen: false,
  mobileNavOpen: false,
  quickViewSlug: null,
  setCartOpen: (cartOpen) => set({ cartOpen, searchOpen: false, mobileNavOpen: false }),
  setSearchOpen: (searchOpen) => set({ searchOpen, cartOpen: false, mobileNavOpen: false }),
  setMobileNavOpen: (mobileNavOpen) => set({ mobileNavOpen, cartOpen: false, searchOpen: false }),
  openQuickView: (slug) => set({ quickViewSlug: slug, cartOpen: false, searchOpen: false, mobileNavOpen: false }),
  closeQuickView: () => set({ quickViewSlug: null }),
  closeAll: () => set({ cartOpen: false, searchOpen: false, mobileNavOpen: false, quickViewSlug: null }),
}));
