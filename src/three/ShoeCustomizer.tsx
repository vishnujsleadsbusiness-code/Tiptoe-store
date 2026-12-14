"use client";

import { useState } from "react";
import { Check, Palette, RotateCcw, ShoppingBag, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Price } from "@/components/ui/misc";
import { SizeSelector } from "@/components/products/ProductOptions";
import { useAddToCart } from "@/features/cart/useAddToCart";
import { cn } from "@/lib/utils";
import type { ModelVariant, Product } from "@/types";
import { MODEL_VARIANTS, type Finish } from "./ShoeModel";
import { ShoeViewer } from "./ShoeViewer";

export const TINTS: { id: string; label: string; hex: string | null }[] = [
  { id: "none", label: "Original", hex: null },
  { id: "lime", label: "Lime", hex: "#C6FF00" },
  { id: "crimson", label: "Crimson", hex: "#FF3B5C" },
  { id: "cobalt", label: "Cobalt", hex: "#4F7BFF" },
  { id: "violet", label: "Violet", hex: "#A66BFF" },
  { id: "sunset", label: "Sunset", hex: "#FF8A3D" },
  { id: "arctic", label: "Arctic", hex: "#9EE7FF" },
];

export const FINISHES: { id: Finish; label: string; hint: string }[] = [
  { id: "matte", label: "Matte", hint: "Soft, no sheen" },
  { id: "satin", label: "Satin", hint: "Factory finish" },
  { id: "gloss", label: "Gloss", hint: "Wet-look shine" },
  { id: "metallic", label: "Metallic", hint: "Chrome reflections" },
];

/** Maps a material variant to the closest catalogue colour name. */
const VARIANT_COLOR_MATCH: Record<ModelVariant, RegExp> = {
  midnight: /midnight|navy|black/i,
  beach: /cream|tan|sand|ivory/i,
  street: /white|red/i,
};

const label = (v: ModelVariant) => MODEL_VARIANTS.find((m) => m.id === v)?.label ?? v;

