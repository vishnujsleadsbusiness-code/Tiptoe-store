"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, Menu, Search, ShoppingBag, User } from "lucide-react";
import { announcements, mainNav } from "@/data/site";
import { cn, initials } from "@/lib/utils";
import { useCurrentUser } from "@/store/auth-store";
import { useCartCount } from "@/store/cart-store";
import { useHydrated } from "@/store/hydration-store";
import { useUIStore } from "@/store/ui-store";
import { useWishlistStore } from "@/store/wishlist-store";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

function AnnouncementBar() {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setIndex((i) => (i + 1) % announcements.length), 4000);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="relative h-9 overflow-hidden bg-lime text-onlime">
      <AnimatePresence mode="wait" initial={false}>
        <motion.p
          key={index}
          initial={{ y: 14, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -14, opacity: 0 }}
          transition={{ duration: 0.35 }}
          className="absolute inset-0 flex items-center justify-center px-4 text-center text-xs font-bold uppercase tracking-[0.14em]"
        >
          {announcements[index]}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}

/** Reads the pathname inside its own Suspense leaf so the nav stays in the static shell. */
function ActiveDot({ href }: { href: string }) {
  const pathname = usePathname();
  const active = href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
  return (
    <span
      aria-hidden
      className={cn(
        "absolute -bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-lime transition-opacity",
        active ? "opacity-100" : "opacity-0",
      )}
    />
  );
}

function CountBadge({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <span className="absolute -right-0.5 -top-0.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-lime px-1 text-[10px] font-bold text-onlime">
      {count > 99 ? "99+" : count}
    </span>
  );
}

const iconBtn =
  "relative flex h-10 w-10 items-center justify-center rounded-full text-white/80 transition hover:bg-white/8 hover:text-white";

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const hydrated = useHydrated();
  const user = useCurrentUser();
  const cartCount = useCartCount();
  const wishCount = useWishlistStore((s) => s.ids.length);
  const setCartOpen = useUIStore((s) => s.setCartOpen);
  const setSearchOpen = useUIStore((s) => s.setSearchOpen);
  const setMobileNavOpen = useUIStore((s) => s.setMobileNavOpen);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setSearchOpen]);

  return (
    <>
      <AnnouncementBar />
      <header
        className={cn(
          "sticky top-0 z-50 border-b transition-all duration-300",
          scrolled ? "border-line bg-ink/80 backdrop-blur-xl" : "border-transparent bg-ink",
        )}
      >
        <div className="container-x flex h-16 items-center gap-4 lg:h-18">
          <button className={cn(iconBtn, "-ml-2 lg:hidden")} onClick={() => setMobileNavOpen(true)} aria-label="Open menu">
            <Menu className="h-5 w-5" />
          </button>

          <Logo />

          <nav className="ml-8 hidden items-center gap-1 lg:flex" aria-label="Main">
            {mainNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="relative rounded-full px-4 py-2 text-sm font-medium text-white/75 transition hover:text-white"
              >
                {item.label}
                <Suspense fallback={null}>
                  <ActiveDot href={item.href} />
                </Suspense>
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-1">
            <button
              onClick={() => setSearchOpen(true)}
              className="hidden h-10 items-center gap-3 rounded-full border border-line bg-surface pl-4 pr-2 text-sm text-subtle transition hover:border-line-strong hover:text-white md:flex"
              aria-label="Search products"
            >
              <Search className="h-4 w-4" />
              <span className="pr-6">Search shoes…</span>
              <kbd className="rounded-md bg-white/5 px-1.5 py-0.5 text-[10px] font-semibold text-muted">Ctrl K</kbd>
            </button>
            <button className={cn(iconBtn, "md:hidden")} onClick={() => setSearchOpen(true)} aria-label="Search products">
              <Search className="h-5 w-5" />
            </button>

            <Link href={hydrated && user ? "/account" : "/login"} className={cn(iconBtn, "hidden lg:flex")} aria-label={user ? "My account" : "Sign in"}>
              {hydrated && user ? (
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-lime text-[11px] font-bold text-onlime">
                  {initials(user.name)}
                </span>
              ) : (
                <User className="h-5 w-5" />
              )}
            </Link>

            <Link href="/wishlist" className={cn(iconBtn, "hidden lg:flex")} aria-label={`Wishlist, ${wishCount} items`}>
              <Heart className="h-5 w-5" />
              {hydrated && <CountBadge count={wishCount} />}
            </Link>

            <button className={cn(iconBtn, "hidden lg:flex")} onClick={() => setCartOpen(true)} aria-label={`Open bag, ${cartCount} items`}>
              <ShoppingBag className="h-5 w-5" />
              {hydrated && <CountBadge count={cartCount} />}
            </button>

            <span className="mx-1 hidden h-6 w-px bg-line lg:block" aria-hidden />
            <ThemeToggle className="-mr-2 sm:mr-0" />
          </div>
        </div>
      </header>
    </>
  );
}
