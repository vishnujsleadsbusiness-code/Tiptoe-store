import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/animations/Reveal";
import { Breadcrumbs, PageHeader } from "@/components/ui/misc";
import { products } from "@/data/products";
import { collections } from "@/data/site";
import { collectionPredicate } from "@/features/products/collections";

export const metadata: Metadata = {
  title: "Collections",
  description: "Explore curated TIPTOE collections — the 3D Lab, new arrivals, best sellers, running, basketball, formal and more.",
};

export default function CollectionsPage() {
  return (
    <>
      <PageHeader eyebrow="Curated edits" title="Collections" description="Hand-picked edits for every pace, court and occasion.">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Collections" }]} />
      </PageHeader>
      <div className="container-x grid gap-5 py-12 sm:grid-cols-2 lg:grid-cols-3">
        {collections.map((c, i) => {
          const count = products.filter(collectionPredicate(c.slug)).length;
          const featured = i === 0;
          return (
            <Reveal key={c.slug} delay={(i % 3) * 0.06} className={featured ? "sm:col-span-2 lg:col-span-2 lg:row-span-2" : ""}>
              <Link
                href={`/collections/${c.slug}`}
                className="group relative flex h-full min-h-72 flex-col justify-end overflow-hidden rounded-3xl border border-line bg-card p-6 sm:p-8"
              >
                <Image
                  src={c.image}
                  alt=""
                  fill
                  sizes={featured ? "(min-width: 1024px) 66vw, 100vw" : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"}
                  className="object-cover opacity-70 transition duration-700 group-hover:scale-105 group-hover:opacity-90"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent" />
                <div className="relative">
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-lime">{count} styles</p>
                  <h2 className={`mt-2 font-display font-semibold ${featured ? "text-4xl sm:text-5xl" : "text-2xl"}`}>{c.title}</h2>
                  <p className="mt-2 max-w-md text-sm text-white/75">{c.description}</p>
                </div>
                <span className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 backdrop-blur transition group-hover:bg-lime group-hover:text-onlime">
                  <ArrowUpRight className="h-5 w-5" />
                </span>
              </Link>
            </Reveal>
          );
        })}
      </div>
    </>
  );
}
