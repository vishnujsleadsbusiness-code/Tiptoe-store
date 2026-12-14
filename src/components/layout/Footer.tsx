import Link from "next/link";
import { CreditCard, Headphones, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import { siteConfig } from "@/data/site";
import { FooterNewsletter } from "./FooterNewsletter";
import { Logo } from "./Logo";

const columns = [
  {
    title: "Shop",
    links: [
      { label: "All shoes", href: "/shop" },
      { label: "Men", href: "/men" },
      { label: "Women", href: "/women" },
      { label: "Kids", href: "/kids" },
      { label: "Collections", href: "/collections" },
      { label: "3D Lab", href: "/collections/vertex-3d" },
    ],
  },
  {
    title: "Help",
    links: [
      { label: "FAQ", href: "/faq" },
      { label: "Size guide", href: "/size-guide" },
      { label: "Shipping policy", href: "/policies/shipping" },
      { label: "Returns & refunds", href: "/policies/returns" },
      { label: "Track an order", href: "/account/orders" },
      { label: "Contact us", href: "/contact" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About us", href: "/about" },
      { label: "My account", href: "/account" },
      { label: "Wishlist", href: "/wishlist" },
      { label: "Privacy policy", href: "/policies/privacy" },
      { label: "Terms & conditions", href: "/policies/terms" },
    ],
  },
];

const perks = [
  { icon: Truck, title: "Free shipping", text: "On orders above ₹2,999" },
  { icon: RotateCcw, title: "30-day returns", text: "Hassle-free exchanges" },
  { icon: ShieldCheck, title: "100% authentic", text: "Quality checked pairs" },
  { icon: Headphones, title: "Here to help", text: "Mon–Sat, 9am–9pm" },
];

export function Footer() {
  return (
    <footer className="mt-24 border-t border-line bg-surface">
      <FooterNewsletter />
      <div className="container-x grid grid-cols-2 gap-6 border-b border-line py-10 lg:grid-cols-4">
        {perks.map(({ icon: Icon, title, text }) => (
          <div key={title} className="flex items-center gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-lime/10 text-lime">
              <Icon className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-semibold">{title}</p>
              <p className="text-xs text-subtle">{text}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="container-x grid grid-cols-2 gap-x-6 gap-y-10 py-12 sm:grid-cols-3 sm:gap-12 sm:py-14 lg:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="col-span-2 max-w-sm sm:col-span-3 lg:col-span-1">
          <Logo />
          <p className="mt-5 font-display text-2xl font-semibold leading-tight">
            {siteConfig.tagline.split(" ").slice(0, -1).join(" ")}{" "}
            <span className="text-lime">{siteConfig.tagline.split(" ").slice(-1)}</span>
          </p>
          <p className="mt-4 text-sm leading-relaxed text-muted">{siteConfig.description}</p>
          <div className="mt-6 space-y-1 text-sm text-muted">
            <p>{siteConfig.address}</p>
            <p>
              <a href={`mailto:${siteConfig.email}`} className="hover:text-lime">{siteConfig.email}</a> ·{" "}
              <a href={`tel:${siteConfig.phone.replace(/\s/g, "")}`} className="hover:text-lime">{siteConfig.phone}</a>
            </p>
          </div>
        </div>
        {columns.map((col) => (
          <div key={col.title}>
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-subtle">{col.title}</p>
            <ul className="space-y-3">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-sm text-muted transition hover:text-white">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-line">
        <div className="container-x flex flex-col items-center justify-between gap-4 py-6 text-xs text-subtle sm:flex-row">
          <div className="space-y-1 text-center sm:text-left">
            <p>© 2026 {siteConfig.name}. Demo storefront — no real orders or payments are processed.</p>
            <p>
              3D model “MaterialsVariantsShoe” © 2020 Shopify Inc., CC BY 4.0, via{" "}
              <a href="https://github.com/KhronosGroup/glTF-Sample-Assets" target="_blank" rel="noreferrer" className="underline hover:text-white">
                Khronos glTF Sample Assets
              </a>
              . Photos via Unsplash.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <CreditCard className="h-4 w-4" />
            <span>Cash on delivery · Cards (demo)</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
