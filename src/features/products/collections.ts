import { getCollection } from "@/data/site";
import type { Product, ProductFilters, SortOption } from "@/types";
import { DEFAULT_FILTERS } from "./filter-products";

/** Base predicate for a collection page (applied before user filters). */
export function collectionPredicate(slug: string | undefined): (p: Product) => boolean {
  const c = slug ? getCollection(slug) : undefined;
  if (!c) return () => true;
  const { categories, genders, flag } = c.filter;
  return (p) => {
    if (categories?.length && !categories.includes(p.category)) return false;
    if (genders?.length && !genders.includes(p.gender) && !(p.gender === "unisex" && genders.some((g) => g !== "kids"))) return false;
    if (flag === "3d") return !!p.model3d;
    if (flag) return Boolean(p[flag]);
    return true;
  };
}

const SORTS: SortOption[] = ["featured", "newest", "price-asc", "price-desc", "rating", "discount"];

/** Parses shop URL params (?q=&category=&gender=&brand=&sort=&new=1&best=1&featured=1). */
export function filtersFromSearchParams(sp: URLSearchParams): { filters: Partial<ProductFilters>; sort?: SortOption } {
  const list = (key: string) =>
    sp
      .getAll(key)
      .flatMap((v) => v.split(","))
      .map((v) => v.trim())
      .filter(Boolean);
  const filters: Partial<ProductFilters> = {};
  const q = sp.get("q");
  if (q) filters.query = q;
  const categories = list("category");
  if (categories.length) filters.categories = categories as ProductFilters["categories"];
  const genders = list("gender");
  if (genders.length) filters.genders = genders as ProductFilters["genders"];
  const brands = list("brand");
  if (brands.length) filters.brands = brands;
  if (sp.get("new") === "1") filters.newArrival = true;
  if (sp.get("best") === "1") filters.bestSeller = true;
  if (sp.get("featured") === "1") filters.featured = true;
  const sort = sp.get("sort") as SortOption | null;
  return { filters, sort: sort && SORTS.includes(sort) ? sort : undefined };
}

export function presetFilters(preset?: Partial<ProductFilters>): ProductFilters {
  return { ...DEFAULT_FILTERS, ...preset };
}
