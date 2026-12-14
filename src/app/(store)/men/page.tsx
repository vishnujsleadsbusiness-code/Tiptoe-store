import type { Metadata } from "next";
import { ShopView } from "@/components/products/ShopView";

export const metadata: Metadata = {
  title: "Men's shoes",
  description: "Runners, sneakers, court classics and formal pairs built for him.",
};

export default function MenPage() {
  return (
    <ShopView
      preset={{ genders: ["men"] }}
      hideGender
      title="Men's shoes"
      crumbs={[{ label: "Home", href: "/" }, { label: "Shop", href: "/shop" }, { label: "Men" }]}
    />
  );
}
