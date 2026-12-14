"use client";

import Image from "next/image";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, ZoomIn } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Product } from "@/types";

interface GalleryItem {
  src: string;
  zoom: number;
  origin: string;
  label: string;
}

/** Real product images first; single-photo products get close-up detail crops of the same photo. */
function buildGallery(product: Product): GalleryItem[] {
  const items: GalleryItem[] = product.images.map((src, i) => ({ src, zoom: 1, origin: "50% 50%", label: i === 0 ? "Main" : `View ${i + 1}` }));
  if (items.length < 3) {
    items.push(
      { src: product.images[0], zoom: 1.7, origin: "30% 62%", label: "Close-up" },
      { src: product.images[0], zoom: 1.5, origin: "72% 40%", label: "Detail" },
    );
  }
  return items;
}

export function ProductGallery({ product }: { product: Product }) {
  const items = buildGallery(product);
  const [index, setIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [origin, setOrigin] = useState("50% 50%");
  const active = items[index];

  const go = (dir: 1 | -1) => setIndex((i) => (i + dir + items.length) % items.length);

  return (
    <div className="flex flex-col-reverse gap-3 sm:flex-row">
      <div className="flex gap-3 overflow-x-auto scrollbar-none sm:w-20 sm:flex-col" role="tablist" aria-label="Product images">
        {items.map((it, i) => (
          <button
            key={`${it.src}-${i}`}
            role="tab"
            aria-selected={i === index}
            aria-label={`${it.label} image`}
            onClick={() => setIndex(i)}
            className={cn(
              "relative aspect-square w-18 shrink-0 overflow-hidden rounded-2xl border-2 bg-card transition sm:w-full",
              i === index ? "border-lime" : "border-transparent opacity-60 hover:opacity-100",
            )}
          >
            <Image
              src={it.src}
              alt=""
              fill
              sizes="80px"
              className="object-cover"
              style={{ transform: `scale(${it.zoom})`, transformOrigin: it.origin }}
            />
          </button>
        ))}
      </div>

      <div
        className="group relative aspect-square flex-1 cursor-zoom-in overflow-hidden rounded-3xl border border-line bg-card"
        onMouseEnter={() => setZoomed(true)}
        onMouseLeave={() => setZoomed(false)}
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
        }}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={index}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="absolute inset-0"
          >
            <Image
              src={active.src}
              alt={`${product.name} — ${active.label}`}
              fill
              priority={index === 0}
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover transition-transform duration-300 ease-out"
              style={{
                transform: `scale(${zoomed ? Math.max(active.zoom, 1) * 1.6 : active.zoom})`,
                transformOrigin: zoomed ? origin : active.origin,
              }}
            />
          </motion.div>
        </AnimatePresence>
        <span className="pointer-events-none absolute bottom-4 left-4 flex items-center gap-1.5 rounded-full bg-ink/70 px-3 py-1.5 text-xs text-white/80 backdrop-blur transition group-hover:opacity-0">
          <ZoomIn className="h-3.5 w-3.5" /> Hover to zoom
        </span>
        <div className="absolute bottom-4 right-4 flex gap-2">
          <button onClick={() => go(-1)} aria-label="Previous image" className="flex h-10 w-10 items-center justify-center rounded-full bg-ink/70 backdrop-blur transition hover:bg-lime hover:text-onlime">
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button onClick={() => go(1)} aria-label="Next image" className="flex h-10 w-10 items-center justify-center rounded-full bg-ink/70 backdrop-blur transition hover:bg-lime hover:text-onlime">
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
