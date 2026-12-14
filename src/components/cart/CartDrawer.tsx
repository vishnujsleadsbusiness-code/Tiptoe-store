"use client";

import { ShoppingBag, Truck } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Drawer } from "@/components/ui/Modal";
import { EmptyState } from "@/components/ui/misc";
import { siteConfig } from "@/data/site";
import { formatINR } from "@/lib/utils";
import { useCartStore, useCartTotals } from "@/store/cart-store";
import { useUIStore } from "@/store/ui-store";
import { CartLine } from "./CartLine";

export function FreeShippingMeter({ subtotal }: { subtotal: number }) {
  const remaining = siteConfig.freeShippingThreshold - subtotal;
  const pct = Math.min(100, (subtotal / siteConfig.freeShippingThreshold) * 100);
  return (
    <div className="rounded-2xl border border-line bg-card p-4">
      <p className="flex items-center gap-2 text-sm">
        <Truck className="h-4 w-4 text-lime" />
        {remaining > 0 ? (
          <span>
            Add <span className="font-semibold text-lime">{formatINR(remaining)}</span> more for free shipping
          </span>
        ) : (
          <span className="font-semibold text-lime">You&apos;ve unlocked free standard shipping!</span>
        )}
      </p>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
        <div className="h-full rounded-full bg-lime transition-all duration-500" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function CartDrawer() {
  const open = useUIStore((s) => s.cartOpen);
  const setOpen = useUIStore((s) => s.setCartOpen);
  const items = useCartStore((s) => s.items);
  const totals = useCartTotals();
  const close = () => setOpen(false);

  return (
    <Drawer
      open={open}
      onClose={close}
      title={
        <span className="flex items-center gap-2">
          Your bag <span className="text-sm font-normal text-subtle">({totals.itemCount})</span>
        </span>
      }
      footer={
        items.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-muted">Subtotal</span>
              <span className="font-display text-xl font-semibold">{formatINR(totals.subtotal)}</span>
            </div>
            <p className="text-xs text-subtle">Shipping, coupons and taxes are calculated at checkout.</p>
            <div className="grid grid-cols-2 gap-3">
              <ButtonLink href="/cart" variant="secondary" onClick={close}>
                View bag
              </ButtonLink>
              <ButtonLink href="/checkout" onClick={close}>
                Checkout
              </ButtonLink>
            </div>
          </div>
        )
      }
    >
      {items.length === 0 ? (
        <div className="p-5">
          <EmptyState
            icon={<ShoppingBag className="h-7 w-7" />}
            title="Your bag is empty"
            description="Find your next favourite pair and it will show up here."
            action={
              <ButtonLink href="/shop" onClick={close}>
                Start shopping
              </ButtonLink>
            }
          />
        </div>
      ) : (
        <div className="space-y-5 p-5">
          <FreeShippingMeter subtotal={totals.subtotal} />
          {items.map((item) => (
            <CartLine key={item.key} item={item} compact onNavigate={close} />
          ))}
        </div>
      )}
    </Drawer>
  );
}
