import Link from "next/link";
import type { ReactNode } from "react";
import { FileText, Lock, RotateCcw, Scale, Truck, type LucideIcon } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/misc";
import { cn } from "@/lib/utils";

export interface PolicyMeta {
  slug: "privacy" | "terms" | "shipping" | "returns";
  title: string;
  summary: string;
  icon: LucideIcon;
}

export const policies: PolicyMeta[] = [
  { slug: "shipping", title: "Shipping policy", summary: "Delivery timelines, charges and serviceable areas.", icon: Truck },
  { slug: "returns", title: "Return & refund policy", summary: "30-day returns, exchanges and refund timelines.", icon: RotateCcw },
  { slug: "privacy", title: "Privacy policy", summary: "What data we collect and how we protect it.", icon: Lock },
  { slug: "terms", title: "Terms & conditions", summary: "The rules for using our store and services.", icon: Scale },
];

export const POLICY_UPDATED = "1 Dec 2026";

export function PolicyLayout({
  current,
  sections,
  intro,
  children,
}: {
  current: PolicyMeta["slug"];
  sections: { id: string; title: string }[];
  intro: ReactNode;
  children: ReactNode;
}) {
  const meta = policies.find((p) => p.slug === current)!;
  const Icon = meta.icon;
  return (
    <>
      <section className="relative overflow-hidden border-b border-line bg-surface">
        <div className="grid-bg absolute inset-0 opacity-60" aria-hidden />
        <div className="container-x relative py-12 sm:py-16">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Policies", href: "/policies" }, { label: meta.title }]} />
          <span className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-lime text-onlime">
            <Icon className="h-5 w-5" />
          </span>
          <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">{meta.title}</h1>
          <p className="mt-3 flex items-center gap-2 text-sm text-subtle">
            <FileText className="h-4 w-4" /> Last updated {POLICY_UPDATED}
          </p>
        </div>
      </section>

      <div className="container-x grid gap-10 py-12 lg:grid-cols-[260px_1fr]">
        <aside className="space-y-8 lg:sticky lg:top-24 lg:self-start">
          <nav aria-label="On this page" className="hidden lg:block">
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-subtle">On this page</p>
            <ul className="space-y-1 border-l border-line">
              {sections.map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="-ml-px block border-l border-transparent py-1.5 pl-4 text-sm text-muted transition hover:border-lime hover:text-white">
                    {s.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Policies">
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-subtle">All policies</p>
            <ul className="grid gap-1 sm:grid-cols-2 lg:grid-cols-1">
              {policies.map((p) => (
                <li key={p.slug}>
                  <Link
                    href={`/policies/${p.slug}`}
                    aria-current={p.slug === current ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition",
                      p.slug === current ? "bg-lime/10 font-semibold text-lime" : "text-muted hover:bg-white/5 hover:text-white",
                    )}
                  >
                    <p.icon className="h-4 w-4" /> {p.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        <article className="prose-policy max-w-3xl">
          <div className="rounded-2xl border border-line bg-card p-5 text-sm">{intro}</div>
          {children}
          <h2>Questions?</h2>
          <p>
            If anything in this policy is unclear, please <Link href="/contact">contact our care team</Link> or visit the{" "}
            <Link href="/faq">FAQ</Link>. This is a demo storefront — the policies below are sample content for illustration.
          </p>
        </article>
      </div>
    </>
  );
}
