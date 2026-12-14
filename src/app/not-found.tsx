import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Search } from "lucide-react";
import { Logo } from "@/components/layout/Logo";
import { ButtonLink } from "@/components/ui/Button";
import { categoryTiles } from "@/data/site";

export const metadata: Metadata = {
  title: "Page not found",
  description: "The page you're looking for has stepped out.",
};

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden">
      <div className="grid-bg absolute inset-0 opacity-70" aria-hidden />
      <div className="absolute left-1/2 top-1/2 h-[32rem] w-[32rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-lime/10 blur-[120px]" aria-hidden />

      <header className="container-x relative flex h-18 items-center justify-between py-5">
        <Logo />
        <nav className="flex items-center gap-1 text-sm">
          <Link href="/" className="rounded-full px-4 py-2 text-muted transition hover:text-white">
            Home
          </Link>
          <Link href="/shop" className="rounded-full px-4 py-2 text-muted transition hover:text-white">
            Shop
          </Link>
        </nav>
      </header>

      <main className="container-x relative flex flex-1 flex-col items-center justify-center py-16 text-center">
        <p className="mb-4 text-xs font-bold uppercase tracking-[0.3em] text-lime">Error 404</p>
        <h1
          className="select-none font-display text-[9rem] font-bold leading-none tracking-tighter text-transparent sm:text-[14rem]"
          style={{ WebkitTextStroke: "2px var(--color-lime)", textShadow: "0 0 60px color-mix(in oklab, var(--color-lime) 35%, transparent)" }}
        >
          404
        </h1>
        <h2 className="mt-4 font-display text-3xl font-semibold sm:text-4xl">This pair walked off.</h2>
        <p className="mt-3 max-w-md text-muted">
          The page you&apos;re looking for doesn&apos;t exist or has moved. Let&apos;s get you back on track.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/" variant="secondary" icon={<ArrowLeft className="h-4 w-4" />}>
            Back home
          </ButtonLink>
          <ButtonLink href="/shop" icon={<Search className="h-4 w-4" />}>
            Search the shop
          </ButtonLink>
        </div>

        <div className="mt-14">
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-subtle">Popular categories</p>
          <div className="flex flex-wrap justify-center gap-2">
            {categoryTiles.map((c) => (
              <Link
                key={c.href}
                href={c.href}
                className="rounded-full border border-line bg-surface/80 px-4 py-2 text-sm text-muted backdrop-blur transition hover:border-lime hover:text-lime"
              >
                {c.label}
              </Link>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
