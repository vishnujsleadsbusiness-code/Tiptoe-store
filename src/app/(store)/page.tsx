import { ProductRail } from "@/components/home/ClientSections";
import { HeroSlider } from "@/components/home/HeroSlider";
import { CompareSlider, CountdownOffer, ShopBySport, type SportRow } from "@/components/home/HomeInteractive";
import {
  CategoryIconGrid,
  FeatureStrip,
  Lookbook,
  NewArrivalsSplit,
  StatementBand,
  Testimonials,
  ThreeDLab,
} from "@/components/home/Sections";
import { products } from "@/data/products";
import type { Category } from "@/types";

const sports: { label: string; category: Category; href: string; blurb: string }[] = [
  { label: "Running", category: "running", href: "/collections/running", blurb: "Light, breathable trainers for every pace." },
  { label: "Basketball", category: "basketball", href: "/collections/basketball", blurb: "Lockdown support and grip for hard cuts." },
  { label: "Training", category: "sports", href: "/collections/sports", blurb: "Stable platforms from the gym to the track." },
  { label: "Lifestyle", category: "sneakers", href: "/collections/sneakers", blurb: "Street-ready classics and statement soles." },
  { label: "Casual", category: "casual", href: "/collections/casual", blurb: "Easy everyday pairs that go with everything." },
  { label: "Formal", category: "formal", href: "/collections/formal", blurb: "Polished leather for the big occasions." },
];

export default function HomePage() {
  const bestSellers = products
    .filter((p) => p.bestSeller && !p.model3d)
    .sort((a, b) => b.reviewCount - a.reviewCount)
    .slice(0, 10);
  const freshDrops = [...products].filter((p) => p.newArrival).sort((a, b) => b.releaseDate.localeCompare(a.releaseDate));
  const vertex = products.filter((p) => p.model3d);

  const sportRows: SportRow[] = sports.map((s) => {
    const inCategory = products.filter((p) => p.category === s.category && !p.model3d).sort((a, b) => b.reviewCount - a.reviewCount);
    return {
      label: s.label,
      href: s.href,
      blurb: s.blurb,
      count: inCategory.length,
      images: inCategory.slice(0, 2).map((p) => ({ src: p.images[0], name: p.name, slug: p.slug })),
    };
  });

  return (
    <>
      <HeroSlider />
      <CategoryIconGrid />
      <ShopBySport rows={sportRows} />
      <ProductRail
        eyebrow="Customer favourites"
        title="Our best sellers"
        description=""
        items={bestSellers}
        label="Best sellers carousel"
        href="/collections/best-sellers"
      />
      <CompareSlider />
      <ThreeDLab items={vertex} />
      <CountdownOffer />
      <NewArrivalsSplit />
      <ProductRail
        eyebrow="Just dropped"
        title="Fresh drops"
        description=""
        items={freshDrops}
        label="Fresh drops carousel"
        href="/collections/new-arrivals"
      />
      <FeatureStrip />
      <StatementBand />
      <Lookbook />
      <Testimonials />
  
    </>
  );
}
