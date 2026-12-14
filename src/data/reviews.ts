import type { Product, Review } from "@/types";

/** Store-level testimonials shown on the home page. */
export const testimonials: Review[] = [
  {
    id: "t1",
    productId: null,
    author: "Priya Sharma",
    city: "Mumbai",
    rating: 5,
    title: "The 3D viewer sold me",
    body: "Being able to spin the Vertex One and zoom into the stitching before buying was a game changer. Fit is true to size and delivery took just two days.",
    date: "2026-11-24",
    verified: true,
  },
  {
    id: "t2",
    productId: null,
    author: "Rohan Iyer",
    city: "Bengaluru",
    rating: 5,
    title: "Premium from box to fit",
    body: "Packaging, quality and comfort are all top tier. My Phantom Runners have done 200 km already and still feel fresh.",
    date: "2026-11-10",
    verified: true,
  },
  {
    id: "t3",
    productId: null,
    author: "Ananya Gupta",
    city: "Delhi",
    rating: 4,
    title: "Easy exchange for size",
    body: "Ordered half a size small, the exchange was painless and the replacement arrived in three days. Love the Retro Max Blush colourway.",
    date: "2026-10-28",
    verified: true,
  },
  {
    id: "t4",
    productId: null,
    author: "Kabir Khan",
    city: "Hyderabad",
    rating: 5,
    title: "Best sneaker store UI",
    body: "Filters actually work, checkout is quick and the order tracking timeline is super clear. Will definitely shop again.",
    date: "2026-10-15",
    verified: true,
  },
  {
    id: "t5",
    productId: null,
    author: "Meera Nair",
    city: "Kochi",
    rating: 5,
    title: "Kids love them",
    body: "Bought Pastel Pop Jr for my daughter — she refuses to wear anything else now. Sturdy and easy to clean.",
    date: "2026-09-30",
    verified: true,
  },
  {
    id: "t6",
    productId: null,
    author: "Arjun Desai",
    city: "Pune",
    rating: 4,
    title: "Formal pair that's comfy",
    body: "The Double Monks look sharp and I wore them for a 10-hour wedding day without any pain. Leather quality is excellent.",
    date: "2026-09-12",
    verified: true,
  },
];

const pool: Omit<Review, "id" | "productId">[] = [
  { author: "Vikram S.", city: "Chennai", rating: 5, title: "Instantly comfortable", body: "No break-in period at all. Cushioning is plush but still responsive.", date: "2026-11-18", verified: true, size: "UK 9" },
  { author: "Sneha R.", city: "Jaipur", rating: 5, title: "Looks even better in person", body: "The colours pop way more than in photos. Got compliments on day one.", date: "2026-11-05", verified: true, size: "UK 5" },
  { author: "Aditya P.", city: "Ahmedabad", rating: 4, title: "Great, runs slightly snug", body: "Quality is excellent. I'd suggest going half a size up if you have wide feet.", date: "2026-10-29", verified: true, size: "UK 10" },
  { author: "Nisha K.", city: "Kolkata", rating: 5, title: "Worth every rupee", body: "Premium materials and finishing. Packaging felt luxurious too.", date: "2026-10-21", verified: true, size: "UK 6" },
  { author: "Harsh M.", city: "Indore", rating: 4, title: "Solid everyday pair", body: "Wearing them daily for a month. Sole grip is great and they still look new.", date: "2026-10-08", verified: false, size: "UK 8" },
  { author: "Isha T.", city: "Chandigarh", rating: 5, title: "Fast delivery", body: "Arrived in two days with express shipping. Fit is perfect.", date: "2026-09-26", verified: true, size: "UK 4" },
  { author: "Rahul D.", city: "Lucknow", rating: 3, title: "Good but pricey", body: "Comfortable and well made, though I waited for a sale. Still happy overall.", date: "2026-09-14", verified: true, size: "UK 9" },
  { author: "Tanya B.", city: "Goa", rating: 5, title: "My new favourite", body: "Light, breathable and stylish. Already planning to get another colour.", date: "2026-08-30", verified: true, size: "UK 5" },
];

/** Deterministic set of reviews for a product (no randomness – safe for prerendering). */
export function getProductReviews(product: Product): Review[] {
  const seed = Number(product.id.replace(/\D/g, "")) || 1;
  const count = 4 + (seed % 3);
  return Array.from({ length: count }, (_, i) => {
    const base = pool[(seed + i * 3) % pool.length];
    return { ...base, id: `${product.id}-r${i}`, productId: product.id };
  });
}

/** Rating distribution (5★ → 1★) derived from the product rating. */
export function getRatingBreakdown(product: Product): number[] {
  const r = product.rating;
  const five = Math.round(Math.max(0, Math.min(1, (r - 3.6) / 1.4)) * 70 + 15);
  const four = Math.round(Math.max(8, 30 - (five - 50) / 3));
  const three = Math.max(2, Math.round((100 - five - four) * 0.6));
  const two = Math.max(1, Math.round((100 - five - four - three) * 0.6));
  const one = Math.max(0, 100 - five - four - three - two);
  return [five, four, three, two, one];
}