export function ShoeCustomizer({ product }: { product: Product }) {
  const initialVariant: ModelVariant = product.modelVariant ?? "midnight";
  const [variant, setVariant] = useState<ModelVariant>(initialVariant);
  const [tintId, setTintId] = useState("none");
  const [finish, setFinish] = useState<Finish>("satin");
  const [glow, setGlow] = useState(false);
  const [size, setSize] = useState<number | null>(null);
  const [sizeError, setSizeError] = useState<string>();
  const addToCart = useAddToCart();

  const tint = TINTS.find((t) => t.id === tintId) ?? TINTS[0];
  const finishLabel = FINISHES.find((f) => f.id === finish)?.label ?? finish;

  const summaryParts = [
    label(variant),
    tint.hex ? `${tint.label} tint` : null,
    `${finishLabel} finish`,
    glow ? "Neon glow" : null,
  ].filter(Boolean);
  const summary = `Custom: ${summaryParts.join(" · ")}`;
  const isDefault = variant === initialVariant && tintId === "none" && finish === "satin" && !glow;

  const reset = () => {
    setVariant(initialVariant);
    setTintId("none");
    setFinish("satin");
    setGlow(false);
  };

  const onAdd = () => {
    if (size === null) {
      setSizeError("Please select a size for your custom pair.");
    }
    const color = product.colors.find((c) => VARIANT_COLOR_MATCH[variant].test(c.name)) ?? product.colors[0];
    const errors = addToCart(product, {
      size,
      color: color?.name ?? null,
      quantity: 1,
      customization: isDefault ? undefined : summary,
    });
    if (errors?.size) setSizeError(errors.size);
  };

  return (
    <section className="grid overflow-hidden rounded-3xl border border-line bg-surface lg:grid-cols-[1.35fr_1fr]" aria-labelledby="customizer-title">
      <div className="relative aspect-square min-h-[340px] lg:aspect-auto lg:min-h-[620px]">
        <ShoeViewer product={product} variant={variant} tint={tint.hex} finish={finish} glow={glow} />
      </div>

      <div className="flex flex-col gap-7 border-t border-line p-6 sm:p-8 lg:border-l lg:border-t-0">
        <div>
          <p className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.25em] text-lime">
            <Palette className="h-4 w-4" /> 3D Customiser
          </p>
          <h2 id="customizer-title" className="font-display text-2xl font-semibold sm:text-3xl">
            Design your {product.name.split("—")[0].trim()}
          </h2>
          <p className="mt-2 text-sm text-muted">Every change renders live on the model. Rotate and zoom to inspect every angle.</p>
        </div>

        <fieldset>
          <legend className="mb-3 text-sm font-semibold">Material colourway</legend>
          <div className="grid grid-cols-3 gap-2">
            {MODEL_VARIANTS.map((v) => {
              const active = v.id === variant;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setVariant(v.id)}
                  aria-pressed={active}
                  className={cn(
                    "rounded-2xl border p-3 text-left transition",
                    active ? "border-lime bg-lime/10" : "border-line bg-card hover:border-white/30",
                  )}
                >
                  <span
                    className="mb-2 block h-8 rounded-lg border border-white/10"
                    style={{ background: `linear-gradient(120deg, ${v.swatch[0]} 50%, ${v.swatch[1]} 50%)` }}
                  />
                  <span className="text-sm font-semibold">{v.label}</span>
                </button>
              );
            })}
          </div>
        </fieldset>

        <fieldset>
          <legend className="mb-3 text-sm font-semibold">
            Colour tint <span className="ml-1 font-normal text-lime">{tint.label}</span>
          </legend>
          <div className="flex flex-wrap gap-2.5">
            {TINTS.map((t) => {
              const active = t.id === tintId;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTintId(t.id)}
                  aria-pressed={active}
                  aria-label={`${t.label} tint`}
                  title={t.label}
                  className={cn(
                    "relative flex h-10 w-10 items-center justify-center rounded-full border-2 transition",
                    active ? "border-lime ring-4 ring-lime/20" : "border-transparent hover:border-white/40",
                  )}
                >
                  <span
                    className="h-7 w-7 rounded-full border border-white/15"
                    style={{
                      background: t.hex ?? "conic-gradient(from 0deg, #1B2A4A, #EFE6D2, #D7263D, #1B2A4A)",
                    }}
                  />
                  {active && <Check className="absolute h-3.5 w-3.5 text-onlime mix-blend-difference" strokeWidth={3} />}
                </button>
              );
            })}
          </div>
        </fieldset>

        <fieldset>
          <legend className="mb-3 text-sm font-semibold">Finish</legend>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
            {FINISHES.map((f) => {
              const active = f.id === finish;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFinish(f.id)}
                  aria-pressed={active}
                  className={cn(
                    "rounded-xl border px-3 py-2.5 text-left transition",
                    active ? "border-lime bg-lime/10" : "border-line bg-card hover:border-white/30",
                  )}
                >
                  <span className="block text-sm font-semibold">{f.label}</span>
                  <span className="block text-[11px] text-subtle">{f.hint}</span>
                </button>
              );
            })}
          </div>
        </fieldset>

        <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-line bg-card px-4 py-3">
          <span className="flex items-center gap-2 text-sm font-semibold">
            <Sparkles className="h-4 w-4 text-lime" /> Neon glow accents
          </span>
          <input
            type="checkbox"
            checked={glow}
            onChange={(e) => setGlow(e.target.checked)}
            className="peer sr-only"
          />
          <span
            aria-hidden
            className="relative h-6 w-11 rounded-full bg-white/15 transition after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition peer-checked:bg-lime peer-checked:after:translate-x-5 peer-checked:after:bg-ink peer-focus-visible:ring-2 peer-focus-visible:ring-lime"
          />
        </label>

        <SizeSelector
          product={product}
          value={size}
          onChange={(s) => {
            setSize(s);
            setSizeError(undefined);
          }}
          error={sizeError}
        />

        <div className="mt-auto space-y-4 border-t border-line pt-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-wider text-subtle">Your design</p>
              <p className="mt-1 text-sm font-medium text-white">{summary}</p>
            </div>
            <button
              type="button"
              onClick={reset}
              disabled={isDefault}
              className="flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-muted transition hover:bg-white/5 hover:text-white disabled:opacity-40"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset design
            </button>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Price price={product.price} originalPrice={product.originalPrice} />
            <Button size="lg" onClick={onAdd} icon={<ShoppingBag className="h-4 w-4" />} className="flex-1 sm:flex-none">
              Add custom pair to bag
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

export default ShoeCustomizer;
