import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Box,
  Check,
  Feather,
  Footprints,
  Headphones,
  Palette,
  Rotate3d,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Truck,
  Wind,
} from "lucide-react";
import { Reveal, Stagger, StaggerItem } from "@/components/animations/Reveal";
import { Product3DCard } from "@/components/products/Product3DCard";
import { ButtonLink } from "@/components/ui/Button";
import { Rating, SectionHeading } from "@/components/ui/misc";
import { brands } from "@/data/products";
import { testimonials } from "@/data/reviews";
import { formatDate } from "@/lib/utils";
import type { Product } from "@/types";

const services = [
  { icon: Truck, title: "Free shipping", text: "On orders over ₹2,999" },
  { icon: RefreshCw, title: "Easy returns", text: "30-day free returns" },
  { icon: ShieldCheck, title: "Secure payment", text: "COD or demo card" },
  { icon: Headphones, title: "Expert support", text: "Mon–Sat, 9am–9pm" },
];



const stepTiles = [
  { label: "Men", href: "/men", image: "/images/categories/men.jpg" },
  { label: "Women", href: "/women", image: "/images/categories/women.jpg" },
  { label: "Kids", href: "/kids", image: "/images/categories/kids.jpg" },
  { label: "Running", href: "/collections/running", image: "/images/categories/running.jpg" },
  { label: "Basketball", href: "/collections/basketball", image: "/images/products/orbit-hoops.jpg" },
  { label: "Sneakers", href: "/collections/sneakers", image: "/images/categories/sneakers.jpg" },
  { label: "Training", href: "/collections/sports", image: "/images/categories/sports.jpg" },
  { label: "Formal", href: "/collections/formal", image: "/images/products/cognac-oxford.jpg" },
];

