import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/animations/Reveal";
import { ProductCard } from "@/components/products/ProductCard";
import { ProductMedia } from "@/components/products/ProductMedia";
import { ProductPurchase } from "@/components/products/ProductPurchase";
import { ProductReviews } from "@/components/products/ProductReviews";
import { Breadcrumbs, SectionHeading } from "@/components/ui/misc";
import { CATEGORY_LABELS, getProductBySlug, getRelatedProducts, products } from "@/data/products";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/product/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = getProductBySlug(slug);
  if (!p) return { title: "Product not found" };
  return {
    title: `${p.name} by ${p.brand}`,
    description: p.description,
    openGraph: { images: [p.images[0]] },
  };
}

function ProductSkeleton() {
  return (
    <div className="container-x pt-8">
      <div className="skeleton mb-6 h-4 w-64 rounded" />
      <div className="grid gap-10 lg:grid-cols-[1.15fr_1fr] xl:gap-16">
        <div className="skeleton aspect-square rounded-3xl" />
        <div className="space-y-4">
          <div className="skeleton h-6 w-40 rounded" />
          <div className="skeleton h-10 w-3/4 rounded" />
          <div className="skeleton h-8 w-48 rounded" />
          <div className="skeleton h-24 w-full rounded" />
          <div className="skeleton h-28 w-full rounded" />
        </div>
      </div>
    </div>
  );
}

export default function ProductPage({ params }: PageProps<"/product/[slug]">) {
  return (
    <Suspense fallback={<ProductSkeleton />}>
      <ProductContent params={params} />
    </Suspense>
  );
}

async function ProductContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();
  const related = getRelatedProducts(product, 4);

  return (
    <div className="pb-10">
      <div className="container-x pt-8">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Shop", href: "/shop" },
            { label: CATEGORY_LABELS[product.category], href: `/collections/${product.category}` },
            { label: product.name },
          ]}
        />
        <div className="grid gap-10 lg:grid-cols-[1.15fr_1fr] xl:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <ProductMedia product={product} />
          </div>
          <ProductPurchase product={product} />
        </div>
      </div>

      <section className="container-x mt-24">
        <ProductReviews product={product} />
      </section>

      <section className="container-x mt-24">
        <SectionHeading
          eyebrow="You may also like"
          title="Related products"
          action={
            <Link href={`/collections/${product.category}`} className="flex items-center gap-2 text-sm font-semibold text-lime hover:underline">
              More {CATEGORY_LABELS[product.category]} <ArrowRight className="h-4 w-4" />
            </Link>
          }
        />
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">
          {related.map((p, i) => (
            <Reveal key={p.id} delay={i * 0.06}>
              <ProductCard product={p} />
            </Reveal>
          ))}
        </div>
      </section>
    </div>
  );
}
