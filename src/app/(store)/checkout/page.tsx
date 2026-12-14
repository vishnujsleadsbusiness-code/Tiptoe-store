import type { Metadata } from "next";
import { CheckoutView } from "@/components/checkout/CheckoutView";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Complete your order securely — demo checkout with cash on delivery or card.",
};

export default function CheckoutPage() {
  return <CheckoutView />;
}
