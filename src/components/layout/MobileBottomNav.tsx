"use client";

import Link from "next/link";
import { Suspense } from "react";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Heart, House, LayoutGrid, ShoppingBag, User } from "lucide-react";
import { cn, initials } from "@/lib/utils";
import { useCurrentUser } from "@/store/auth-store";
import { useCartCount } from "@/store/cart-store";
import { useHydrated } from "@/store/hydration-store";
import { useUIStore } from "@/store/ui-store";
import { useWishlistStore } from "@/store/wishlist-store";

function Badge({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <span className="absolute -right-2 -top-1.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-lime px-1 text-[10px] font-bold text-onlime ring-2 ring-surface">
      {count > 99 ? "99+" : count}
    </span>
  );
}

const isActive = (pathname: string | null, match: string[]) =>
  !!pathname && match.some((m) => (m === "/" ? pathname === "/" : pathname === m || pathname.startsWith(`${m}/`)));

function NavItem({
  href,
  label,
  icon,
  active,
}: {
  href: string;
  label: string;
  icon: React.ReactNode;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "relative flex flex-1 flex-col items-center justify-center gap-1 py-2 text-[11px] font-medium transition",
        active ? "text-lime" : "text-muted hover:text-white",
      )}
    >
      {active && (
        <motion.span
          layoutId="bottom-nav-active"
          className="absolute inset-x-3 -top-px h-0.5 rounded-full bg-lime"
          transition={{ type: "spring", stiffness: 500, damping: 40 }}
        />
      )}
      <span className="relative">{icon}</span>
      {label}
    </Link>
  );
}

function NavItems({ pathname }: { pathname: string | null }) {
  const hydrated = useHydrated();
  const user = useCurrentUser();
  const cartCount = useCartCount();
  const wishCount = useWishlistStore((s) => s.ids.length);
  const setCartOpen = useUIStore((s) => s.setCartOpen);
  const signedIn = hydrated && !!user;

  return (
    <div className="flex items-stretch">
      <NavItem href="/" label="Home" icon={<House className="h-5 w-5" />} active={isActive(pathname, ["/"])} />
      <NavItem
        href="/shop"
        label="Shop"
        icon={<LayoutGrid className="h-5 w-5" />}
        active={isActive(pathname, ["/shop", "/men", "/women", "/kids", "/collections", "/product"])}
      />

      {/* Raised centre action: opens the bag drawer */}
      <div className="flex flex-1 justify-center">
        <button
          type="button"
          onClick={() => setCartOpen(true)}
          aria-label={`Open bag, ${cartCount} items`}
          className="relative -mt-6 flex h-14 w-14 items-center justify-center rounded-full bg-lime text-onlime shadow-[0_10px_30px_-8px_color-mix(in_oklab,var(--color-lime)_70%,transparent)] ring-4 ring-ink transition active:scale-95"
        >
          <ShoppingBag className="h-6 w-6" />
          {hydrated && cartCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-flare px-1 text-[10px] font-bold text-snow ring-2 ring-ink">
              {cartCount > 99 ? "99+" : cartCount}
            </span>
          )}
        </button>
      </div>

      <NavItem
        href="/wishlist"
        label="Wishlist"
        icon={
          <>
            <Heart className="h-5 w-5" />
            {hydrated && <Badge count={wishCount} />}
          </>
        }
        active={isActive(pathname, ["/wishlist"])}
      />
      <NavItem
        href={signedIn ? "/account" : "/login"}
        label={signedIn ? "Account" : "Sign in"}
        icon={
          signedIn && user ? (
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-lime text-[9px] font-bold text-onlime">{initials(user.name)}</span>
          ) : (
            <User className="h-5 w-5" />
          )
        }
        active={isActive(pathname, ["/account", "/login", "/register"])}
      />
    </div>
  );
}

/** Reads the pathname in its own Suspense leaf (Cache Components); the fallback renders the bar without an active tab. */
function NavItemsWithPath() {
  const pathname = usePathname();
  return <NavItems pathname={pathname} />;
}

/** App-style bottom navigation for phones and tablets (hidden from the lg breakpoint up). */
export function MobileBottomNav() {
  return (
    <>
      {/* Spacer so the footer is never hidden behind the bar */}
      <div aria-hidden className="h-24 lg:hidden" />
      <nav
        aria-label="Quick navigation"
        className="fixed inset-x-0 bottom-0 z-40 px-3 lg:hidden"
        style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
      >
        <div className="mx-auto max-w-md rounded-[1.75rem] border border-line bg-surface/90 px-2 shadow-[0_-8px_40px_-12px_rgb(0_0_0/0.45)] backdrop-blur-xl">
          <Suspense fallback={<NavItems pathname={null} />}>
            <NavItemsWithPath />
          </Suspense>
        </div>
      </nav>
    </>
  );
}
