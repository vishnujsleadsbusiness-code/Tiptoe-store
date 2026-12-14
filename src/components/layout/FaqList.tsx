"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Search } from "lucide-react";
import { faqGroups } from "@/data/faq";
import { cn } from "@/lib/utils";

function FaqItem({ q, a, open, onToggle, id }: { q: string; a: string; open: boolean; onToggle: () => void; id: string }) {
  return (
    <div className={cn("rounded-2xl border transition", open ? "border-lime/30 bg-card" : "border-line bg-card/50 hover:border-line-strong")}>
      <h3>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          id={`${id}-button`}
          className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-medium"
        >
          {q}
          <ChevronDown className={cn("h-5 w-5 shrink-0 text-subtle transition-transform duration-300", open && "rotate-180 text-lime")} />
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={`${id}-panel`}
            role="region"
            aria-labelledby={`${id}-button`}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <p className="px-5 pb-5 text-sm leading-relaxed text-muted">{a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function FaqList() {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState("all");
  const [openId, setOpenId] = useState<string | null>("orders-0");

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    return faqGroups
      .filter((g) => active === "all" || g.id === active)
      .map((g) => ({
        ...g,
        items: g.items
          .map((item, i) => ({ ...item, key: `${g.id}-${i}` }))
          .filter((item) => !q || item.q.toLowerCase().includes(q) || item.a.toLowerCase().includes(q)),
      }))
      .filter((g) => g.items.length);
  }, [query, active]);

  return (
    <div className="grid gap-10 lg:grid-cols-[240px_1fr]">
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search questions…"
            aria-label="Search FAQs"
            className="h-12 w-full rounded-full border border-line bg-surface pl-11 pr-4 text-sm outline-none placeholder:text-subtle focus:border-lime/70"
          />
        </div>
        <nav className="scrollbar-none mt-4 flex gap-2 overflow-x-auto lg:flex-col" aria-label="FAQ topics">
          {[{ id: "all", title: "All topics" }, ...faqGroups].map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setActive(g.id)}
              aria-pressed={active === g.id}
              className={cn(
                "shrink-0 rounded-full px-4 py-2.5 text-left text-sm font-medium transition lg:rounded-xl",
                active === g.id ? "bg-lime text-onlime" : "text-muted hover:bg-white/5 hover:text-white",
              )}
            >
              {g.title}
            </button>
          ))}
        </nav>
      </aside>

      <div className="space-y-10">
        {groups.length === 0 && (
          <div className="rounded-3xl border border-dashed border-line p-10 text-center">
            <p className="font-semibold">No answers match “{query}”.</p>
            <p className="mt-2 text-sm text-muted">
              Try different keywords or{" "}
              <Link href="/contact" className="text-lime hover:underline">
                contact our team
              </Link>
              .
            </p>
          </div>
        )}
        {groups.map((g) => (
          <section key={g.id} aria-labelledby={`faq-${g.id}`}>
            <h2 id={`faq-${g.id}`} className="mb-4 font-display text-2xl font-semibold">
              {g.title}
            </h2>
            <div className="space-y-3">
              {g.items.map((item) => (
                <FaqItem
                  key={item.key}
                  id={`faq-${item.key}`}
                  q={item.q}
                  a={item.a}
                  open={openId === item.key || (!!query.trim() && openId === null)}
                  onToggle={() => setOpenId(openId === item.key ? null : item.key)}
                />
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
