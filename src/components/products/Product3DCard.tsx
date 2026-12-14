"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Rotate3d, X } from "lucide-react";
import { LazyProductSpinner } from "@/components/three/LazyThree";
import { Badge, Price, Rating } from "@/components/ui/misc";
import { cn } from "@/lib/utils";
import type { Product } from "@/types";
import { WishlistButton } from "./WishlistButton";

const canHover = () => typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

/**
 * Card for products that ship a real GLB model. The photo is shown by default;
 * a live WebGL spinner is mounted only while hovered (desktop) or toggled (touch),
 * so a grid of cards never holds more than one WebGL context at a time.
 */
export function Product3DCard({ product, className }: { product: Product; className?: string }) {
  const [active, setActive] = useState(false);
  const href = `/product/${product.slug}`;
  const has3D = !!product.model3d;

  return (
    <article
      className={cn("group relative flex flex-col", className)}
      onMouseEnter={() => has3D && canHover() && setActive(true)}
      onMouseLeave={() => canHover() && setActive(false)}
    >
      <div className="relative aspect-[4/5] overflow-hidden rounded-3xl border border-line bg-card transition group-hover:border-lime/40">
        <Link href={href} aria-label={product.name} className="absolute inset-0">
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            sizes="(min-width: 1280px) 30vw, (min-width: 768px) 45vw, 100vw"
            className={cn("object-cover transition duration-500", active && "scale-95 opacity-0")}
          />
        </Link>

        {active && has3D && (
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,#1e222c_0%,#11131a_60%,#08090d_100%)]">
            <LazyProductSpinner product={product} />
          </div>
        )}

        <div className="pointer-events-none absolute left-3 top-3 z-10 flex flex-col items-start gap-1.5">
          <Badge tone="lime">
            <Rotate3d className="h-3 w-3" /> Interactive 3D
          </Badge>
          {product.newArrival && (
            <Badge tone="outline" className="bg-ink/60 backdrop-blur">
              New
            </Badge>
          )}
        </div>
        <WishlistButton product={product} className="absolute right-3 top-3 z-10" />

        <div className="absolute inset-x-3 bottom-3 z-10 flex gap-2">
          {has3D && (
            <button
              type="button"
              onClick={() => setActive((v) => !v)}
              aria-pressed={active}
              className={cn(
                "flex h-10 items-center justify-center gap-1.5 rounded-full px-4 text-xs font-bold backdrop-blur-md transition sm:text-sm",
                active ? "bg-white text-ink" : "bg-ink/70 text-white hover:bg-ink",
              )}
            >
              {active ? <X className="h-4 w-4" /> : <Rotate3d className="h-4 w-4" />}
              {active ? "Stop" : "Spin in 3D"}
            </button>
          )}
          <Link
            href={href}
            className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full bg-lime text-xs font-bold text-onlime transition hover:bg-lime-soft sm:text-sm"
          >
            Explore <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      <div className="mt-3 px-1">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-xs font-medium text-subtle">{product.brand}</p>
          <Rating value={product.rating} className="shrink-0" />
        </div>
        <Link href={href} className="mt-1 line-clamp-1 block font-medium leading-snug transition hover:text-lime">
          {product.name}
        </Link>
        <Price price={product.price} originalPrice={product.originalPrice} size="sm" className="mt-2" />
      </div>
    </article>
  );
}
