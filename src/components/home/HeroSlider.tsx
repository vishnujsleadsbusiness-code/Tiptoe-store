"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, MousePointer2, Rotate3d } from "lucide-react";
import { LazyHeroShoe } from "@/components/three/LazyThree";
import { ButtonLink } from "@/components/ui/Button";
import { Price } from "@/components/ui/misc";
import { getProductBySlug } from "@/data/products";
import { cn } from "@/lib/utils";

const ease = [0.22, 1, 0.36, 1] as const;
const AUTOPLAY_MS = 8000;

interface Slide {
  id: string;
  title: [string, string];
  word: string;
  cta: { label: string; href: string };
  /** Product shown inside the circle; omitted for the live 3D slide. */
  productSlug?: string;
}

const slides: Slide[] = [
  {
    id: "vertex",
    title: ["Step into", "the future."],
    word: "LIGHTWEIGHT",
    cta: { label: "Shop now", href: "/shop" },
  },
  {
    id: "run",
    title: ["Run lighter,", "go further."],
    word: "BREATHABLE",
    cta: { label: "Shop running", href: "/collections/running" },
    productSlug: "crimson-flyknit",
  },
  {
    id: "court",
    title: ["Own every", "possession."],
    word: "SPORTY",
    cta: { label: "Shop basketball", href: "/collections/basketball" },
    productSlug: "court-legacy-high",
  },
];

