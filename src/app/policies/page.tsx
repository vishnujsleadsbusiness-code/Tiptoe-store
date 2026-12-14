import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { POLICY_UPDATED, policies } from "@/components/layout/PolicyLayout";
import { PageHeader } from "@/components/ui/misc";

export const metadata: Metadata = {
  title: "Policies",
  description: "Shipping, returns, privacy and terms for shopping at TIPTOE.",
};

export default function PoliciesPage() {
  return (
    <>
      <PageHeader eyebrow="Store policies" title="Policies" description={`Everything you need to know about shopping with us. Last updated ${POLICY_UPDATED}.`} />
      <div className="container-x grid gap-5 py-12 sm:grid-cols-2">
        {policies.map(({ slug, title, summary, icon: Icon }) => (
          <Link
            key={slug}
            href={`/policies/${slug}`}
            className="group flex items-start gap-5 rounded-3xl border border-line bg-card p-6 transition hover:border-lime/40 sm:p-8"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-lime/10 text-lime transition group-hover:bg-lime group-hover:text-onlime">
              <Icon className="h-5 w-5" />
            </span>
            <div className="flex-1">
              <h2 className="font-display text-xl font-semibold">{title}</h2>
              <p className="mt-1 text-sm text-muted">{summary}</p>
            </div>
            <ArrowRight className="mt-1 h-5 w-5 text-subtle transition group-hover:translate-x-1 group-hover:text-lime" />
          </Link>
        ))}
      </div>
    </>
  );
}
