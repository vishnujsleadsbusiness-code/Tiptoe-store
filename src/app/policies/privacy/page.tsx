import type { Metadata } from "next";
import { PolicyLayout } from "@/components/layout/PolicyLayout";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "How TIPTOE collects, uses and protects your personal information.",
};

const sections = [
  { id: "collect", title: "Information we collect" },
  { id: "use", title: "How we use it" },
  { id: "storage", title: "Demo data storage" },
  { id: "sharing", title: "Sharing your information" },
  { id: "cookies", title: "Cookies & local storage" },
  { id: "rights", title: "Your rights" },
  { id: "security", title: "Security" },
];

export default function PrivacyPolicyPage() {
  return (
    <PolicyLayout
      current="privacy"
      sections={sections}
      intro={
        <p className="text-white!">
          We respect your privacy. This policy explains what information we collect, why we collect it and the choices you have,
          in line with India&apos;s Digital Personal Data Protection Act, 2023.
        </p>
      }
    >
      <h2 id="collect">Information we collect</h2>
      <ul>
        <li>Account details: your name, email address, phone number and password.</li>
        <li>Order details: shipping addresses, items purchased, delivery preferences and payment method type.</li>
        <li>Usage data: pages visited, products viewed, wishlist and bag contents, used to improve your experience.</li>
        <li>Communications: messages you send to our care team.</li>
      </ul>

      <h2 id="use">How we use it</h2>
      <ul>
        <li>To process, deliver and support your orders, returns and exchanges.</li>
        <li>To manage your account, saved addresses and wishlist.</li>
        <li>To send order updates and — only with your consent — offers and newsletters.</li>
        <li>To prevent fraud and keep our store secure.</li>
      </ul>

      <h2 id="storage">Demo data storage</h2>
      <p>
        This storefront is a frontend demo. Your account, bag, wishlist, addresses and orders are stored only in your
        browser&apos;s LocalStorage on this device and are never sent to a server. Clearing your browser data removes them.
        Full card numbers and CVVs are never stored — only the last four digits for your order record.
      </p>

      <h2 id="sharing">Sharing your information</h2>
      <p>
        We never sell your personal data. In a live store we would share only what is necessary with delivery partners,
        payment processors and service providers bound by confidentiality obligations, or where required by law.
      </p>

      <h2 id="cookies">Cookies &amp; local storage</h2>
      <p>
        We use essential browser storage to keep you signed in, remember your bag and wishlist, and save your preferences. You
        can clear this data at any time through your browser settings.
      </p>

      <h2 id="rights">Your rights</h2>
      <ul>
        <li>Access and correct your personal data from your account profile.</li>
        <li>Request deletion of your account and associated data.</li>
        <li>Withdraw consent for marketing communications at any time.</li>
        <li>Raise a grievance with our Grievance Officer at care@tiptoe.demo.</li>
      </ul>

      <h2 id="security">Security</h2>
      <p>
        We use industry-standard safeguards to protect your information. No method of transmission or storage is completely
        secure, but we continuously work to protect your data.
      </p>
    </PolicyLayout>
  );
}
