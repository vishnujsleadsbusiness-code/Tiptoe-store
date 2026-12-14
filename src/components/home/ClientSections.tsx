"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { ProductCard } from "@/components/products/ProductCard";
import { SectionHeading } from "@/components/ui/misc";
import type { Product } from "@/types";

export function ProductRail({
  eyebrow,
  title,
  description,
  items,
  label,
  href,
}: {
  eyebrow: string;
  title: React.ReactNode;
  description?: string;
  items: Product[];
  /** Accessible name for the carousel region. */
  label: string;
  href?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [first, setFirst] = useState(0);
  const step = () => {
    const card = ref.current?.firstElementChild as HTMLElement | null;
    return card ? card.offsetWidth + 16 : 1;
  };
  const scroll = (dir: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };
  const onScroll = () => {
    const el = ref.current;
    if (!el) return;
    const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
    setFirst(atEnd ? items.length - 1 : Math.round(el.scrollLeft / step()));
  };
  const btn = "flex h-11 w-11 items-center justify-center rounded-full border border-line transition hover:border-lime hover:text-lime disabled:pointer-events-none disabled:opacity-35";
  return (
    <section className="mt-16 lg:mt-20">
      <div className="container-x">
        <SectionHeading
        dot
          eyebrow={eyebrow}
          title={title}
          description={description}
          action={
            <div className="flex items-center gap-4">
              {href && (
                <Link href={href} className="hidden text-sm font-semibold text-lime hover:underline sm:block">
                  View all
                </Link>
              )}
              <p className="font-display text-sm tabular-nums text-muted" aria-hidden>
                <span className="text-base font-semibold text-white">{String(first + 1).padStart(2, "0")}</span> / {String(items.length).padStart(2, "0")}
              </p>
              <div className="flex gap-2">
                <button onClick={() => scroll(-1)} aria-label="Scroll left" disabled={first === 0} className={btn}>
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button onClick={() => scroll(1)} aria-label="Scroll right" disabled={first >= items.length - 1} className={btn}>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          }
        />
      </div>
      <div
        ref={ref}
        className="container-x flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto pb-4 scrollbar-none sm:scroll-px-6 lg:scroll-px-16"
        role="region"
        aria-label={label}
        onScroll={onScroll}
        tabIndex={0}
      >
        {items.map((p) => (
          <div key={p.id} className="w-[46%] shrink-0 snap-start sm:w-[31%] lg:w-[23%]">
            <ProductCard product={p} />
          </div>
        ))}
      </div>
    </section>
  );
}
