"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, LayoutGrid, List, SearchX, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Drawer } from "@/components/ui/Modal";
import { Breadcrumbs, EmptyState } from "@/components/ui/misc";
import { CATEGORY_LABELS, GENDER_LABELS, PRICE_MAX, PRICE_MIN, products as allProducts } from "@/data/products";
import { collectionPredicate, filtersFromSearchParams, presetFilters } from "@/features/products/collections";
import { SORT_OPTIONS, countActiveFilters, filterProducts, sortProducts } from "@/features/products/filter-products";
import { cn, formatINR } from "@/lib/utils";
import { useProductStore } from "@/store/product-store";
import type { ProductFilters, SortOption } from "@/types";
import { FilterPanel } from "./FilterPanel";
import { ProductCard } from "./ProductCard";

const PAGE_SIZE = 12;

interface ShopViewProps {
  preset?: Partial<ProductFilters>;
  collection?: string;
  hideGender?: boolean;
  hideCategory?: boolean;
  /** Page title shown with a live result count, e.g. "Men's shoes (14)". */
  title?: string;
  crumbs?: { label: string; href?: string }[];
}

/** Applies URL params (?q=, ?category=…) + page preset to the product store. Lives in its own Suspense leaf. */
function UrlFilterSync({ preset, onSynced }: { preset?: Partial<ProductFilters>; onSynced: () => void }) {
  const searchParams = useSearchParams();
  const resetFilters = useProductStore((s) => s.resetFilters);
  const setSort = useProductStore((s) => s.setSort);
  const key = searchParams.toString();

  useEffect(() => {
    const { filters, sort } = filtersFromSearchParams(new URLSearchParams(key));
    resetFilters({ ...preset, ...filters });
    setSort(sort ?? "featured");
    onSynced();
    // preset is a stable literal per page
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return null;
}

function ActiveChips({ preset }: { preset?: Partial<ProductFilters> }) {
  const filters = useProductStore((s) => s.filters);
  const toggleValue = useProductStore((s) => s.toggleValue);
  const setFlag = useProductStore((s) => s.setFlag);
  const setQuery = useProductStore((s) => s.setQuery);
  const setPriceRange = useProductStore((s) => s.setPriceRange);
  const resetFilters = useProductStore((s) => s.resetFilters);

  const chips: { label: string; onRemove: () => void }[] = [];
  if (filters.query) chips.push({ label: `“${filters.query}”`, onRemove: () => setQuery("") });
  filters.categories
    .filter((c) => !preset?.categories?.includes(c))
    .forEach((c) => chips.push({ label: CATEGORY_LABELS[c], onRemove: () => toggleValue("categories", c) }));
  filters.genders
    .filter((g) => !preset?.genders?.includes(g))
    .forEach((g) => chips.push({ label: GENDER_LABELS[g], onRemove: () => toggleValue("genders", g) }));
  filters.brands.forEach((b) => chips.push({ label: b, onRemove: () => toggleValue("brands", b) }));
  filters.sizes.forEach((s) => chips.push({ label: `UK ${s}`, onRemove: () => toggleValue("sizes", s) }));
  filters.colors.forEach((c) => chips.push({ label: c, onRemove: () => toggleValue("colors", c) }));
  if (filters.priceRange[0] !== PRICE_MIN || filters.priceRange[1] !== PRICE_MAX)
    chips.push({
      label: `${formatINR(filters.priceRange[0])} – ${formatINR(filters.priceRange[1])}`,
      onRemove: () => setPriceRange([PRICE_MIN, PRICE_MAX]),
    });
  if (filters.newArrival) chips.push({ label: "New arrivals", onRemove: () => setFlag("newArrival", false) });
  if (filters.bestSeller) chips.push({ label: "Best sellers", onRemove: () => setFlag("bestSeller", false) });
  if (filters.featured) chips.push({ label: "Featured", onRemove: () => setFlag("featured", false) });
  if (filters.inStockOnly) chips.push({ label: "In stock", onRemove: () => setFlag("inStockOnly", false) });

  if (!chips.length) return null;
  return (
    <div className="mb-6 flex flex-wrap items-center gap-2">
      {chips.map((c) => (
        <button
          key={c.label}
          onClick={c.onRemove}
          className="group inline-flex items-center gap-1.5 rounded-full border border-line bg-card px-3 py-1.5 text-xs font-medium transition hover:border-danger/50"
        >
          {c.label}
          <X className="h-3 w-3 text-subtle group-hover:text-danger" />
        </button>
      ))}
      <button onClick={() => resetFilters(preset)} className="px-2 text-xs font-semibold text-lime hover:underline">
        Clear all
      </button>
    </div>
  );
}

/** Editorial tile that sits inside the product grid, like a printed catalogue spread. */
function PromoTile() {
  return (
    <Link
      href="/collections/best-sellers"
      className="group relative flex h-full min-h-[420px] flex-col justify-end overflow-hidden rounded-xl p-6 md:min-h-0"
    >
      <Image
        src="/images/banners/street-lifestyle.jpg"
        alt=""
        fill
        sizes="(min-width: 1280px) 22vw, (min-width: 768px) 30vw, 100vw"
        className="object-cover transition duration-1000 group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
      <div className="relative">
        <p className="font-display text-2xl font-bold leading-tight text-snow">Made for the season</p>
        <span className="mt-4 flex h-12 w-full items-center justify-center rounded-full bg-snow text-sm font-semibold text-coal transition group-hover:bg-lime group-hover:text-onlime">
          Shop best sellers
        </span>
      </div>
    </Link>
  );
}

function SortSelect({ value, onChange, className }: { value: SortOption; onChange: (v: SortOption) => void; className?: string }) {
  return (
    <label className={cn("relative flex h-12 items-center rounded-lg border-2 border-white/80 bg-surface pl-4 pr-10 text-sm transition focus-within:border-lime", className)}>
      <span className="shrink-0 font-semibold">Sort By:</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as SortOption)}
        className="absolute inset-0 w-full cursor-pointer appearance-none bg-transparent pl-[5.25rem] pr-10 text-sm text-muted outline-none"
      >
        {SORT_OPTIONS.map((o) => (
          <option key={o.value} value={o.value} className="bg-surface text-white">
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 h-4 w-4" />
    </label>
  );
}

export function ShopView({ preset, collection, hideGender, hideCategory, title, crumbs }: ShopViewProps) {
  const [synced, setSynced] = useState(false);
  const [mobileFilters, setMobileFilters] = useState(false);

  const filters = useProductStore((s) => s.filters);
  const sort = useProductStore((s) => s.sort);
  const view = useProductStore((s) => s.view);
  const setSort = useProductStore((s) => s.setSort);
  const setView = useProductStore((s) => s.setView);
  const resetFilters = useProductStore((s) => s.resetFilters);

  const base = useMemo(() => allProducts.filter(collectionPredicate(collection)), [collection]);
  const activeFilters = synced ? filters : presetFilters(preset);
  const activeSort: SortOption = synced ? sort : "featured";

  const results = useMemo(() => sortProducts(filterProducts(base, activeFilters), activeSort), [base, activeFilters, activeSort]);
  const activeCount = synced ? countActiveFilters(filters) - countActiveFilters(presetFilters(preset)) : 0;

  // "Load more" count resets whenever filters or sorting change (derived, no effect needed).
  const pagingKey = useMemo(() => JSON.stringify([activeFilters, activeSort, collection]), [activeFilters, activeSort, collection]);
  const [paging, setPaging] = useState({ key: pagingKey, count: PAGE_SIZE });
  const visible = paging.key === pagingKey ? paging.count : PAGE_SIZE;
  const loadMore = () => setPaging({ key: pagingKey, count: visible + PAGE_SIZE });

  const shown = results.slice(0, visible);
  // The promo tile takes the third grid slot once there are enough products around it.
  const promoAt = view === "grid" && shown.length >= 4 ? 2 : -1;

  return (
    <div className="container-x pb-10 pt-8">
      <Suspense fallback={null}>
        <UrlFilterSync preset={preset} onSynced={() => setSynced(true)} />
      </Suspense>

      {title && (
        <header className="mb-8">
          {crumbs && <Breadcrumbs items={crumbs} />}
          <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
            {title} <span className="align-middle text-base font-medium text-muted" aria-live="polite">({results.length})</span>
          </h1>
        </header>
      )}

      <div className="grid gap-10 lg:grid-cols-[280px_1fr] xl:grid-cols-[320px_1fr] xl:gap-14">
        <aside className="hidden lg:block" aria-label="Filters">
          <div className="sticky top-28 max-h-[calc(100vh-8rem)] overflow-y-auto pb-6 pr-2 scrollbar-none">
            <SortSelect value={activeSort} onChange={setSort} className="mb-6" />
            {activeCount > 0 && (
              <button onClick={() => resetFilters(preset)} className="mb-3 text-sm font-semibold text-lime hover:underline">
                Clear all filters ({activeCount})
              </button>
            )}
            <FilterPanel hideGender={hideGender} hideCategory={hideCategory} />
          </div>
        </aside>

        <div className="min-w-0">
          <div className="mb-5 flex flex-wrap items-center gap-3">
            <Button variant="secondary" className="lg:hidden" onClick={() => setMobileFilters(true)} icon={<SlidersHorizontal className="h-4 w-4" />}>
              Filters{activeCount > 0 && ` (${activeCount})`}
            </Button>
            <SortSelect value={activeSort} onChange={setSort} className="min-w-0 flex-1 lg:hidden" />
            <p className="hidden text-sm text-muted lg:block" aria-live="polite">
              Showing <span className="font-semibold text-white">{Math.min(visible, results.length)}</span> of{" "}
              <span className="font-semibold text-white">{results.length}</span> styles
            </p>
            <div className="ml-auto hidden rounded-full border border-line bg-surface p-1 sm:flex" role="group" aria-label="Layout">
              {(["grid", "list"] as const).map((v) => (
                <button
                  key={v}
                  onClick={() => setView(v)}
                  aria-pressed={view === v}
                  aria-label={`${v} view`}
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-full transition",
                    view === v ? "bg-lime text-onlime" : "text-muted hover:text-white",
                  )}
                >
                  {v === "grid" ? <LayoutGrid className="h-4 w-4" /> : <List className="h-4 w-4" />}
                </button>
              ))}
            </div>
          </div>

          {synced && <ActiveChips preset={preset} />}

          {results.length === 0 ? (
            <EmptyState
              icon={<SearchX className="h-7 w-7" />}
              title="No shoes match these filters"
              description="Try removing a filter or searching for something else."
              action={<Button onClick={() => resetFilters(preset)}>Clear filters</Button>}
            />
          ) : (
            <motion.div
              layout
              className={cn(view === "grid" ? "grid grid-cols-2 gap-x-6 gap-y-14 pt-3 md:grid-cols-3 2xl:grid-cols-4" : "flex flex-col gap-4")}
            >
              <AnimatePresence mode="popLayout" initial={false}>
                {shown.flatMap((p, i) => {
                  const card = (
                    <motion.div
                      key={p.id}
                      layout
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{ duration: 0.35 }}
                    >
                      <ProductCard product={p} layout={view} priority={i < 4} panel />
                    </motion.div>
                  );
                  return i === promoAt
                    ? [
                        <motion.div key="promo" layout className="col-span-2 md:col-span-1">
                          <PromoTile />
                        </motion.div>,
                        card,
                      ]
                    : [card];
                })}
              </AnimatePresence>
            </motion.div>
          )}

          {visible < results.length && (
            <div className="mt-14 flex flex-col items-center gap-3">
              <p className="text-sm text-muted">
                You&apos;ve viewed {visible} of {results.length} styles
              </p>
              <div className="h-1 w-48 overflow-hidden rounded-full bg-white/10">
                <div className="h-full bg-lime" style={{ width: `${(visible / results.length) * 100}%` }} />
              </div>
              <Button variant="outline" size="lg" onClick={loadMore}>
                Load more
              </Button>
            </div>
          )}
        </div>
      </div>

      <Drawer
        open={mobileFilters}
        onClose={() => setMobileFilters(false)}
        side="left"
        title="Filters"
        footer={
          <div className="grid grid-cols-2 gap-3">
            <Button variant="secondary" onClick={() => resetFilters(preset)}>
              Clear all
            </Button>
            <Button onClick={() => setMobileFilters(false)}>Show {results.length}</Button>
          </div>
        }
      >
        <div className="p-5">
          <FilterPanel hideGender={hideGender} hideCategory={hideCategory} />
        </div>
      </Drawer>
    </div>
  );
}