/** "Find the perfect pair for every step" – photo tiles with just a title, one per way into the catalogue. */
export function CategoryIconGrid() {
  return (
    <section className="container-x mt-16 lg:mt-20">
      <SectionHeading
        dot
        eyebrow="Shop by category"
        title={
          <>
            Find the perfect pair <span className="text-gradient">for every step</span>
          </>
        }
        action={
          <Link href="/shop" className="group flex items-center gap-2 text-sm font-semibold text-lime">
            Shop all <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        }
      />
      {/* Phones: one row that scrolls sideways. Tablet and up: 4-column grid. */}
      <Stagger className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-2 scrollbar-none sm:mx-0 sm:grid sm:grid-cols-4 sm:gap-5 sm:overflow-visible sm:px-0 sm:pb-0">
        {stepTiles.map(({ label, href, image }) => (
          <StaggerItem key={href} className="w-[38%] shrink-0 snap-start sm:w-auto">
            <Link href={href} className="group block">
              <span className="relative block aspect-square overflow-hidden rounded-2xl border border-line bg-card transition group-hover:border-lime/60 sm:aspect-[4/3]">
                <Image
                  src={image}
                  alt={`${label} shoes`}
                  fill
                  sizes="(min-width: 640px) 25vw, 40vw"
                  className="object-cover transition duration-700 group-hover:scale-105"
                />
              </span>
              <span className="mt-2.5 block text-center font-display text-sm font-semibold transition group-hover:text-lime sm:mt-3 sm:text-lg">{label}</span>
            </Link>
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  );
}

/** The interactive 3D showcase – every card spins a real GLB model on hover. */
export function ThreeDLab({ items }: { items: Product[] }) {
  return (
    <section className="container-x mt-16 lg:mt-20">
      <div className="relative overflow-hidden rounded-[2rem] border border-line bg-surface p-6 sm:p-10">
        <div className="grid-bg absolute inset-0 opacity-50" aria-hidden />
        <div className="absolute -left-20 top-1/2 h-80 w-80 -translate-y-1/2 rounded-full bg-lime/10 blur-3xl" aria-hidden />
        <div className="relative">
          <SectionHeading
        dot
            eyebrow=""
            title={
              <>
                Latest <span className="text-gradient">collection</span>
              </>
            }
            description=""
           
          />
        
          {/* Horizontal snap carousel on phones/tablets, 3-up grid on desktop. */}
          <div className="-mx-6 flex snap-x snap-mandatory scroll-px-6 gap-4 overflow-x-auto px-6 pb-2 scrollbar-none sm:-mx-10 sm:scroll-px-10 sm:gap-6 sm:px-10 lg:mx-0 lg:grid lg:grid-cols-3 lg:overflow-visible lg:px-0 lg:pb-0">
            {items.map((p, i) => (
              <Reveal key={p.id} delay={i * 0.08} className="w-[82%] shrink-0 snap-start sm:w-[46%] lg:w-auto">
                <Product3DCard product={p} />
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/** Split editorial block: copy on the left, two staggered images on the right. */
export function NewArrivalsSplit() {
  return (
    <section className="container-x mt-16 lg:mt-20">
      <div className="grid items-center gap-10 lg:grid-cols-[0.85fr_1.15fr]">
        <Reveal>
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-lime">New arrivals</p>
          <h2 className="mt-3 font-display text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl">
            New season. <br />
            <span className="text-gradient">New energy.</span>
          </h2>
          <p className="mt-5 max-w-md text-muted">
            Fresh colourways, lighter foams and knits that breathe. The latest drops are landing every week — be first in line before your size
            sells out.
          </p>
          <ul className="mt-6 space-y-2 text-sm">
            {["Weekly limited drops", "Free size exchange on every pair", "Early access for newsletter members"].map((t) => (
              <li key={t} className="flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-lime/15 text-lime">
                  <Check className="h-3 w-3" />
                </span>
                {t}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/collections/new-arrivals" size="lg">
              Shop new arrivals <ArrowRight className="h-4 w-4" />
            </ButtonLink>
            <ButtonLink href="/collections/trending" size="lg" variant="secondary">
              What&apos;s trending
            </ButtonLink>
          </div>
        </Reveal>
        <div className="grid grid-cols-2 gap-4">
          <Reveal className="relative aspect-[3/4] overflow-hidden rounded-[2rem] border border-line">
            <Link href="/collections/new-arrivals" aria-label="Shop new arrivals" className="group absolute inset-0">
              <Image src="/images/banners/neon-pedestal.jpg" alt="" fill sizes="(min-width: 1024px) 28vw, 50vw" className="object-cover transition duration-1000 group-hover:scale-105" />
            </Link>
          </Reveal>
          <Reveal delay={0.12} className="relative mt-16 aspect-[3/4] overflow-hidden rounded-[2rem] border border-line">
            <Link href="/collections/trending" aria-label="Shop trending" className="group absolute inset-0">
              <Image src="/images/banners/city-high.jpg" alt="" fill sizes="(min-width: 1024px) 28vw, 50vw" className="object-cover transition duration-1000 group-hover:scale-105" />
              <span className="absolute left-4 top-4 rounded-full bg-lime px-3 py-1 text-xs font-bold text-onlime">Just dropped</span>
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

const features = [
  { icon: Feather, title: "Lightweight", text: "Featherlight foams that never weigh you down." },
  { icon: Wind, title: "Breathable", text: "Engineered knits keep air moving all day." },
  { icon: Footprints, title: "All-day comfort", text: "Cushioning tuned from sunrise to late night." },
  { icon: RotateCcw, title: "Easy returns", text: "30-day returns and free size exchanges." },
];

export function FeatureStrip() {
  return (
    <section className="container-x mt-16 lg:mt-20">
      <Stagger className="grid grid-cols-2 overflow-hidden rounded-[2rem] border border-line bg-card lg:grid-cols-4">
        {features.map(({ icon: Icon, title, text }, i) => (
          <StaggerItem
            key={title}
            className={`flex flex-col items-center gap-3 border-line p-6 text-center sm:p-8 ${i % 2 === 0 ? "border-r" : ""} ${i < 2 ? "border-b lg:border-b-0" : ""} ${i === 1 ? "lg:border-r" : ""}`}
          >
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-lime/10 text-lime">
              <Icon className="h-6 w-6" strokeWidth={1.6} />
            </span>
            <h3 className="font-display text-lg font-semibold">{title}</h3>
            <p className="text-sm text-muted">{text}</p>
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  );
}

function InlinePic({ src }: { src: string }) {
  return (
    <span className="relative mx-[0.15em] inline-block h-[0.78em] w-[1.7em] overflow-hidden rounded-full border border-line align-[-0.06em]">
      <Image src={src} alt="" fill sizes="160px" className="object-cover" />
    </span>
  );
}

/** Big statement typography with small inline photos, as in a printed lookbook. */
export function StatementBand() {
  return (
    <section className="container-x mt-20 text-center lg:mt-24">
      <Reveal>
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-lime">The TIPTOE promise</p>
        <h2 className="mx-auto mt-5 max-w-5xl font-display text-[clamp(2.1rem,5.6vw,4.75rem)] font-semibold leading-[1.12] tracking-tight">
          Designed for <InlinePic src="/images/categories/running.jpg" /> movement, crafted for <span className="text-gradient">everyday</span>{" "}
          <InlinePic src="/images/categories/sneakers.jpg" /> wear.
        </h2>
        <ButtonLink href="/about" variant="outline" className="mt-9">
          Our story <ArrowUpRight className="h-4 w-4" />
        </ButtonLink>
      </Reveal>
    </section>
  );
}

// Order matters: on desktop the two tall looks frame the grid and the wide one fills the middle of row two.
const looks = [
  { src: "/images/banners/street-lifestyle.jpg", label: "Street ready", href: "/collections/sneakers", span: "lg:row-span-2" },
  { src: "/images/categories/women.jpg", label: "Weekend edit", href: "/women", span: "" },
  { src: "/images/banners/neon-court.jpg", label: "Neon nights", href: "/collections/trending", span: "" },
  { src: "/images/categories/sports.jpg", label: "Train hard", href: "/collections/sports", span: "lg:row-span-2" },
  { src: "/images/banners/sky-steps.jpg", label: "Little legends", href: "/kids", span: "col-span-2" },
]

/** Lookbook grid – each look is shoppable and links to the matching edit. */
export function Lookbook() {
  return (
    <section className="container-x mt-16 lg:mt-20">
      <SectionHeading
        dot
        eyebrow="#WalkTiptoe"
        title="Loved by creators worldwide"
        description=""
        action={
          <Link href="/shop" className="group flex items-center gap-2 text-sm font-semibold text-lime">
            Shop the looks <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        }
      />
      <div className="grid auto-rows-[180px] grid-cols-2 gap-4 sm:auto-rows-[220px] lg:grid-cols-4">
        {looks.map((l, i) => (
          <Reveal key={l.src} delay={(i % 4) * 0.06} className={l.span}>
            <Link href={l.href} className="group relative block h-full overflow-hidden rounded-3xl border border-line">
              <Image src={l.src} alt={l.label} fill sizes="(min-width: 1024px) 25vw, 50vw" className="object-cover transition duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-80 transition group-hover:opacity-100" />
              <span className="absolute inset-x-4 bottom-4 flex items-center justify-between text-sm font-semibold text-snow">
                {l.label}
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-snow/20 backdrop-blur transition group-hover:bg-lime group-hover:text-onlime">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </span>
            </Link>
          </Reveal>
        ))}
      </div>
      <div className="mt-10 flex flex-wrap items-center justify-center gap-x-10 gap-y-4 border-y border-line py-6">
        {brands.map((b) => (
          <Link key={b} href={`/shop?brand=${encodeURIComponent(b)}`} className="font-display text-lg font-semibold uppercase tracking-[0.18em] text-white/35 transition hover:text-white">
            {b}
          </Link>
        ))}
      </div>
    </section>
  );
}

export function Testimonials() {
  return (
    <section className="mt-16 lg:mt-20 overflow-hidden">
      <div className="container-x">
        <SectionHeading dot eyebrow="Customer reviews" title="Loved by 120,000+ feet" description="Real words from real customers across India." />
      </div>
      <div className="container-x">
        <div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 scrollbar-none sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-3">
          {testimonials.map((t, i) => (
            <Reveal key={t.id} delay={(i % 3) * 0.08} className="w-[85%] shrink-0 snap-start sm:w-auto">
              <figure className="flex h-full flex-col rounded-3xl border border-line bg-card p-7">
                <Rating value={t.rating} />
                <blockquote className="mt-4 flex-1">
                  <p className="font-display text-lg font-semibold">“{t.title}”</p>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{t.body}</p>
                </blockquote>
                <figcaption className="mt-6 flex items-center gap-3 border-t border-line pt-5">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-lime/15 text-sm font-bold text-lime">
                    {t.author
                      .split(" ")
                      .map((s) => s[0])
                      .join("")}
                  </span>
                  <div>
                    <p className="text-sm font-semibold">{t.author}</p>
                    <p className="text-xs text-subtle">
                      {t.city} · {formatDate(t.date)}
                    </p>
                  </div>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
