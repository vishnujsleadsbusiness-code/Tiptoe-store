import type { Metadata } from "next";
import { PolicyLayout } from "@/components/layout/PolicyLayout";

export const metadata: Metadata = {
  title: "Terms & conditions",
  description: "Terms and conditions for using the TIPTOE online store.",
};

const sections = [
  { id: "acceptance", title: "Acceptance of terms" },
  { id: "account", title: "Your account" },
  { id: "products", title: "Products & pricing" },
  { id: "orders", title: "Orders & payment" },
  { id: "3d", title: "3D models" },
  { id: "ip", title: "Intellectual property" },
  { id: "liability", title: "Limitation of liability" },
  { id: "law", title: "Governing law" },
];

export default function TermsPage() {
  return (
    <PolicyLayout
      current="terms"
      sections={sections}
      intro={<p className="text-white!">By using this store you agree to the terms below. Please read them carefully before placing an order.</p>}
    >
      <h2 id="acceptance">Acceptance of terms</h2>
      <p>
        These terms govern your use of the TIPTOE website and any purchases you make. By browsing the site, creating an
        account or placing an order, you agree to be bound by them. We may update these terms from time to time; the
        &ldquo;last updated&rdquo; date above shows the latest version.
      </p>

      <h2 id="account">Your account</h2>
      <ul>
        <li>You must provide accurate information and keep your login credentials confidential.</li>
        <li>You are responsible for all activity under your account.</li>
        <li>We may suspend accounts involved in fraud, abuse or violations of these terms.</li>
      </ul>

      <h2 id="products">Products &amp; pricing</h2>
      <ul>
        <li>All prices are in Indian Rupees (₹) and inclusive of applicable GST.</li>
        <li>We make every effort to display colours accurately, but appearance may vary by screen.</li>
        <li>In case of a pricing error, we may cancel affected orders and issue a full refund.</li>
        <li>Coupons cannot be combined, exchanged for cash or applied after an order is placed.</li>
      </ul>

      <h2 id="orders">Orders &amp; payment</h2>
      <p>
        An order is confirmed only when you receive an order confirmation. We may decline or cancel orders due to stock
        unavailability, suspected fraud or delivery restrictions. This demo store does not process real payments: cash on
        delivery and card options are simulated.
      </p>

      <h2 id="3d">3D models</h2>
      <p>
        3D models are provided to help you visualise products and may differ slightly from the physical product in colour,
        texture and proportion.
      </p>

      <h2 id="ip">Intellectual property</h2>
      <p>
        All content on this site — including the TIPTOE name, logo, designs, text and 3D presentation — is protected by
        intellectual property laws. Third-party assets are used under their respective licences.
      </p>

      <h2 id="liability">Limitation of liability</h2>
      <p>
        To the extent permitted by law, our liability for any claim relating to a product is limited to the amount you paid
        for it. We are not liable for indirect or consequential losses.
      </p>

      <h2 id="law">Governing law</h2>
      <p>These terms are governed by the laws of India. Disputes are subject to the exclusive jurisdiction of the courts in Bengaluru, Karnataka.</p>
    </PolicyLayout>
  );
}
