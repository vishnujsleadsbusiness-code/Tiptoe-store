import type { Metadata } from "next";
import { CartView } from "@/components/cart/CartView";
import { Breadcrumbs } from "@/components/ui/misc";

export const metadata: Metadata = {
  title: "Shopping bag",
  description: "Review the pairs in your bag, apply a coupon and head to checkout.",
};

export default function CartPage() {
  return (
    <div className="container-x py-10">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Shopping bag" }]} />
      <h1 className="mb-8 font-display text-4xl font-semibold tracking-tight sm:text-5xl">Shopping bag</h1>
      <CartView />
    </div>
  );
}
