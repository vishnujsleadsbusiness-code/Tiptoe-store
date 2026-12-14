import type { Metadata } from "next";
import { ShopView } from "@/components/products/ShopView";

export const metadata: Metadata = {
  title: "Shop all shoes",
  description: "Browse every TIPTOE pair — running, sneakers, basketball, casual, formal and sports shoes with powerful filters.",
};

export default function ShopPage() {
  return <ShopView title="All shoes" crumbs={[{ label: "Home", href: "/" }, { label: "Shop" }]} />;
}
