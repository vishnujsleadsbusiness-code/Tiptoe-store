"use client";

import { create } from "zustand";
import { products as allProducts } from "@/data/products";
import { DEFAULT_FILTERS, filterProducts, sortProducts } from "@/features/products/filter-products";
import type { Category, Gender, Product, ProductFilters, SortOption } from "@/types";

type ToggleKey = "categories" | "genders" | "brands" | "sizes" | "colors";
type FlagKey = "newArrival" | "bestSeller" | "featured" | "inStockOnly";

interface ProductState {
  products: Product[];
  filters: ProductFilters;
  sort: SortOption;
  view: "grid" | "list";
  setQuery: (query: string) => void;
  toggleValue: <K extends ToggleKey>(key: K, value: ProductFilters[K][number]) => void;
  setFlag: (key: FlagKey, value: boolean) => void;
  setPriceRange: (range: [number, number]) => void;
  setFilters: (partial: Partial<ProductFilters>) => void;
  resetFilters: (keep?: Partial<ProductFilters>) => void;
  setSort: (sort: SortOption) => void;
  setView: (view: "grid" | "list") => void;
  search: (query: string) => Product[];
}

export const useProductStore = create<ProductState>((set, get) => ({
  products: allProducts,
  filters: DEFAULT_FILTERS,
  sort: "featured",
  view: "grid",

  setQuery: (query) => set({ filters: { ...get().filters, query } }),

  toggleValue: (key, value) => {
    const current = get().filters[key] as (string | number)[];
    const next = current.includes(value as string | number)
      ? current.filter((v) => v !== value)
      : [...current, value as string | number];
    set({ filters: { ...get().filters, [key]: next } });
  },

  setFlag: (key, value) => set({ filters: { ...get().filters, [key]: value } }),
  setPriceRange: (priceRange) => set({ filters: { ...get().filters, priceRange } }),
  setFilters: (partial) => set({ filters: { ...get().filters, ...partial } }),
  resetFilters: (keep) => set({ filters: { ...DEFAULT_FILTERS, ...keep } }),
  setSort: (sort) => set({ sort }),
  setView: (view) => set({ view }),

  search: (query) => filterProducts(get().products, { ...DEFAULT_FILTERS, query }).slice(0, 8),
}));

export function useFilteredProducts(): Product[] {
  const products = useProductStore((s) => s.products);
  const filters = useProductStore((s) => s.filters);
  const sort = useProductStore((s) => s.sort);
  return sortProducts(filterProducts(products, filters), sort);
}

export type { Category, Gender };
