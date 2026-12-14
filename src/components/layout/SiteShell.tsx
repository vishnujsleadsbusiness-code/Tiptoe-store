import type { ReactNode } from "react";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { QuickView } from "@/components/products/QuickView";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { MobileBottomNav } from "./MobileBottomNav";
import { MobileNav } from "./MobileNav";
import { SearchOverlay } from "./SearchOverlay";

/** Storefront chrome shared by the (store), account and policies route trees. */
export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-lime focus:px-4 focus:py-2 focus:text-onlime"
      >
        Skip to content
      </a>
      <Header />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer />
      <MobileBottomNav />
      <MobileNav />
      <SearchOverlay />
      <CartDrawer />
      <QuickView />
    </>
  );
}
