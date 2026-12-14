"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Search } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Price } from "@/components/ui/misc";
import { products } from "@/data/products";
import { filterProducts } from "@/features/products/filter-products";
import { DEFAULT_FILTERS } from "@/features/products/filter-products";
import { useUIStore } from "@/store/ui-store";

const popular = ["Running", "Vertex", "Basketball", "White", "Formal", "Kids"];

export function SearchOverlay() {
  const open = useUIStore((s) => s.searchOpen);
  const setOpen = useUIStore((s) => s.setSearchOpen);
  const router = useRouter();
  const [query, setQuery] = useState("");

  const results = useMemo(
    () => (query.trim() ? filterProducts(products, { ...DEFAULT_FILTERS, query }).slice(0, 6) : []),
    [query],
  );

  const close = () => {
    setOpen(false);
    setQuery("");
  };

  const submit = (q: string) => {
    const term = q.trim();
    close();
    router.push(term ? `/shop?q=${encodeURIComponent(term)}` : "/shop");
  };

  return (
    <Modal open={open} onClose={close} size="lg" className="sm:mt-[-10vh]">
      <form
        className="flex items-center gap-3 border-b border-line px-5 py-4 pr-16"
        onSubmit={(e) => {
          e.preventDefault();
          submit(query);
        }}
      >
        <Search className="h-5 w-5 shrink-0 text-lime" />
        <input
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search for shoes, brands, colours…"
          className="h-10 w-full bg-transparent text-lg outline-none placeholder:text-subtle"
          aria-label="Search products"
        />
      </form>

      <div className="max-h-[60vh] overflow-y-auto p-5">
        {!query.trim() && (
          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-subtle">Popular searches</p>
            <div className="flex flex-wrap gap-2">
              {popular.map((p) => (
                <button
                  key={p}
                  onClick={() => setQuery(p)}
                  className="rounded-full border border-line px-4 py-2 text-sm text-muted transition hover:border-lime hover:text-lime"
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        )}

        {query.trim() && results.length === 0 && (
          <p className="py-10 text-center text-muted">No shoes match “{query}”. Try another search.</p>
        )}

        {results.length > 0 && (
          <ul className="space-y-1">
            {results.map((p) => (
              <li key={p.id}>
                <Link
                  href={`/product/${p.slug}`}
                  onClick={close}
                  className="flex items-center gap-4 rounded-2xl p-2 transition hover:bg-white/5"
                >
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-card">
                    <Image src={p.images[0]} alt={p.name} fill sizes="64px" className="object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-subtle">{p.brand}</p>
                    <p className="truncate font-medium">{p.name}</p>
                  </div>
                  <Price price={p.price} size="sm" />
                </Link>
              </li>
            ))}
            <li>
              <button
                onClick={() => submit(query)}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-2xl border border-line py-3 text-sm font-semibold text-lime transition hover:bg-lime/5"
              >
                See all results for “{query}” <ArrowRight className="h-4 w-4" />
              </button>
            </li>
          </ul>
        )}
      </div>
    </Modal>
  );
}
