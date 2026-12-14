import type { Metadata } from "next";
import { ShopView } from "@/components/products/ShopView";

export const metadata: Metadata = {
  title: "Women's shoes",
  description: "From statement heels to cloud-soft runners — curated for her.",
};

export default function WomenPage() {
  return (
    <ShopView
      preset={{ genders: ["women"] }}
      hideGender
      title="Women's shoes"
      crumbs={[{ label: "Home", href: "/" }, { label: "Shop", href: "/shop" }, { label: "Women" }]}
    />
  );
}
