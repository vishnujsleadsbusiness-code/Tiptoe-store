"use client";

import { Heart } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useHydrated } from "@/store/hydration-store";
import { toast } from "@/store/toast-store";
import { useWishlistStore } from "@/store/wishlist-store";
import type { Product } from "@/types";

export function WishlistButton({ product, className, variant = "icon" }: { product: Product; className?: string; variant?: "icon" | "full" }) {
  const hydrated = useHydrated();
  const active = useWishlistStore((s) => s.ids.includes(product.id));
  const toggle = useWishlistStore((s) => s.toggle);
  const on = hydrated && active;

  const onClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const added = toggle(product.id);
    if (added) toast.success("Saved to wishlist", { description: product.name, action: { label: "View wishlist", href: "/wishlist" } });
    else toast.info("Removed from wishlist", { description: product.name });
  };

  if (variant === "full") {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-pressed={on}
        className={cn(
          "inline-flex h-13 items-center justify-center gap-2 rounded-full border px-6 text-sm font-semibold transition",
          on ? "border-lime/50 bg-lime/10 text-lime" : "border-line-strong text-white hover:border-white/50",
          className,
        )}
      >
        <Heart className="h-5 w-5" fill={on ? "currentColor" : "none"} />
        {on ? "Wishlisted" : "Wishlist"}
      </button>
    );
  }

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.85 }}
      onClick={onClick}
      aria-pressed={on}
      aria-label={on ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
      className={cn(
        "flex h-10 w-10 items-center justify-center rounded-full backdrop-blur-md transition",
        on ? "bg-lime text-onlime" : "bg-ink/60 text-white hover:bg-ink/80",
        className,
      )}
    >
      <Heart className="h-4.5 w-4.5" fill={on ? "currentColor" : "none"} />
    </motion.button>
  );
}
