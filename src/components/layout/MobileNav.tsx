"use client";

import Link from "next/link";
import { ChevronRight, Heart, LogIn, LogOut, Package, ShoppingBag, User } from "lucide-react";
import { Drawer } from "@/components/ui/Modal";
import { categoryTiles, mainNav } from "@/data/site";
import { useAuthStore, useCurrentUser } from "@/store/auth-store";
import { toast } from "@/store/toast-store";
import { useUIStore } from "@/store/ui-store";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

export function MobileNav() {
  const open = useUIStore((s) => s.mobileNavOpen);
  const setOpen = useUIStore((s) => s.setMobileNavOpen);
  const setCartOpen = useUIStore((s) => s.setCartOpen);
  const user = useCurrentUser();
  const logout = useAuthStore((s) => s.logout);
  const close = () => setOpen(false);

  return (
    <Drawer open={open} onClose={close} side="left" title={<Logo />}>
      <nav className="p-3" aria-label="Mobile">
        {mainNav.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            onClick={close}
            className="flex items-center justify-between rounded-2xl px-4 py-3.5 font-display text-lg font-medium transition hover:bg-white/5"
          >
            {item.label}
            <ChevronRight className="h-4 w-4 text-subtle" />
          </Link>
        ))}
      </nav>

      <div className="px-6 pb-2 pt-4 text-xs font-bold uppercase tracking-[0.2em] text-subtle">Shop by category</div>
      <div className="grid grid-cols-3 gap-2 px-5">
        {categoryTiles.map((c) => (
          <Link
            key={c.href}
            href={c.href}
            onClick={close}
            className="rounded-xl border border-line bg-card px-2 py-3 text-center text-xs font-semibold transition hover:border-lime/50"
          >
            {c.label}
          </Link>
        ))}
      </div>

      <div className="mt-6 space-y-1 border-t border-line p-3">
        {user ? (
          <>
            <Link href="/account" onClick={close} className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm hover:bg-white/5">
              <User className="h-4 w-4 text-lime" /> {user.name}
            </Link>
            <Link href="/account/orders" onClick={close} className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm hover:bg-white/5">
              <Package className="h-4 w-4 text-lime" /> My orders
            </Link>
          </>
        ) : (
          <Link href="/login" onClick={close} className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm hover:bg-white/5">
            <LogIn className="h-4 w-4 text-lime" /> Sign in / Register
          </Link>
        )}
        <Link href="/wishlist" onClick={close} className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm hover:bg-white/5">
          <Heart className="h-4 w-4 text-lime" /> Wishlist
        </Link>
        <button
          onClick={() => setCartOpen(true)}
          className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm hover:bg-white/5"
        >
          <ShoppingBag className="h-4 w-4 text-lime" /> Shopping bag
        </button>
        <ThemeToggle withLabel className="h-auto rounded-2xl py-3 text-white" />
        {user && (
          <button
            onClick={() => {
              logout();
              close();
              toast.info("You've been signed out.");
            }}
            className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm text-danger hover:bg-danger/10"
          >
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        )}
      </div>
    </Drawer>
  );
}
