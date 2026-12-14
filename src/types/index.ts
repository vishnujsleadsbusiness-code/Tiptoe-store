export type Gender = "men" | "women" | "kids" | "unisex";

export type Category =
  | "running"
  | "sneakers"
  | "basketball"
  | "casual"
  | "formal"
  | "sports";

/** Built-in material variants shipped inside the GLB (KHR_materials_variants). */
export type ModelVariant = "midnight" | "beach" | "street";

export interface ProductColor {
  name: string;
  hex: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  sku: string;
  brand: string;
  category: Category;
  gender: Gender;
  description: string;
  highlights: string[];
  material: string;
  price: number;
  originalPrice: number;
  images: string[];
  /** Path to a GLB/GLTF model in /public, or null when no 3D model exists. */
  model3d: string | null;
  modelVariant?: ModelVariant;
  sizes: number[];
  unavailableSizes?: number[];
  colors: ProductColor[];
  rating: number;
  reviewCount: number;
  stock: number;
  featured: boolean;
  newArrival: boolean;
  bestSeller: boolean;
  trending: boolean;
  tags: string[];
  /** ISO date string – used for "newest" sorting. */
  releaseDate: string;
}

export interface Review {
  id: string;
  productId: string | null;
  author: string;
  city: string;
  rating: number;
  title: string;
  body: string;
  date: string;
  verified: boolean;
  size?: string;
}

export type SortOption =
  | "featured"
  | "newest"
  | "price-asc"
  | "price-desc"
  | "rating"
  | "discount";

export interface ProductFilters {
  query: string;
  categories: Category[];
  genders: Gender[];
  brands: string[];
  sizes: number[];
  colors: string[];
  priceRange: [number, number];
  newArrival: boolean;
  bestSeller: boolean;
  featured: boolean;
  inStockOnly: boolean;
}

export interface CartItem {
  /** productId + size + color – unique line key */
  key: string;
  productId: string;
  slug: string;
  name: string;
  brand: string;
  image: string;
  price: number;
  originalPrice: number;
  size: number;
  sizeLabel: string;
  color: string;
  colorHex: string;
  quantity: number;
  maxQuantity: number;
  /** Extra description, e.g. 3D customisation summary. */
  customization?: string;
}

export interface Coupon {
  code: string;
  label: string;
  type: "percent" | "flat" | "shipping";
  value: number;
  minSubtotal: number;
  maxDiscount?: number;
}

export type DeliveryMethod = "standard" | "express";
export type PaymentMethod = "cod" | "card";

export interface Totals {
  itemCount: number;
  subtotal: number;
  mrpTotal: number;
  productSavings: number;
  couponDiscount: number;
  shipping: number;
  codFee: number;
  total: number;
}

export interface Address {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  /** Demo only – stored in LocalStorage, never do this in production. */
  password: string;
  verified: boolean;
  addresses: Address[];
  createdAt: string;
}

export type OrderStatus =
  | "placed"
  | "confirmed"
  | "processing"
  | "shipped"
  | "out-for-delivery"
  | "delivered"
  | "cancelled";

export interface OrderShippingAddress {
  fullName: string;
  email: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
}

export interface Order {
  id: string;
  number: string;
  userId: string;
  items: CartItem[];
  shippingAddress: OrderShippingAddress;
  delivery: DeliveryMethod;
  payment: { method: PaymentMethod; cardLast4?: string; cardBrand?: string };
  coupon: string | null;
  totals: Totals;
  placedAt: string;
  estimatedDelivery: string;
  cancelledAt?: string;
  cancelReason?: string;
}
