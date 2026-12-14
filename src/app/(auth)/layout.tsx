import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Box, RotateCcw, Truck } from "lucide-react";
import { Logo } from "@/components/layout/Logo";
import { siteConfig } from "@/data/site";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const words = siteConfig.tagline.split(" ");
  return (
    <div className="grid min-h-screen flex-1 lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden overflow-hidden border-r border-line lg:block">
        <Image
          src="/images/banners/neon-pedestal.jpg"
          alt=""
          fill
          priority
          sizes="50vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-ink/20" />
        <div className="grid-bg absolute inset-0 opacity-40" aria-hidden />
        <div className="relative flex h-full flex-col justify-between p-12">
          <Logo />
          <div className="max-w-md">
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.3em] text-lime">Members get more</p>
            <h2 className="font-display text-5xl font-semibold leading-[1.05] tracking-tight">
              {words.slice(0, -1).join(" ")} <span className="text-gradient">{words.slice(-1)}</span>
            </h2>
            <ul className="mt-8 space-y-4 text-sm text-white/80">
              <li className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-lime/15 text-lime">
                  <Box className="h-4 w-4" />
                </span>
                Save your bag and wishlist
              </li>
              <li className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-lime/15 text-lime">
                  <Truck className="h-4 w-4" />
                </span>
                Faster checkout and live order tracking
              </li>
              <li className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-lime/15 text-lime">
                  <RotateCcw className="h-4 w-4" />
                </span>
                Easy 30-day returns from your account
              </li>
            </ul>
          </div>
          <p className="text-xs text-subtle">© 2026 {siteConfig.name} · Demo authentication stored in your browser only.</p>
        </div>
      </aside>

      <section className="relative flex flex-col">
        <div className="absolute -right-32 -top-32 h-80 w-80 rounded-full bg-lime/10 blur-3xl" aria-hidden />
        <div className="relative flex items-center justify-between px-6 py-6 sm:px-10">
          <div className="lg:hidden">
            <Logo />
          </div>
          <Link
            href="/"
            className="ml-auto inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm text-muted transition hover:bg-white/5 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" /> Back to store
          </Link>
        </div>
        <div className="relative flex flex-1 items-center justify-center px-6 pb-16 sm:px-10">
          <div className="w-full max-w-md">{children}</div>
        </div>
      </section>
    </div>
  );
}
