"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Lock, ShieldCheck, ShoppingBag, Trash } from "lucide-react";
import { ProductCard } from "@/components/products/ProductCard";
import { Button, ButtonLink } from "@/components/ui/Button";
import { EmptyState, Skeleton } from "@/components/ui/misc";
import { products } from "@/data/products";
import { useCartStore, useCartTotals } from "@/store/cart-store";
import { useHydrated } from "@/store/hydration-store";
import { toast } from "@/store/toast-store";
import { FreeShippingMeter } from "./CartDrawer";
import { CartLine } from "./CartLine";
import { CouponBox, TotalsBreakdown } from "./OrderSummary";

export function CartView() {
  const hydrated = useHydrated();
  const items = useCartStore((s) => s.items);
  const clearCart = useCartStore((s) => s.clearCart);
  const totals = useCartTotals();

  if (!hydrated) {
    return (
      <div className="grid gap-8 lg:grid-cols-[1fr_400px]">
        <div className="space-y-4">
          {[0, 1].map((i) => (
            <Skeleton key={i} className="h-40 rounded-3xl" />
          ))}
        </div>
        <Skeleton className="h-96 rounded-3xl" />
      </div>
    );
  }

  if (items.length === 0) {
    const picks = products.filter((p) => p.bestSeller).slice(0, 4);
    return (
      <>
        <EmptyState
          icon={<ShoppingBag className="h-7 w-7" />}
          title="Your bag is empty"
          description="Looks like you haven't added anything yet. Explore the latest drops and find your next pair."
          action={<ButtonLink href="/shop">Continue shopping</ButtonLink>}
        />
        <h2 className="mb-6 mt-16 font-display text-2xl font-semibold">Popular right now</h2>
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">
          {picks.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_400px] lg:gap-12">
      <div>
        <FreeShippingMeter subtotal={totals.subtotal} />
        <ul className="mt-6 divide-y divide-line rounded-3xl border border-line bg-card/50">
          <AnimatePresence initial={false}>
            {items.map((item) => (
              <motion.li
                key={item.key}
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden p-4 sm:p-6"
              >
                <CartLine item={item} />
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <ButtonLink href="/shop" variant="ghost" icon={<ArrowLeft className="h-4 w-4" />}>
            Continue shopping
          </ButtonLink>
          <Button
            variant="ghost"
            className="hover:text-danger"
            icon={<Trash className="h-4 w-4" />}
            onClick={() => {
              clearCart();
              toast.info("Your bag has been cleared.");
            }}
          >
            Clear bag
          </Button>
        </div>
      </div>

      <aside className="h-fit space-y-5 rounded-3xl border border-line bg-card p-6 lg:sticky lg:top-28">
        <h2 className="font-display text-xl font-semibold">Order summary</h2>
        <CouponBox />
        <TotalsBreakdown totals={totals} deliveryLabel="standard" />
        <ButtonLink href="/checkout" size="lg" className="w-full" icon={<Lock className="h-4 w-4" />}>
          Proceed to checkout
        </ButtonLink>
        <p className="flex items-center justify-center gap-2 text-xs text-subtle">
          <ShieldCheck className="h-4 w-4 text-lime" /> Secure demo checkout · No real payment taken
        </p>
        <p className="text-center text-xs text-subtle">
          Express delivery & payment options are chosen at <Link href="/checkout" className="text-lime hover:underline">checkout</Link>.
        </p>
      </aside>
    </div>
  );
}
