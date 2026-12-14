import type { Metadata } from "next";
import Image from "next/image";
import { ArrowRight, Box, Leaf, Ruler, ShieldCheck, Sparkles, Users } from "lucide-react";
import { Reveal, Stagger, StaggerItem } from "@/components/animations/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/misc";
import { siteConfig } from "@/data/site";

export const metadata: Metadata = {
  title: "About us",
  description: `The story behind ${siteConfig.name} — premium footwear you can explore in 3D before you buy.`,
};

const stats = [
  { value: "2.4L+", label: "Happy customers" },
  { value: "40+", label: "Curated styles" },
  { value: "4.8★", label: "Average rating" },
  { value: "28K", label: "Pin codes served" },
];

const values = [
  {
    icon: Box,
    title: "See it before you buy",
    text: "Every flagship pair is modelled in 3D so you can spin and zoom it — no more guessing from a single photo.",
  },
  {
    icon: ShieldCheck,
    title: "Quality, checked twice",
    text: "Each pair is inspected by our team before dispatch. If it isn't perfect, it doesn't leave the warehouse.",
  },
  {
    icon: Ruler,
    title: "Fit comes first",
    text: "Detailed size charts, fit notes from real buyers and free exchanges mean your next pair actually fits.",
  },
  {
    icon: Leaf,
    title: "Lighter footprint",
    text: "Recycled packaging, consolidated shipments and a growing range made with recycled knits and foams.",
  },
];

const timeline = [
  { year: "2022", title: "A garage in Bengaluru", text: "Three sneakerheads start reselling limited pairs and obsessing over fit feedback." },
  { year: "2023", title: "Our first in-house line", text: "The Tiptoe label launches with the Cloud White — still a best seller today." },
  { year: "2025", title: "The 3D Lab opens", text: "We start modelling shoes in 3D so customers can inspect every stitch online." },
  { year: "2026", title: "Vertex One", text: "Our first shoe designed in 3D from day one — fully explorable in your browser." },
];

export default function AboutPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-line">
        <Image src="/images/banners/street-lifestyle.jpg" alt="" fill priority sizes="100vw" className="object-cover opacity-35" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/85 to-ink/30" aria-hidden />
        <div className="container-x relative py-24 sm:py-32">
          <Reveal>
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.25em] text-lime">About {siteConfig.shortName}</p>
            <h1 className="max-w-3xl font-display text-5xl font-semibold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
              We build the future of how you <span className="text-gradient">shop for shoes.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg text-muted">
              {siteConfig.name} blends premium footwear with interactive 3D, so every pair you buy is one you&apos;ve truly seen,
              explored and made your own.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="container-x py-16">
        <Stagger className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {stats.map((s) => (
            <StaggerItem key={s.label} className="rounded-3xl border border-line bg-card p-6 text-center sm:p-8">
              <p className="font-display text-4xl font-semibold text-lime sm:text-5xl">{s.value}</p>
              <p className="mt-2 text-sm text-muted">{s.label}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      <section className="container-x grid items-center gap-12 py-12 lg:grid-cols-2">
        <Reveal className="relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-line">
          <Image src="/images/banners/neon-pedestal.jpg" alt="A sneaker displayed on a neon-lit pedestal" fill sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover" />
        </Reveal>
        <Reveal delay={0.1}>
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.25em] text-lime">Our story</p>
          <h2 className="font-display text-4xl font-semibold tracking-tight">Born from a love of sneakers — and a hatred of bad fits.</h2>
          <div className="mt-6 space-y-4 text-muted">
            <p>
              We started {siteConfig.shortName} after one too many online orders that looked nothing like the photos. Flat images
              can&apos;t show how a midsole curves, how a knit catches the light or how a colourway looks from the back.
            </p>
            <p>
              So we built a store where you can inspect shoes the way you would in a boutique: turn them over, zoom into the
              stitching and try different colourways — right in your browser, on any device.
            </p>
            <p>
              Today we curate performance runners, court icons, everyday sneakers and refined formal pairs from our own label and
              partner brands, all backed by quality checks and hassle-free exchanges.
            </p>
          </div>
          <ButtonLink href="/collections/vertex-3d" className="mt-8" icon={<Sparkles className="h-4 w-4" />}>
            Explore the 3D Lab
          </ButtonLink>
        </Reveal>
      </section>

      <section className="container-x py-20">
        <SectionHeading eyebrow="What we stand for" title="Our values" description="Four promises behind every pair we sell." />
        <Stagger className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {values.map(({ icon: Icon, title, text }) => (
            <StaggerItem key={title} className="group rounded-3xl border border-line bg-card p-6 transition hover:border-lime/40">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-lime/10 text-lime transition group-hover:bg-lime group-hover:text-onlime">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-5 font-display text-lg font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{text}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      <section className="border-y border-line bg-surface py-20">
        <div className="container-x">
          <SectionHeading eyebrow="Milestones" title="The journey so far" />
          <div className="relative grid gap-8 md:grid-cols-4">
            <span className="absolute left-0 right-0 top-5 hidden h-px bg-line-strong md:block" aria-hidden />
            {timeline.map((t, i) => (
              <Reveal key={t.year} delay={i * 0.08}>
                <div className="relative">
                  <span className="relative z-10 flex h-10 w-10 items-center justify-center rounded-full bg-lime font-display text-xs font-bold text-onlime">
                    {i + 1}
                  </span>
                  <p className="mt-5 font-display text-3xl font-semibold text-lime">{t.year}</p>
                  <h3 className="mt-1 font-semibold">{t.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{t.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x py-20">
        <Reveal className="relative overflow-hidden rounded-[2rem] border border-line">
          <Image src="/images/banners/neon-court.jpg" alt="" fill sizes="100vw" className="object-cover opacity-40" />
          <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/80 to-transparent" aria-hidden />
          <div className="relative max-w-xl p-8 sm:p-14">
            <Users className="h-8 w-8 text-lime" />
            <h2 className="mt-5 font-display text-3xl font-semibold sm:text-4xl">Join 2.4 lakh+ people stepping into the future.</h2>
            <p className="mt-3 text-muted">Find your next pair and see it in 3D before it lands at your door.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/shop" icon={<ArrowRight className="h-4 w-4" />} className="flex-row-reverse">
                Shop now
              </ButtonLink>
              <ButtonLink href="/contact" variant="secondary">
                Talk to us
              </ButtonLink>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
