"use client";

import { formatSize } from "@/data/products";
import { useCartStore } from "@/store/cart-store";
import { toast } from "@/store/toast-store";
import { useUIStore } from "@/store/ui-store";
import type { Product } from "@/types";

export interface Selection {
  size: number | null;
  color: string | null;
  quantity: number;
  customization?: string;
}

export type SelectionErrors = { size?: string; color?: string };

export function validateSelection(product: Product, sel: Selection): SelectionErrors {
  const errors: SelectionErrors = {};
  if (sel.size === null) errors.size = "Please select a size.";
  else if (product.unavailableSizes?.includes(sel.size)) errors.size = "That size is sold out.";
  if (!sel.color) errors.color = "Please select a colour.";
  return errors;
}

/** Validates size + colour, adds to the bag and gives feedback. Returns errors (empty object on success). */
export function useAddToCart() {
  const addItem = useCartStore((s) => s.addItem);
  const setCartOpen = useUIStore((s) => s.setCartOpen);

  return (product: Product, sel: Selection, opts: { openCart?: boolean; silent?: boolean } = {}): SelectionErrors | null => {
    const errors = validateSelection(product, sel);
    if (errors.size || errors.color) {
      toast.error(errors.size && errors.color ? "Select a size and colour" : (errors.size ?? errors.color)!);
      return errors;
    }
    if (product.stock <= 0) {
      toast.error("This product is currently out of stock.");
      return { size: "Out of stock" };
    }
    const color = product.colors.find((c) => c.name === sel.color) ?? product.colors[0];
    const res = addItem(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        brand: product.brand,
        image: product.images[0],
        price: product.price,
        originalPrice: product.originalPrice,
        size: sel.size!,
        sizeLabel: formatSize(sel.size!, product.gender),
        color: color.name,
        colorHex: color.hex,
        maxQuantity: Math.min(10, product.stock),
        customization: sel.customization,
      },
      sel.quantity,
    );
    if (!res.ok) {
      toast.error(res.message);
      return { size: res.message };
    }
    if (opts.openCart) setCartOpen(true);
    else if (!opts.silent)
      toast.success(res.message, {
        description: `${product.name} · ${formatSize(sel.size!, product.gender)} · ${color.name}`,
        action: { label: "View bag", href: "/cart" },
      });
    return null;
  };
}
