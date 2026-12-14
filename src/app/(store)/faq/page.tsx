import type { Metadata } from "next";
import { MessageCircle } from "lucide-react";
import { FaqList } from "@/components/layout/FaqList";
import { ButtonLink } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/misc";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Answers about orders, shipping, returns, sizing, the 3D viewer and payments at TIPTOE.",
};

export default function FaqPage() {
  return (
    <>
      <PageHeader eyebrow="Help centre" title="Frequently asked questions" description="Quick answers about orders, delivery, returns, sizing and our 3D shoe experience." />
      <div className="container-x py-12">
        <FaqList />
        <div className="mt-16 flex flex-col items-center justify-between gap-6 rounded-3xl border border-line bg-surface p-8 text-center sm:flex-row sm:text-left">
          <div className="flex flex-col items-center gap-4 sm:flex-row">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-lime/10 text-lime">
              <MessageCircle className="h-5 w-5" />
            </span>
            <div>
              <p className="font-display text-xl font-semibold">Still have questions?</p>
              <p className="text-sm text-muted">Our care team replies within 24 hours.</p>
            </div>
          </div>
          <ButtonLink href="/contact">Contact us</ButtonLink>
        </div>
      </div>
    </>
  );
}
