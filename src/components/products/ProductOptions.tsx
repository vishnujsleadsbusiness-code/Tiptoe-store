"use client";

import { Check } from "lucide-react";
import { formatSize } from "@/data/products";
import { cn } from "@/lib/utils";
import type { Product } from "@/types";

export function SizeSelector({
  product,
  value,
  onChange,
  error,
  onOpenGuide,
}: {
  product: Product;
  value: number | null;
  onChange: (size: number) => void;
  error?: string;
  onOpenGuide?: () => void;
}) {
  return (
    <fieldset>
      <div className="mb-3 flex items-center justify-between">
        <legend className="text-sm font-semibold">
          Size <span className="font-normal text-subtle">(UK)</span>
          {value !== null && <span className="ml-2 font-normal text-lime">{formatSize(value, product.gender)}</span>}
        </legend>
        {onOpenGuide && (
          <button type="button" onClick={onOpenGuide} className="text-sm text-muted underline underline-offset-4 transition hover:text-lime">
            Size guide
          </button>
        )}
      </div>
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-5" role="radiogroup" aria-invalid={!!error}>
        {product.sizes.map((s) => {
          const unavailable = product.unavailableSizes?.includes(s);
          const selected = value === s;
          return (
            <button
              key={s}
              type="button"
              role="radio"
              aria-checked={selected}
              disabled={unavailable}
              onClick={() => onChange(s)}
              className={cn(
                "relative h-12 rounded-xl border text-sm font-semibold transition",
                selected
                  ? "border-lime bg-lime text-onlime"
                  : "border-line bg-surface text-white hover:border-white/40",
                unavailable && "cursor-not-allowed text-subtle line-through opacity-40 hover:border-line",
                error && !selected && "border-danger/50",
              )}
            >
              {formatSize(s, product.gender).replace("UK ", "")}
            </button>
          );
        })}
      </div>
      {error && (
        <p role="alert" className="mt-2 text-xs font-medium text-danger">
          {error}
        </p>
      )}
    </fieldset>
  );
}

export function ColorSelector({
  product,
  value,
  onChange,
  error,
}: {
  product: Product;
  value: string | null;
  onChange: (color: string) => void;
  error?: string;
}) {
  return (
    <fieldset>
      <legend className="mb-3 text-sm font-semibold">
        Colour {value && <span className="ml-2 font-normal text-lime">{value}</span>}
      </legend>
      <div className="flex flex-wrap gap-3" role="radiogroup">
        {product.colors.map((c) => {
          const selected = value === c.name;
          const light = isLight(c.hex);
          return (
            <button
              key={c.name}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={c.name}
              title={c.name}
              onClick={() => onChange(c.name)}
              className={cn(
                "relative flex h-11 w-11 items-center justify-center rounded-full border-2 transition",
                selected ? "border-lime ring-4 ring-lime/20" : "border-transparent hover:border-white/40",
                error && !selected && "border-danger/50",
              )}
            >
              <span className="h-8 w-8 rounded-full border border-white/15" style={{ backgroundColor: c.hex }} />
              {selected && <Check className={cn("absolute h-4 w-4", light ? "text-coal" : "text-snow")} strokeWidth={3} />}
            </button>
          );
        })}
      </div>
      {error && (
        <p role="alert" className="mt-2 text-xs font-medium text-danger">
          {error}
        </p>
      )}
    </fieldset>
  );
}

export function isLight(hex: string) {
  const n = parseInt(hex.replace("#", ""), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return 0.299 * r + 0.587 * g + 0.114 * b > 170;
}
