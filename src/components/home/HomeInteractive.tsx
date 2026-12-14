"use client";

import { useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Clock, MoveHorizontal, Plus } from "lucide-react";
import { Reveal } from "@/components/animations/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/misc";
import { formatINR } from "@/lib/utils";
import { cn } from "@/lib/utils";

/* -------------------------------------------------------------------------- */
/* Shop by sport – hover (or focus / tap) a row to swap the imagery on the right */
/* -------------------------------------------------------------------------- */

export interface SportRow {
  label: string;
  href: string;
  count: number;
  blurb: string;
  images: { src: string; name: string; slug: string }[];
}

export function ShopBySport({ rows }: { rows: SportRow[] }) {
  const [active, setActive] = useState(0);
  const row = rows[active];

  return (
    <section className="container-x mt-16 lg:mt-20">
      <div className="grid items-stretch gap-10 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <SectionHeading dot eyebrow="Shop by sport" title="Gear up for your game" description="" className="mb-6 sm:mb-8" />
          <ul className="border-t border-line">
            {rows.map((r, i) => (
              <li key={r.href} className="border-b border-line">
                <Link
                  href={r.href}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  data-active={i === active || undefined}
                  className="group flex items-center gap-4 py-5 transition"
                >
                  <span className="w-8 font-display text-sm tabular-nums text-subtle">{String(i + 1).padStart(2, "0")}</span>
                  <span className="flex-1">
                    <span
                      className={cn(
                        "font-display text-2xl font-semibold tracking-tight transition sm:text-3xl",
                        i === active ? "text-white" : "text-white/45 group-hover:text-white",
                      )}
                    >
                      {r.label}
                    </span>
                    <sup className="ml-1.5 text-xs font-semibold text-lime">({r.count})</sup>
                    <span className={cn("mt-1 block text-sm text-muted transition-all", i === active ? "max-h-10 opacity-100" : "max-h-0 opacity-0 sm:max-h-0")}>
                      {r.blurb}
                    </span>
                  </span>
                  <span
                    className={cn(
                      "flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition",
                      i === active ? "border-lime bg-lime text-onlime" : "border-line group-hover:border-lime",
                    )}
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative grid min-h-[420px] grid-cols-5 gap-4">
          <AnimatePresence mode="popLayout" initial={false}>
            {row.images.slice(0, 2).map((img, i) => (
              <motion.div
                key={`${row.href}-${img.slug}`}
                initial={{ opacity: 0, y: 30, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.55, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
                className={cn("relative overflow-hidden rounded-[2rem] border border-line bg-card", i === 0 ? "col-span-3" : "col-span-2 mt-16")}
              >
                <Image src={img.src} alt={img.name} fill sizes="(min-width: 1024px) 30vw, 60vw" className="object-cover" />
                <Link
                  href={`/product/${img.slug}`}
                  className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 rounded-2xl bg-surface/85 px-4 py-3 text-sm font-semibold backdrop-blur-md transition hover:text-lime"
                >
                  <span className="truncate">{img.name}</span>
                  <ArrowRight className="h-4 w-4 shrink-0" />
                </Link>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Before / after comparison – the same GLB model rendered in two colourways */
/* -------------------------------------------------------------------------- */

export function CompareSlider() {
  const [pos, setPos] = useState(50);

  return (
    <section className="container-x mt-16 lg:mt-20">
      <SectionHeading
        dot
        eyebrow="One silhouette, two moods"
        title={
          <>
            The difference <span className="text-gradient">you can feel</span>
          </>
        }
        description=""
        action={
          <Link href="/collections/vertex-3d" className="group flex items-center gap-2 text-sm font-semibold text-lime">
            Explore in 3D <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        }
      />
      <Reveal>
        <div className="relative aspect-[4/3] select-none overflow-hidden rounded-[2rem] border border-line bg-[#0d1017] sm:aspect-[16/9]">
          <Image src="/images/products/vertex-street-1.png" alt="Vertex One in Street colourway" fill sizes="(min-width: 1280px) 1200px, 100vw" className="object-cover" />
          <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
            <Image src="/images/products/vertex-midnight-1.png" alt="Vertex One in Midnight colourway" fill sizes="(min-width: 1280px) 1200px, 100vw" className="object-cover" />
          </div>

          <span className="pointer-events-none absolute left-4 top-4 rounded-full bg-black/55 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-snow backdrop-blur">
            Midnight
          </span>
          <span className="pointer-events-none absolute right-4 top-4 rounded-full bg-black/55 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-snow backdrop-blur">
            Street
          </span>

          {/* Divider + handle */}
          <div className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-snow/90" style={{ left: `${pos}%` }}>
            <span className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-lime text-onlime shadow-lg">
              <MoveHorizontal className="h-5 w-5" />
            </span>
          </div>

          {/* The native range input gives drag, touch and keyboard support for free */}
          <input
            type="range"
            min={0}
            max={100}
            value={pos}
            onChange={(e) => setPos(Number(e.target.value))}
            aria-label="Compare Midnight and Street colourways"
            className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
          />

          {/* Shoppable tags sit above the range input so they stay clickable */}
          <CompareTag href="/product/vertex-one-midnight" label="Vertex One — Midnight" price={12999} className="bottom-5 left-5" visible={pos > 18} />
          <CompareTag href="/product/vertex-one-street" label="Vertex One — Street" price={12999} className="bottom-5 right-5" visible={pos < 82} />
        </div>
      </Reveal>
    </section>
  );
}

function CompareTag({ href, label, price, className, visible }: { href: string; label: string; price: number; className: string; visible: boolean }) {
  return (
    <Link
      href={href}
      tabIndex={visible ? 0 : -1}
      className={cn(
        "absolute z-10 flex items-center gap-3 rounded-2xl bg-black/60 py-2 pl-2 pr-4 text-snow backdrop-blur-md transition hover:bg-black/75",
        visible ? "opacity-100" : "pointer-events-none opacity-0",
        className,
      )}
    >
      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-lime text-onlime">
        <Plus className="h-4 w-4" />
      </span>
      <span className="text-left">
        <span className="block text-xs font-semibold sm:text-sm">{label}</span>
        <span className="block text-xs text-snow/70">{formatINR(price)}</span>
      </span>
    </Link>
  );
}

/* -------------------------------------------------------------------------- */
/* Countdown offer – the clock only runs in the browser, after hydration       */
/* -------------------------------------------------------------------------- */

const subscribeClock = (cb: () => void) => {
  const id = window.setInterval(cb, 1000);
  return () => window.clearInterval(id);
};
const getSecond = () => Math.floor(Date.now() / 1000);
const getServerSecond = () => null;

/** The offer resets every Sunday at midnight, so the countdown is always live. */
function endOfWeek(nowSec: number) {
  const d = new Date(nowSec * 1000);
  const end = new Date(d);
  end.setHours(23, 59, 59, 0);
  end.setDate(d.getDate() + ((7 - d.getDay()) % 7));
  return Math.floor(end.getTime() / 1000);
}

export function CountdownOffer() {
  const now = useSyncExternalStore(subscribeClock, getSecond, getServerSecond);
  const left = now === null ? null : Math.max(0, endOfWeek(now) - now);
  const parts =
    left === null
      ? null
      : [
          { label: "Days", value: Math.floor(left / 86400) },
          { label: "Hours", value: Math.floor((left % 86400) / 3600) },
          { label: "Mins", value: Math.floor((left % 3600) / 60) },
          { label: "Secs", value: left % 60 },
        ];

  return (
    <section className="container-x mt-16 lg:mt-20">
      <Reveal>
        <div className="relative overflow-hidden rounded-[2rem] bg-lime text-onlime">
          {/* Purple panel slicing in from the right */}
          <div aria-hidden className="absolute inset-y-0 right-0 hidden w-[46%] bg-flare [clip-path:polygon(16%_0,100%_0,100%_100%,0_100%)] lg:block" />
          <div aria-hidden className="absolute inset-y-0 right-[41%] hidden w-6 -skew-x-[16deg] bg-onlime/15 lg:block" />
          <p
            aria-hidden
            className="pointer-events-none absolute -bottom-6 right-0 select-none font-display text-[16vw] font-bold leading-none tracking-tighter text-onlime/[0.07] lg:text-[11rem]"
          >
            SALE
          </p>
          <div className="relative grid items-center gap-8 p-8 sm:p-12 lg:grid-cols-[1.1fr_1fr_auto]">
            <div>
              <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.25em]">
                <Clock className="h-4 w-4" /> Hurry! Limited-time offer
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold leading-tight sm:text-5xl">20% off orders above ₹9,999</h2>
              <p className="mt-3 max-w-md text-sm font-medium text-onlime/75">
                Use code <span className="rounded-md bg-onlime px-2 py-0.5 font-mono font-bold text-volt">LIME20</span> at checkout. Up to ₹3,000 off — ends Sunday midnight.
              </p>
            </div>
            <dl className="grid grid-cols-4 gap-2 sm:gap-3" aria-live="off">
              {(parts ?? ["Days", "Hours", "Mins", "Secs"].map((label) => ({ label, value: null }))).map((p) => (
                <div key={p.label} className="flex flex-col-reverse rounded-2xl bg-onlime px-2 py-4 text-center text-volt">
                  <dt className="mt-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-volt/70">{p.label}</dt>
                  <dd className="font-display text-3xl font-bold tabular-nums sm:text-4xl">{p.value === null ? "--" : String(p.value).padStart(2, "0")}</dd>
                </div>
              ))}
            </dl>
            <ButtonLink href="/collections/best-sellers" size="lg" className="bg-onlime text-volt shadow-none hover:bg-onlime/85">
              Shop the sale <ArrowRight className="h-4 w-4" />
            </ButtonLink>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
