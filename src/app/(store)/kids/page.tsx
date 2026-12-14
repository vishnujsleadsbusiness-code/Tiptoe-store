import type { Metadata } from "next";
import { ShopView } from "@/components/products/ShopView";

export const metadata: Metadata = {
  title: "Kids' shoes",
  description: "Durable, comfy and colourful pairs made for play.",
};

export default function KidsPage() {
  return (
    <ShopView
      preset={{ genders: ["kids"] }}
      hideGender
      title="Kids' shoes"
      crumbs={[{ label: "Home", href: "/" }, { label: "Shop", href: "/shop" }, { label: "Kids" }]}
    />
  );
}
