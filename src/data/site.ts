import type { Category, Coupon, Gender } from "@/types";

/** Change these two values to rebrand the whole storefront. */
export const siteConfig = {
  name: "TIPTOE",
  shortName: "Tiptoe",
  tagline: "STEP INTO THE FUTURE.",
  description:
    "Premium futuristic footwear — explore our flagship pairs in interactive 3D and shop sneakers, runners and more.",
  email: "care@tiptoe.demo",
  phone: "+91 80 4000 2026",
  address: "Level 9, Prism Towers, Indiranagar, Bengaluru 560038",
  freeShippingThreshold: 2999,
  standardShipping: 149,
  expressShipping: 299,
  codFee: 49,
};

export const DEMO_USER = {
  email: "demo@tiptoe.in",
  password: "Demo@123",
  name: "Aarav Mehta",
};

export const announcements = [
  "Free shipping on orders above ₹2,999",
  "Use code SOLE10 for 10% off your first order",
  "New: explore Vertex One in interactive 3D",
  "Easy 30-day returns & exchanges",
];

export interface NavItem {
  label: string;
  href: string;
}

export const mainNav: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/shop" },
  { label: "Men", href: "/men" },
  { label: "Women", href: "/women" },
  { label: "Kids", href: "/kids" },
  { label: "Collections", href: "/collections" },
];

export interface CategoryTile {
  label: string;
  href: string;
  image: string;
  blurb: string;
}

export const categoryTiles: CategoryTile[] = [
  { label: "Men", href: "/men", image: "/images/categories/men.jpg", blurb: "Bold everyday icons" },
  { label: "Women", href: "/women", image: "/images/categories/women.jpg", blurb: "From heels to hype" },
  { label: "Kids", href: "/kids", image: "/images/categories/kids.jpg", blurb: "Built for play" },
  { label: "Running", href: "/collections/running", image: "/images/categories/running.jpg", blurb: "Go further, faster" },
  { label: "Sneakers", href: "/collections/sneakers", image: "/images/categories/sneakers.jpg", blurb: "Street-ready classics" },
  { label: "Sports", href: "/collections/sports", image: "/images/categories/sports.jpg", blurb: "Train without limits" },
];

export interface Collection {
  slug: string;
  title: string;
  description: string;
  image: string;
  /** Filter applied on the collection page. */
  filter: {
    categories?: Category[];
    genders?: Gender[];
    flag?: "featured" | "newArrival" | "bestSeller" | "trending" | "3d";
  };
}

export const collections: Collection[] = [
  {
    slug: "vertex-3d",
    title: "Vertex One 3D Lab",
    description: "Our flagship sneaker — spin and zoom it live in 3D.",
    image: "/images/products/vertex-midnight-1.png",
    filter: { flag: "3d" },
  },
  {
    slug: "new-arrivals",
    title: "New Arrivals",
    description: "Fresh drops landing this season.",
    image: "/images/banners/neon-pedestal.jpg",
    filter: { flag: "newArrival" },
  },
  {
    slug: "best-sellers",
    title: "Best Sellers",
    description: "",
    image: "/images/banners/city-high.jpg",
    filter: { flag: "bestSeller" },
  },
  {
    slug: "trending",
    title: "Trending Now",
    description: "What the streets are wearing right now.",
    image: "/images/banners/neon-court.jpg",
    filter: { flag: "trending" },
  },
  {
    slug: "running",
    title: "Running",
    description: "Lightweight, responsive and ready for the long run.",
    image: "/images/categories/running.jpg",
    filter: { categories: ["running"] },
  },
  {
    slug: "sneakers",
    title: "Sneakers",
    description: "Lifestyle icons and modern street classics.",
    image: "/images/categories/sneakers.jpg",
    filter: { categories: ["sneakers"] },
  },
  {
    slug: "basketball",
    title: "Basketball",
    description: "Court-ready performance with street-ready style.",
    image: "/images/products/court-legacy-high.jpg",
    filter: { categories: ["basketball"] },
  },
  {
    slug: "sports",
    title: "Sports & Training",
    description: "Stable, grippy trainers for every workout.",
    image: "/images/categories/sports.jpg",
    filter: { categories: ["sports"] },
  },
  {
    slug: "casual",
    title: "Casual",
    description: "Easy everyday pairs that go with everything.",
    image: "/images/products/burgundy-skate.jpg",
    filter: { categories: ["casual"] },
  },
  {
    slug: "formal",
    title: "Formal",
    description: "Refined leather shoes and heels for big occasions.",
    image: "/images/products/double-monk.jpg",
    filter: { categories: ["formal"] },
  },
];

export function getCollection(slug: string) {
  return collections.find((c) => c.slug === slug);
}

export const coupons: Coupon[] = [
  { code: "SOLE10", label: "10% off your order", type: "percent", value: 10, minSubtotal: 0, maxDiscount: 1500 },
  { code: "LIME20", label: "20% off orders above ₹9,999", type: "percent", value: 20, minSubtotal: 9999, maxDiscount: 3000 },
  { code: "WELCOME500", label: "Flat ₹500 off above ₹3,999", type: "flat", value: 500, minSubtotal: 3999 },
  { code: "FREESHIP", label: "Free express shipping", type: "shipping", value: 0, minSubtotal: 0 },
];

export const indianStates = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Delhi", "Goa", "Gujarat",
  "Haryana", "Himachal Pradesh", "Jammu & Kashmir", "Jharkhand", "Karnataka", "Kerala", "Ladakh",
  "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Puducherry",
  "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand",
  "West Bengal",
];
