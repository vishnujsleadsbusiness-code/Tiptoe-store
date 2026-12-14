import type { Metadata } from "next";
import Link from "next/link";
import { PolicyLayout } from "@/components/layout/PolicyLayout";

export const metadata: Metadata = {
  title: "Shipping policy",
  description: "TIPTOE delivery timelines, shipping charges and serviceable areas across India.",
};

const sections = [
  { id: "charges", title: "Shipping charges" },
  { id: "timelines", title: "Delivery timelines" },
  { id: "dispatch", title: "Order processing" },
  { id: "tracking", title: "Tracking your order" },
  { id: "areas", title: "Serviceable areas" },
  { id: "failed", title: "Failed deliveries" },
];

export default function ShippingPolicyPage() {
  return (
    <PolicyLayout
      current="shipping"
      sections={sections}
      intro={<p className="text-white!">Free standard shipping on orders above ₹2,999. Express delivery in 1–2 business days for ₹299.</p>}
    >
      <h2 id="charges">Shipping charges</h2>
      <ul>
        <li>Standard delivery: free on orders of ₹2,999 and above; ₹149 for orders below ₹2,999.</li>
        <li>Express delivery: ₹299 per order, regardless of order value.</li>
        <li>Cash on delivery orders carry an additional handling fee of ₹49.</li>
        <li>The FREESHIP coupon waives all shipping charges, including express.</li>
      </ul>

      <h2 id="timelines">Delivery timelines</h2>
      <p>
        Standard orders are delivered within 4–6 business days and express orders within 1–2 business days of dispatch to
        metro cities and most tier-2 cities. Deliveries to north-eastern states, Jammu &amp; Kashmir, Ladakh, the Andaman &amp;
        Nicobar Islands and other remote pin codes may take an additional 2–4 business days.
      </p>
      <p>Delivery estimates shown at checkout and on your order confirmation are indicative and exclude public holidays.</p>

      <h2 id="dispatch">Order processing</h2>
      <p>
        Orders placed before 2:00 pm IST on a business day are usually dispatched the same day. Every pair passes a quality
        check before it is packed in recycled packaging.
      </p>

      <h2 id="tracking">Tracking your order</h2>
      <p>
        Once your order ships, you&apos;ll see each stage — Order Placed, Confirmed, Processing, Shipped, Out for Delivery
        and Delivered — on the order&apos;s tracking timeline under <Link href="/account/orders">My Account → Orders</Link>.
      </p>

      <h2 id="areas">Serviceable areas</h2>
      <p>
        We currently ship to over 28,000 pin codes across India through our logistics partners. We do not ship
        internationally at this time. Enter your PIN code at checkout to confirm delivery to your address.
      </p>

      <h2 id="failed">Failed deliveries</h2>
      <ul>
        <li>Our courier partner will attempt delivery up to three times and contact you by phone before each attempt.</li>
        <li>If all attempts fail, the order is returned to our warehouse and refunded (excluding shipping and COD fees).</li>
        <li>Please make sure your phone number and address are accurate to avoid delays.</li>
      </ul>
    </PolicyLayout>
  );
}
