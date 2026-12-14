"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, ShoppingBag, Trash } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { EmptyState, Price, Rating } from "@/components/ui/misc";
import { formatSize, getProductById } from "@/data/products";
import { useAddToCart } from "@/features/cart/useAddToCart";
import { cn } from "@/lib/utils";
import { useHydrated } from "@/store/hydration-store";
import { toast } from "@/store/toast-store";
import { useWishlistStore } from "@/store/wishlist-store";
import type { Product } from "@/types";

const selectClasses =
  "h-10 w-full appearance-none rounded-xl border border-line bg-surface px-3 text-sm text-white outline-none transition focus:border-lime/70 aria-[invalid=true]:border-danger/70";

function WishlistItem({ product }: { product: Product }) {
  const remove = useWishlistStore((s) => s.remove);
  const addToCart = useAddToCart();
  const [size, setSize] = useState<string>("");
  const [color, setColor] = useState<string>(product.colors[0]?.name ?? "");
  const [error, setError] = useState<string | null>(null);
  const outOfStock = product.stock <= 0;

  const moveToBag = () => {
    if (!size) {
      setError("Select a size first.");
      return;
    }
    const errs = addToCart(product, { size: Number(size), color, quantity: 1 }, { silent: true });
    if (errs) {
      setError(errs.size ?? errs.color ?? "Could not add to bag.");
      return;
    }
    remove(product.id);
    toast.success("Moved to bag", {
      description: `${product.name} · ${formatSize(Number(size), product.gender)}`,
      action: { label: "View bag", href: "/cart" },
    });
  };

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.3 }}
      className="flex flex-col overflow-hidden rounded-3xl border border-line bg-card"
    >
      <div className="relative aspect-[4/3] bg-surface">
        <Link href={`/product/${product.slug}`} aria-label={product.name}>
          <Image src={product.images[0]} alt={product.name} fill sizes="(min-width: 1024px) 25vw, (min-width: 640px) 45vw, 100vw" className="object-cover" />
        </Link>
        <button
          type="button"
          onClick={() => {
            remove(product.id);
            toast.info("Removed from wishlist", { description: product.name });
          }}
          className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-ink/70 text-white backdrop-blur transition hover:bg-danger hover:text-white"
          aria-label={`Remove ${product.name} from wishlist`}
        >
          <Trash className="h-4 w-4" />
        </button>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs text-subtle">{product.brand}</p>
        <Link href={`/product/${product.slug}`} className="mt-0.5 line-clamp-1 font-medium transition hover:text-lime">
          {product.name}
        </Link>
        <Rating value={product.rating} count={product.reviewCount} className="mt-1.5" />
        <Price price={product.price} originalPrice={product.originalPrice} size="sm" className="mt-2" />

        <div className="mt-4 grid grid-cols-2 gap-2">
          <div>
            <label className="sr-only" htmlFor={`size-${product.id}`}>
              Size
            </label>
            <select
              id={`size-${product.id}`}
              value={size}
              onChange={(e) => {
                setSize(e.target.value);
                setError(null);
              }}
              aria-invalid={!!error}
              className={selectClasses}
              disabled={outOfStock}
            >
              <option value="">Size</option>
              {product.sizes.map((s) => (
                <option key={s} value={s} disabled={product.unavailableSizes?.includes(s)}>
                  {formatSize(s, product.gender)}
                  {product.unavailableSizes?.includes(s) ? " (sold out)" : ""}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="sr-only" htmlFor={`color-${product.id}`}>
              Colour
            </label>
            <select id={`color-${product.id}`} value={color} onChange={(e) => setColor(e.target.value)} className={selectClasses} disabled={outOfStock}>
              {product.colors.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        {error && (
          <p role="alert" className="mt-2 text-xs font-medium text-danger">
            {error}
          </p>
        )}
        <Button
          className={cn("mt-3 w-full", "mt-auto")}
          size="sm"
          onClick={moveToBag}
          disabled={outOfStock}
          icon={<ShoppingBag className="h-4 w-4" />}
        >
          {outOfStock ? "Out of stock" : "Move to bag"}
        </Button>
      </div>
    </motion.article>
  );
}

export function WishlistView({ columns = 4 }: { columns?: 3 | 4 }) {
  const hydrated = useHydrated();
  const ids = useWishlistStore((s) => s.ids);
  const clear = useWishlistStore((s) => s.clear);
  const products = ids.map((id) => getProductById(id)).filter((p): p is Product => !!p);
  const grid = cn("grid grid-cols-1 gap-5 min-[480px]:grid-cols-2", columns === 4 ? "lg:grid-cols-3 xl:grid-cols-4" : "lg:grid-cols-3");

  if (!hydrated) {
    return (
      <div className={grid}>
        {Array.from({ length: columns }, (_, i) => (
          <div key={i} className="skeleton h-96 rounded-3xl" />
        ))}
      </div>
    );
  }

  if (!products.length) {
    return (
      <EmptyState
        icon={<Heart className="h-7 w-7" />}
        title="Your wishlist is empty"
        description="Tap the heart on any pair to save it here for later."
        action={<ButtonLink href="/shop">Discover shoes</ButtonLink>}
      />
    );
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <p className="text-sm text-muted">
          {products.length} saved {products.length === 1 ? "pair" : "pairs"}
        </p>
        <button
          type="button"
          onClick={() => {
            clear();
            toast.info("Wishlist cleared");
          }}
          className="text-sm text-muted underline-offset-4 transition hover:text-danger hover:underline"
        >
          Clear all
        </button>
      </div>
      <div className={grid}>
        <AnimatePresence mode="popLayout">
          {products.map((p) => (
            <WishlistItem key={p.id} product={p} />
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