export function HeroSlider() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduceMotion = useReducedMotion();
  const slide = slides[index];
  const product = slide.productSlug ? getProductBySlug(slide.productSlug) : undefined;

  const go = useCallback((dir: 1 | -1) => setIndex((i) => (i + dir + slides.length) % slides.length), []);

  useEffect(() => {
    if (paused || reduceMotion) return;
    const t = window.setTimeout(() => go(1), AUTOPLAY_MS);
    return () => window.clearTimeout(t);
  }, [index, paused, reduceMotion, go]);

  return (
    <section
      className="relative isolate overflow-hidden"
      aria-roledescription="carousel"
      aria-label="Featured drops"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className="grid-bg absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" aria-hidden />
      {/* Diagonal light streaks (lime + purple at night, orange by day) */}
      <div aria-hidden className="pointer-events-none absolute -right-24 top-[8%] -z-10 hidden h-[60%] w-[45%] lg:block">
        <span className="absolute right-0 top-[10%] h-3 w-full origin-right -rotate-[38deg] rounded-full bg-gradient-to-l from-lime via-lime/40 to-transparent opacity-80 blur-[1px]" />
        <span className="absolute right-0 top-[26%] h-1.5 w-[85%] origin-right -rotate-[38deg] rounded-full bg-gradient-to-l from-flare via-flare/40 to-transparent blur-[1px]" />
        <span className="absolute right-0 top-[44%] h-5 w-[70%] origin-right -rotate-[38deg] rounded-full bg-gradient-to-l from-lime/80 via-lime/20 to-transparent blur-[2px]" />
      </div>

      {/* Giant outlined word behind the product, like a printed campaign poster */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-1/2 -z-10 -translate-y-1/2 select-none overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={slide.word}
            initial={{ opacity: 0, x: 80 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -80 }}
            transition={{ duration: 0.8, ease }}
            className="text-outline whitespace-nowrap text-center font-display text-[18vw] font-bold leading-none tracking-tighter"
          >
            {slide.word}
          </motion.p>
        </AnimatePresence>
      </div>

      <div className="container-x grid min-h-[calc(100svh-11rem)] items-center gap-6 pt-10 lg:grid-cols-[1fr_1.1fr] lg:pt-0">
        {/* Copy */}
        <div className="relative z-10 order-2 lg:order-1" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={slide.id} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.3 }}>
              <h1 className="font-display text-[clamp(2.75rem,7vw,6rem)] font-bold leading-[0.95] tracking-tighter">
                {slide.title.map((line, i) => (
                  <motion.span
                    key={line}
                    className="block"
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.1 + i * 0.1, ease }}
                  >
                    {i === 1 ? (
                      <>
                        <span className="text-gradient">{line.replace(/\.$/, "")}</span>
                        <span className="text-flare">.</span>
                      </>
                    ) : (
                      line
                    )}
                  </motion.span>
                ))}
              </h1>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.3, ease }}
                className="mt-9 flex flex-wrap gap-3"
              >
                <ButtonLink href={slide.cta.href} size="lg" className="group">
                  {slide.cta.label} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </ButtonLink>
              </motion.div>
            </motion.div>
          </AnimatePresence>

        </div>

        {/* Visual: live 3D on slide one, product photo in a circle on the others */}
        <div className="relative order-1 h-[46svh] min-h-[320px] lg:order-2 lg:h-[78svh]">
          {/* Keep the 3D canvas mounted so the WebGL context is not rebuilt on every loop. */}
          <div className={cn("absolute inset-0 transition-opacity duration-500", index === 0 ? "opacity-100" : "pointer-events-none opacity-0")} aria-hidden={index !== 0}>
            <div className="absolute left-1/2 top-1/2 -z-10 h-[70%] w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-flare/20 blur-[110px]" aria-hidden />
            {/* Glowing podium under the floating shoe */}
            <div aria-hidden className="absolute bottom-[4%] left-1/2 -z-10 h-[15%] w-[74%] -translate-x-1/2">
              <div className="absolute inset-0 rounded-[50%] bg-flare/25 blur-2xl" />
              <div className="absolute inset-[8%_4%] rounded-[50%] border-2 border-flare shadow-[0_0_40px_var(--color-flare),inset_0_0_28px_var(--color-flare)]" />
              <div className="absolute inset-[24%_16%] rounded-[50%] bg-ink/90" />
            </div>
            <LazyHeroShoe />
          </div>

          <AnimatePresence initial={false}>
            {product && (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, scale: 0.9, rotate: -8 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                exit={{ opacity: 0, scale: 0.9, rotate: 8 }}
                transition={{ duration: 0.7, ease }}
                className="absolute inset-0 flex items-center justify-center [container-type:size]"
              >
                <div className="relative aspect-square w-[min(88cqw,88cqh)] overflow-hidden rounded-full border-[10px] border-surface bg-card shadow-card ring-1 ring-line">
                  <Image
                    src={product.images[0]}
                    alt={product.name}
                    fill
                    sizes="(min-width: 1024px) 45vw, 80vw"
                    className="object-cover"
                    priority={false}
                  />
                </div>
                <Link
                  href={`/product/${product.slug}`}
                  className="absolute bottom-[8%] right-0 flex items-center gap-3 rounded-2xl border border-line bg-surface/90 py-3 pl-3 pr-5 text-left shadow-card backdrop-blur-md transition hover:border-lime sm:right-[4%]"
                >
                  <span className="relative h-12 w-12 overflow-hidden rounded-xl bg-card">
                    <Image src={product.images[0]} alt="" fill sizes="48px" className="object-cover" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold">{product.name}</p>
                    <Price price={product.price} originalPrice={product.originalPrice} size="sm" />
                  </div>
                </Link>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      {/* Arrows: vertically centred on the banner, pinned to its left and right edges */}
      <button
        type="button"
        onClick={() => go(-1)}
        aria-label="Previous slide"
        className="absolute left-2 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-line-strong bg-surface/60 backdrop-blur transition hover:border-lime hover:text-lime sm:left-4 sm:h-11 sm:w-11 lg:left-3"
      >
        <ArrowLeft className="h-5 w-5" />
      </button>
      <button
        type="button"
        onClick={() => go(1)}
        aria-label="Next slide"
        className="absolute right-2 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-line-strong bg-surface/60 backdrop-blur transition hover:border-lime hover:text-lime sm:right-4 sm:h-11 sm:w-11 lg:right-3"
      >
        <ArrowRight className="h-5 w-5" />
      </button>

      {/* Slide indicators, centred under the banner */}
      <div className="container-x relative z-10 flex justify-center pb-8 pt-4">
        <div className="flex items-center gap-2.5">
          {slides.map((s, i) =>
            i === index ? (
              <span
                key={s.id}
                aria-current="true"
                aria-label={`Slide ${i + 1} of ${slides.length}`}
                className="relative h-2.5 w-10 overflow-hidden rounded-full bg-lime/30"
              >
                <motion.span
                  key={`${s.id}-${paused}`}
                  className="absolute inset-y-0 left-0 rounded-full bg-lime"
                  initial={{ width: paused || reduceMotion ? "100%" : "0%" }}
                  animate={{ width: "100%" }}
                  transition={{ duration: paused || reduceMotion ? 0 : AUTOPLAY_MS / 1000, ease: "linear" }}
                />
              </span>
            ) : (
              <button
                key={s.id}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Go to slide ${i + 1}`}
                className="h-2.5 w-2.5 rounded-full bg-white/25 transition hover:bg-white/60"
              />
            ),
          )}
        </div>
      </div>
    </section>
  );
}
