"use client";

import { create } from "zustand";

interface HydrationState {
  hydrated: boolean;
  setHydrated: () => void;
}

/** Flips to true once every persisted store has been read from LocalStorage. */
export const useHydrationStore = create<HydrationState>((set) => ({
  hydrated: false,
  setHydrated: () => set({ hydrated: true }),
}));

export const useHydrated = () => useHydrationStore((s) => s.hydrated);
