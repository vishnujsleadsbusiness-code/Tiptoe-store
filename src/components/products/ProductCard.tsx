"use client";

import Image from "next/image";
import Link from "next/link";
import { Box, Eye, ShoppingBag } from "lucide-react";
import { Badge, Price, Rating } from "@/components/ui/misc";
import { CATEGORY_LABELS, GENDER_LABELS } from "@/data/products";
import { discountPercent } from "@/lib/utils";
import { useUIStore } from "@/store/ui-store";
import type { Product } from "@/types";
import { WishlistButton } from "./WishlistButton";

function CardBadges({ product, showDeals = false }: { product: Product; showDeals?: boolean }) {
  const off = discountPercent(product.price, product.originalPrice);
  return (
    <div className="pointer-events-none absolute left-3 top-3 z-10 flex flex-col items-start gap-1.5">
      {product.model3d && (
        <Badge tone="lime">
          <Box className="h-3 w-3" /> 3D
        </Badge>
      )}
      {showDeals && product.newArrival && <Badge tone="violet">New</Badge>}
      {showDeals && off >= 15 && <Badge className="bg-white text-ink">-{off}%</Badge>}
      {product.stock > 0 && product.stock <= 5 && <Badge tone="danger">Only {product.stock} left</Badge>}
    </div>
  );
}

export function ProductCard({
  product,
  priority,
  layout = "grid",
  panel = false,
}: {
  product: Product;
  priority?: boolean;
  layout?: "grid" | "list";
  /** Show the raised hover panel (used on listing pages with room around each card). */
  panel?: boolean;
}) {
  const openQuickView = useUIStore((s) => s.openQuickView);
  const href = `/product/${product.slug}`;
  const meta = `${GENDER_LABELS[product.gender]} · ${CATEGORY_LABELS[product.category]}`;
  const off = discountPercent(product.price, product.originalPrice);

  if (layout === "list") {
    return (
      <article className="group relative flex gap-4 rounded-3xl border border-line bg-card p-3 transition hover:border-line-strong sm:gap-6 sm:p-4">
        <Link href={href} className="relative aspect-square w-32 shrink-0 overflow-hidden rounded-2xl bg-surface sm:w-56">
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            sizes="(min-width: 640px) 224px, 128px"
            className="object-cover transition duration-700 group-hover:scale-105"
            priority={priority}
          />
          <CardBadges product={product} showDeals />
        </Link>
        <div className="flex min-w-0 flex-1 flex-col py-1">
          <p className="text-xs font-medium text-subtle">
            {product.brand} · {meta}
          </p>
          <Link href={href} className="mt-1 font-display text-lg font-semibold leading-tight hover:text-lime sm:text-xl">
            {product.name}
          </Link>
          <Rating value={product.rating} count={product.reviewCount} className="mt-2" />
          <p className="mt-3 line-clamp-2 hidden text-sm text-muted sm:block">{product.description}</p>
          <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-3">
            <Price price={product.price} originalPrice={product.originalPrice} />
            <div className="flex items-center gap-2">
              <WishlistButton product={product} className="bg-white/5" />
              <button
                onClick={() => openQuickView(product.slug)}
                className="flex h-10 items-center gap-2 rounded-full bg-lime px-4 text-sm font-semibold text-onlime transition hover:bg-lime-soft"
              >
                <ShoppingBag className="h-4 w-4" /> <span className="hidden sm:inline">Add to bag</span>
              </button>
            </div>
          </div>
        </div>
      </article>
    );
  }

  const label = product.newArrival ? "New Style" : product.bestSeller ? "Best Seller" : product.trending ? "Trending" : off >= 15 ? `${off}% off` : null;
  const colourCount = product.colors.length;

  return (
    <article className="group relative isolate flex flex-col">
      {/* Raised panel that appears behind the card on hover (listing pages) */}
      {panel && (
        <div
          aria-hidden
          className="pointer-events-none absolute -inset-3 -z-10 rounded-2xl border border-line bg-card opacity-0 shadow-card transition duration-300 group-focus-within:opacity-100 group-hover:opacity-100"
        />
      )}
      <div className="relative aspect-square overflow-hidden rounded-xl bg-surface">
        <Link href={href} aria-label={product.name} className="absolute inset-0">
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            sizes="(min-width: 1280px) 22vw, (min-width: 768px) 30vw, 50vw"
            className="object-cover transition duration-700 ease-out group-hover:scale-[1.04]"
            priority={priority}
          />
          {product.images[1] && (
            <Image
              src={product.images[1]}
              alt=""
              fill
              sizes="(min-width: 1280px) 22vw, (min-width: 768px) 30vw, 50vw"
              className="object-cover opacity-0 transition duration-700 group-hover:opacity-100"
            />
          )}
        </Link>
        <CardBadges product={product} />
        <WishlistButton product={product} className="absolute right-3 top-3 z-10" />

        <div className="absolute inset-x-3 bottom-3 z-10 flex gap-2 transition duration-300 sm:translate-y-3 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100 sm:group-focus-within:translate-y-0 sm:group-focus-within:opacity-100">
          <button
            onClick={() => openQuickView(product.slug)}
            className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full bg-lime text-xs font-bold text-onlime transition hover:bg-lime-soft sm:text-sm"
            aria-label={`Add ${product.name} to bag`}
          >
            <ShoppingBag className="h-4 w-4" /> <span className="hidden min-[400px]:inline">Add</span>
          </button>
          <button
            onClick={() => openQuickView(product.slug)}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-ink/70 text-white backdrop-blur-md transition hover:bg-ink"
            aria-label={`Quick view ${product.name}`}
          >
            <Eye className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Colourway swatches */}
      <div className="mt-3 flex items-center gap-1.5" aria-label={`${colourCount} colours`}>
        {product.colors.slice(0, 4).map((c) => (
          <span key={c.name} title={c.name} className="h-5 w-8 rounded-md border border-line" style={{ backgroundColor: c.hex }} />
        ))}
        {colourCount > 4 && <span className="text-xs text-subtle">+{colourCount - 4}</span>}
      </div>

      <div className="mt-3 flex flex-1 flex-col">
        {label && <p className="text-sm font-semibold text-lime">{label}</p>}
        <Rating value={product.rating} count={product.reviewCount} className="mt-1.5" />
        <p className="mt-2 text-sm text-muted">{GENDER_LABELS[product.gender]}</p>
        <Link href={href} className="line-clamp-1 font-semibold leading-snug transition hover:text-lime">
          {product.name}
        </Link>
        <Price price={product.price} originalPrice={product.originalPrice} size="sm" className="mt-1" />
        <p className="mt-3 text-xs text-muted">
          Best for: <span className="text-white">{CATEGORY_LABELS[product.category]}</span>
        </p>
        <p className="text-xs text-subtle">
          {colourCount} {colourCount === 1 ? "Colour" : "Colours"} · {product.brand}
        </p>
      </div>
    </article>
  );
}

export function ProductCardSkeleton() {
  return (
    <div>
      <div className="skeleton aspect-[4/5] rounded-3xl" />
      <div className="skeleton mt-3 h-3 w-1/3 rounded" />
      <div className="skeleton mt-2 h-4 w-2/3 rounded" />
      <div className="skeleton mt-3 h-4 w-1/4 rounded" />
    </div>
  );
}
