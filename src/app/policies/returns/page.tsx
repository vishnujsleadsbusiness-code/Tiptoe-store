import type { Metadata } from "next";
import Link from "next/link";
import { PolicyLayout } from "@/components/layout/PolicyLayout";

export const metadata: Metadata = {
  title: "Return & refund policy",
  description: "30-day returns and exchanges at TIPTOE — eligibility, process and refund timelines.",
};

const sections = [
  { id: "window", title: "30-day return window" },
  { id: "eligibility", title: "Eligibility" },
  { id: "exchanges", title: "Size exchanges" },
  { id: "process", title: "How to return" },
  { id: "refunds", title: "Refunds" },
  { id: "damaged", title: "Damaged or wrong items" },
  { id: "cancellations", title: "Cancellations" },
];

export default function ReturnsPolicyPage() {
  return (
    <PolicyLayout
      current="returns"
      sections={sections}
      intro={<p className="text-white!">Not the right fit? Return or exchange unworn pairs within 30 days of delivery — exchange pickups are free.</p>}
    >
      <h2 id="window">30-day return window</h2>
      <p>You can request a return or exchange within 30 days of the delivery date shown on your order&apos;s tracking timeline.</p>

      <h2 id="eligibility">Eligibility</h2>
      <ul>
        <li>Shoes must be unworn outdoors, clean and in their original condition with all tags attached.</li>
        <li>Items must be returned in the original shoe box, which should not be damaged or written on.</li>
        <li>Items bought during clearance sales marked &ldquo;final sale&rdquo; cannot be returned.</li>
      </ul>

      <h2 id="exchanges">Size exchanges</h2>
      <p>
        Size exchanges are free, including reverse pickup. If your new size is out of stock, we&apos;ll issue a full refund
        instead. Each order item can be exchanged once.
      </p>

      <h2 id="process">How to return</h2>
      <ul>
        <li>Contact our care team with your order number and the item(s) you&apos;d like to return.</li>
        <li>Pack the shoes securely in their original box. Our courier partner will collect them within 2–3 business days.</li>
        <li>Once the return passes a quality check at our warehouse, your refund or exchange is processed.</li>
      </ul>

      <h2 id="refunds">Refunds</h2>
      <ul>
        <li>Refunds are initiated within 2 business days of the quality check and typically reflect in 5–7 business days.</li>
        <li>Card payments are refunded to the original card. Cash-on-delivery orders are refunded by bank transfer (NEFT/IMPS).</li>
        <li>Shipping and COD fees are non-refundable, except when the item is damaged, defective or incorrect.</li>
        <li>A ₹99 reverse-pickup fee applies to refund returns; exchanges are always free.</li>
      </ul>

      <h2 id="damaged">Damaged or wrong items</h2>
      <p>
        If your order arrives damaged, defective or isn&apos;t what you ordered, let us know within 48 hours of delivery with
        photos of the item and packaging. We&apos;ll arrange a free pickup and send a replacement or full refund, including
        shipping charges.
      </p>

      <h2 id="cancellations">Cancellations</h2>
      <p>
        You can cancel an order yourself from <Link href="/account/orders">My Account → Orders</Link> until it has been shipped.
        Prepaid cancellations are refunded in full to the original payment method.
      </p>
    </PolicyLayout>
  );
}
