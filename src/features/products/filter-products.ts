import { CATEGORY_LABELS, PRICE_MAX, PRICE_MIN } from "@/data/products";
import { discountPercent } from "@/lib/utils";
import type { Product, ProductFilters, SortOption } from "@/types";

export const DEFAULT_FILTERS: ProductFilters = {
  query: "",
  categories: [],
  genders: [],
  brands: [],
  sizes: [],
  colors: [],
  priceRange: [PRICE_MIN, PRICE_MAX],
  newArrival: false,
  bestSeller: false,
  featured: false,
  inStockOnly: false,
};

export const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "rating", label: "Top Rated" },
  { value: "discount", label: "Biggest Discount" },
];

export function matchesQuery(p: Product, query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const hay = [p.name, p.brand, p.category, CATEGORY_LABELS[p.category], p.gender, p.description, ...p.colors.map((c) => c.name), ...p.tags]
    .join(" ")
    .toLowerCase();
  return q.split(/\s+/).every((term) => hay.includes(term));
}

export function filterProducts(list: Product[], f: ProductFilters): Product[] {
  return list.filter((p) => {
    if (!matchesQuery(p, f.query)) return false;
    if (f.categories.length && !f.categories.includes(p.category)) return false;
    if (f.genders.length) {
      // Unisex pairs appear under both Men and Women.
      const ok = f.genders.includes(p.gender) || (p.gender === "unisex" && f.genders.some((g) => g === "men" || g === "women"));
      if (!ok) return false;
    }
    if (f.brands.length && !f.brands.includes(p.brand)) return false;
    if (f.sizes.length && !f.sizes.some((s) => p.sizes.includes(s) && !p.unavailableSizes?.includes(s))) return false;
    if (f.colors.length && !p.colors.some((c) => f.colors.includes(c.name))) return false;
    if (p.price < f.priceRange[0] || p.price > f.priceRange[1]) return false;
    if (f.newArrival && !p.newArrival) return false;
    if (f.bestSeller && !p.bestSeller) return false;
    if (f.featured && !p.featured) return false;
    if (f.inStockOnly && p.stock <= 0) return false;
    return true;
  });
}

export function sortProducts(list: Product[], sort: SortOption): Product[] {
  const arr = [...list];
  switch (sort) {
    case "newest":
      return arr.sort((a, b) => b.releaseDate.localeCompare(a.releaseDate));
    case "price-asc":
      return arr.sort((a, b) => a.price - b.price);
    case "price-desc":
      return arr.sort((a, b) => b.price - a.price);
    case "rating":
      return arr.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
    case "discount":
      return arr.sort((a, b) => discountPercent(b.price, b.originalPrice) - discountPercent(a.price, a.originalPrice));
    case "featured":
    default:
      return arr.sort(
        (a, b) =>
          Number(b.featured) - Number(a.featured) ||
          Number(b.bestSeller) - Number(a.bestSeller) ||
          b.rating - a.rating,
      );
  }
}

export function countActiveFilters(f: ProductFilters) {
  return (
    (f.query ? 1 : 0) +
    f.categories.length +
    f.genders.length +
    f.brands.length +
    f.sizes.length +
    f.colors.length +
    (f.priceRange[0] !== PRICE_MIN || f.priceRange[1] !== PRICE_MAX ? 1 : 0) +
    (f.newArrival ? 1 : 0) +
    (f.bestSeller ? 1 : 0) +
    (f.featured ? 1 : 0) +
    (f.inStockOnly ? 1 : 0)
  );
}
