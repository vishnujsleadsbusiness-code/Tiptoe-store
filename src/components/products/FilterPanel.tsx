"use client";

import { useState, type ReactNode } from "react";
import { Minus, Plus } from "lucide-react";
import { Checkbox } from "@/components/ui/Input";
import { CATEGORY_LABELS, GENDER_LABELS, PRICE_MAX, PRICE_MIN, allColors, allSizes, brands } from "@/data/products";
import { cn, formatINR } from "@/lib/utils";
import { useProductStore } from "@/store/product-store";
import type { Category, Gender } from "@/types";
import { isLight } from "./ProductOptions";

function Group({ title, children, defaultOpen = false, count = 0 }: { title: string; children: ReactNode; defaultOpen?: boolean; count?: number }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-line">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between py-5 text-left text-base font-semibold transition hover:text-lime"
        aria-expanded={open}
      >
        <span className="flex items-center gap-2">
          {title}
          {count > 0 && <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-lime px-1.5 text-[11px] font-bold text-onlime">{count}</span>}
        </span>
        {open ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
      </button>
      {open && <div className="pb-6">{children}</div>}
    </div>
  );
}

/** Quick price bands shown as checkboxes; picking one replaces the current range. */
const PRICE_BANDS: { label: string; range: [number, number] }[] = [
  { label: "Under ₹3,000", range: [PRICE_MIN, 2999] },
  { label: "₹3,000 – ₹5,999", range: [3000, 5999] },
  { label: "₹6,000 – ₹9,999", range: [6000, 9999] },
  { label: "₹10,000 & above", range: [10000, PRICE_MAX] },
];

function PriceBands() {
  const range = useProductStore((s) => s.filters.priceRange);
  const setPriceRange = useProductStore((s) => s.setPriceRange);
  return (
    <div className="flex flex-col gap-3">
      {PRICE_BANDS.map((b) => {
        const on = range[0] === b.range[0] && range[1] === b.range[1];
        return (
          <Checkbox
            key={b.label}
            label={b.label}
            checked={on}
            onChange={() => setPriceRange(on ? [PRICE_MIN, PRICE_MAX] : b.range)}
          />
        );
      })}
    </div>
  );
}

export function PriceRange() {
  const range = useProductStore((s) => s.filters.priceRange);
  const setPriceRange = useProductStore((s) => s.setPriceRange);
  const [min, max] = range;
  const step = 500;
  const pct = (v: number) => ((v - PRICE_MIN) / (PRICE_MAX - PRICE_MIN)) * 100;
  const thumb =
    "pointer-events-none absolute inset-0 h-1.5 w-full appearance-none bg-transparent [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:cursor-grab [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-4 [&::-webkit-slider-thumb]:border-ink [&::-webkit-slider-thumb]:bg-lime [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:cursor-grab [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-4 [&::-moz-range-thumb]:border-ink [&::-moz-range-thumb]:bg-lime";

  return (
    <div>
      <div className="relative mx-1 mt-2 h-1.5 rounded-full bg-white/10">
        <div className="absolute h-full rounded-full bg-lime" style={{ left: `${pct(min)}%`, right: `${100 - pct(max)}%` }} />
        <input
          type="range"
          min={PRICE_MIN}
          max={PRICE_MAX}
          step={step}
          value={min}
          onChange={(e) => setPriceRange([Math.min(Number(e.target.value), max - step), max])}
          className={thumb}
          aria-label="Minimum price"
        />
        <input
          type="range"
          min={PRICE_MIN}
          max={PRICE_MAX}
          step={step}
          value={max}
          onChange={(e) => setPriceRange([min, Math.max(Number(e.target.value), min + step)])}
          className={thumb}
          aria-label="Maximum price"
        />
      </div>
      <div className="mt-4 flex items-center justify-between text-sm">
        <span className="rounded-lg border border-line bg-surface px-3 py-1.5">{formatINR(min)}</span>
        <span className="text-subtle">—</span>
        <span className="rounded-lg border border-line bg-surface px-3 py-1.5">{formatINR(max)}</span>
      </div>
    </div>
  );
}

export function FilterPanel({ hideGender, hideCategory }: { hideGender?: boolean; hideCategory?: boolean }) {
  const filters = useProductStore((s) => s.filters);
  const toggleValue = useProductStore((s) => s.toggleValue);
  const setFlag = useProductStore((s) => s.setFlag);

  const flags = [filters.newArrival, filters.bestSeller, filters.featured, filters.inStockOnly].filter(Boolean).length;
  const priceOn = filters.priceRange[0] !== PRICE_MIN || filters.priceRange[1] !== PRICE_MAX ? 1 : 0;

  return (
    <div className="border-t border-line">
      {!hideGender && (
        <Group title="Gender" count={filters.genders.length}>
          <div className="flex flex-col gap-3">
            {(["men", "women", "kids", "unisex"] as Gender[]).map((g) => (
              <Checkbox key={g} label={GENDER_LABELS[g]} checked={filters.genders.includes(g)} onChange={() => toggleValue("genders", g)} />
            ))}
          </div>
        </Group>
      )}

      {!hideCategory && (
        <Group title="Use" count={filters.categories.length}>
          <div className="flex flex-col gap-3">
            {(Object.keys(CATEGORY_LABELS) as Category[]).map((c) => (
              <Checkbox key={c} label={CATEGORY_LABELS[c]} checked={filters.categories.includes(c)} onChange={() => toggleValue("categories", c)} />
            ))}
          </div>
        </Group>
      )}

      <Group title="Product type" count={flags}>
        <div className="flex flex-col gap-3">
          <Checkbox label="New arrivals" checked={filters.newArrival} onChange={(e) => setFlag("newArrival", e.target.checked)} />
          <Checkbox label="Best sellers" checked={filters.bestSeller} onChange={(e) => setFlag("bestSeller", e.target.checked)} />
          <Checkbox label="Featured" checked={filters.featured} onChange={(e) => setFlag("featured", e.target.checked)} />
          <Checkbox label="In stock only" checked={filters.inStockOnly} onChange={(e) => setFlag("inStockOnly", e.target.checked)} />
        </div>
      </Group>

      <Group title="Size (UK)" count={filters.sizes.length}>
        <div className="grid grid-cols-4 gap-2">
          {allSizes.map((s) => {
            const on = filters.sizes.includes(s);
            return (
              <button
                key={s}
                type="button"
                onClick={() => toggleValue("sizes", s)}
                aria-pressed={on}
                className={cn(
                  "h-10 rounded-lg border text-sm font-medium transition",
                  on ? "border-lime bg-lime text-onlime" : "border-line bg-surface hover:border-white/40",
                )}
              >
                {s}
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-xs text-subtle">Kids sizes 10–13 are child (C) sizes; 1–2 are youth (Y).</p>
      </Group>

      <Group title="Price" defaultOpen count={priceOn}>
        <PriceBands />
        <p className="mb-1 mt-6 text-xs font-semibold uppercase tracking-wider text-subtle">Custom range</p>
        <PriceRange />
      </Group>

      <Group title="Colour" count={filters.colors.length}>
        <div className="grid grid-cols-6 gap-2.5">
          {allColors.map((c) => {
            const on = filters.colors.includes(c.name);
            return (
              <button
                key={c.name}
                type="button"
                onClick={() => toggleValue("colors", c.name)}
                aria-pressed={on}
                aria-label={c.name}
                title={c.name}
                className={cn(
                  "relative flex h-9 w-9 items-center justify-center rounded-full border-2 transition",
                  on ? "border-lime" : "border-transparent hover:border-white/40",
                )}
              >
                <span className="h-7 w-7 rounded-full border border-white/15" style={{ backgroundColor: c.hex }} />
                {on && (
                  <span className={cn("absolute text-[10px] font-black", isLight(c.hex) ? "text-coal" : "text-snow")}>✓</span>
                )}
              </button>
            );
          })}
        </div>
      </Group>
      <Group title="Brand" count={filters.brands.length}>
        <div className="flex flex-col gap-3">
          {brands.map((b) => (
            <Checkbox key={b} label={b} checked={filters.brands.includes(b)} onChange={() => toggleValue("brands", b)} />
          ))}
        </div>
      </Group>
    </div>
  );
}
