"use client";

import Image from "next/image";
import Link from "next/link";
import { Trash } from "lucide-react";
import { QuantitySelector } from "@/components/ui/misc";
import { formatINR } from "@/lib/utils";
import { useCartStore } from "@/store/cart-store";
import { toast } from "@/store/toast-store";
import type { CartItem } from "@/types";

export function CartLine({ item, compact, onNavigate }: { item: CartItem; compact?: boolean; onNavigate?: () => void }) {
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);

  return (
    <div className="flex gap-4">
      <Link
        href={`/product/${item.slug}`}
        onClick={onNavigate}
        className={`relative shrink-0 overflow-hidden rounded-2xl border border-line bg-card ${compact ? "h-24 w-24" : "h-28 w-28 sm:h-36 sm:w-36"}`}
      >
        <Image src={item.image} alt={item.name} fill sizes="144px" className="object-cover" />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs text-subtle">{item.brand}</p>
            <Link href={`/product/${item.slug}`} onClick={onNavigate} className="line-clamp-1 font-medium hover:text-lime">
              {item.name}
            </Link>
          </div>
          <div className="text-right">
            <p className="font-semibold">{formatINR(item.price * item.quantity)}</p>
            {item.originalPrice > item.price && (
              <p className="text-xs text-subtle line-through">{formatINR(item.originalPrice * item.quantity)}</p>
            )}
          </div>
        </div>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
          <span>Size: <span className="text-white">{item.sizeLabel}</span></span>
          <span className="flex items-center gap-1.5">
            Colour:
            <span className="inline-block h-3 w-3 rounded-full border border-white/20" style={{ backgroundColor: item.colorHex }} />
            <span className="text-white">{item.color}</span>
          </span>
          {!compact && <span>Unit: <span className="text-white">{formatINR(item.price)}</span></span>}
        </div>
        {item.customization && <p className="mt-1 text-xs text-lime">✦ {item.customization}</p>}
        <div className="mt-auto flex items-center justify-between pt-3">
          <QuantitySelector
            size="sm"
            value={item.quantity}
            max={item.maxQuantity}
            onChange={(q) => updateQuantity(item.key, q)}
          />
          <button
            onClick={() => {
              removeItem(item.key);
              toast.info("Removed from bag", { description: item.name });
            }}
            className="flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium text-muted transition hover:bg-danger/10 hover:text-danger"
            aria-label={`Remove ${item.name}`}
          >
            <Trash className="h-3.5 w-3.5" /> Remove
          </button>
        </div>
      </div>
    </div>
  );
}
