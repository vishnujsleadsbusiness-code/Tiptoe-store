import type { Metadata } from "next";
import { Footprints, Ruler, Sparkles, Weight } from "lucide-react";
import { Reveal } from "@/components/animations/Reveal";
import { SizeGuideTabs } from "@/components/layout/SizeGuideTabs";
import { measuringSteps } from "@/components/products/SizeGuideTable";
import { ButtonLink } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/misc";

export const metadata: Metadata = {
  title: "Size guide",
  description: "Find your perfect fit — UK, US and EU shoe size conversions for men, women and kids, plus how to measure your feet.",
};

const tips = [
  { icon: Footprints, title: "Running & training", text: "Leave a thumb's width (about 1 cm) in front of your longest toe. Feet swell on longer runs, so size up half if you're between sizes." },
  { icon: Weight, title: "Basketball", text: "Look for a snug heel and midfoot lockdown. If you wear thick court socks, go half a size up." },
  { icon: Sparkles, title: "Sneakers & casual", text: "Most of our lifestyle sneakers fit true to size. Chunky soles and high-tops may feel slightly snug at first." },
  { icon: Ruler, title: "Formal & heels", text: "Leather shapes to your foot over time — choose your usual size, or half down if you're between sizes." },
];

export default function SizeGuidePage() {
  return (
    <>
      <PageHeader eyebrow="Fit guide" title="Find your perfect size" description="All TIPTOE sizes are listed in UK sizing. Use the charts below to convert and measure your feet at home." />
      <div className="container-x grid gap-12 py-12 lg:grid-cols-[1.3fr_1fr]">
        <section aria-labelledby="charts">
          <h2 id="charts" className="mb-6 font-display text-2xl font-semibold">
            Size charts
          </h2>
          <SizeGuideTabs />
          <p className="mt-4 text-xs text-subtle">Conversions are a guide — fit can vary slightly between styles. Check the fit notes on each product page.</p>
        </section>

        <Reveal className="rounded-3xl border border-line bg-surface p-6 sm:p-8">
          <h2 className="flex items-center gap-2 font-display text-2xl font-semibold">
            <Ruler className="h-5 w-5 text-lime" /> How to measure
          </h2>
          <ol className="mt-6 space-y-4">
            {measuringSteps.map((step, i) => (
              <li key={step} className="flex gap-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-lime/10 font-display text-sm font-bold text-lime">{i + 1}</span>
                <p className="pt-1 text-sm leading-relaxed text-muted">{step}</p>
              </li>
            ))}
          </ol>
        </Reveal>
      </div>

      <section className="container-x pb-8">
        <h2 className="mb-6 font-display text-2xl font-semibold">Fit tips by category</h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {tips.map(({ icon: Icon, title, text }, i) => (
            <Reveal key={title} delay={i * 0.06} className="rounded-3xl border border-line bg-card p-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-lime/10 text-lime">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{text}</p>
            </Reveal>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap gap-3">
          <ButtonLink href="/shop">Shop all shoes</ButtonLink>
          <ButtonLink href="/policies/returns" variant="secondary">
            Free size exchanges
          </ButtonLink>
        </div>
      </section>
    </>
  );
}
