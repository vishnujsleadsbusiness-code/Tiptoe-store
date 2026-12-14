import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ShopView } from "@/components/products/ShopView";
import { Breadcrumbs } from "@/components/ui/misc";
import { collections, getCollection } from "@/data/site";

export function generateStaticParams() {
  return collections.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/collections/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const c = getCollection(slug);
  return c ? { title: c.title, description: c.description } : { title: "Collection not found" };
}

export default function CollectionPage({ params }: PageProps<"/collections/[slug]">) {
  return (
    <Suspense fallback={<div className="container-x py-24"><div className="skeleton h-12 w-72 rounded" /></div>}>
      <CollectionContent params={params} />
    </Suspense>
  );
}

async function CollectionContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = getCollection(slug);
  if (!c) notFound();

  return (
    <>
      <section className="relative overflow-hidden border-b border-line">
        <Image src={c.image} alt="" fill priority sizes="100vw" className="object-cover opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/80 to-ink/30" />
        <div className="container-x relative py-16 sm:py-24">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Collections", href: "/collections" }, { label: c.title }]} />
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.25em] text-lime">Collection</p>
          <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-6xl">{c.title}</h1>
          <p className="mt-3 max-w-xl text-lg text-white/75">{c.description}</p>
        </div>
      </section>
      <ShopView collection={c.slug} hideCategory={!!c.filter.categories} />
    </>
  );
}
