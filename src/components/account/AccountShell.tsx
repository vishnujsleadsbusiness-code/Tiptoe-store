"use client";

import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Heart, LayoutGrid, LogOut, MapPin, Package, ShieldCheck, User } from "lucide-react";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { useHydrated } from "@/store/hydration-store";
import { cn, formatDate, initials } from "@/lib/utils";
import { useAuthStore, useCurrentUser } from "@/store/auth-store";
import { toast } from "@/store/toast-store";

export const accountNav = [
  { label: "Overview", href: "/account", icon: LayoutGrid },
  { label: "Profile", href: "/account/profile", icon: User },
  { label: "Addresses", href: "/account/addresses", icon: MapPin },
  { label: "Orders", href: "/account/orders", icon: Package },
  { label: "Wishlist", href: "/account/wishlist", icon: Heart },
  { label: "Security", href: "/account/security", icon: ShieldCheck },
];

export function useLogout() {
  const logout = useAuthStore((s) => s.logout);
  const router = useRouter();
  return () => {
    logout();
    toast.info("You've been signed out.", { description: "See you again soon." });
    router.push("/");
  };
}

/** Active highlight lives in its own Suspense leaf (usePathname is URL data). */
function ActiveMarker({ href, variant }: { href: string; variant: "side" | "tab" }) {
  const pathname = usePathname();
  const active = href === "/account" ? pathname === "/account" : pathname === href || pathname.startsWith(`${href}/`);
  if (!active) return null;
  return variant === "side" ? (
    <span aria-hidden data-active="" className="absolute inset-0 -z-10 rounded-2xl border border-lime/30 bg-lime/10" />
  ) : (
    <span aria-hidden data-active="" className="absolute inset-0 -z-10 rounded-full bg-lime" />
  );
}

function NavItem({ href, label, icon: Icon, variant }: { href: string; label: string; icon: typeof User; variant: "side" | "tab" }) {
  if (variant === "tab") {
    return (
      <Link
        href={href}
        className="relative isolate flex shrink-0 items-center gap-2 rounded-full border border-line px-4 py-2 text-sm font-medium text-muted transition hover:text-white has-[[data-active]]:border-lime has-[[data-active]]:text-onlime"
      >
        <Icon className="h-4 w-4" />
        {label}
        <Suspense fallback={null}>
          <ActiveMarker href={href} variant="tab" />
        </Suspense>
      </Link>
    );
  }
  return (
    <Link
      href={href}
      className="relative isolate flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-muted transition hover:bg-white/5 hover:text-white has-[[data-active]]:text-lime"
    >
      <Icon className="h-4.5 w-4.5" />
      {label}
      <Suspense fallback={null}>
        <ActiveMarker href={href} variant="side" />
      </Suspense>
    </Link>
  );
}

export function AccountShell({ children }: { children: ReactNode }) {
  const onLogout = useLogout();
  const hydrated = useHydrated();
  const user = useCurrentUser();
  const ready = hydrated && !!user;

  // {children} is always rendered (hidden until auth resolves) so Next.js can
  // validate every account segment for instant navigation.
  return (
    <>
      <RequireAuth>{() => null}</RequireAuth>
      <div hidden={!ready}>
        <div className="container-x py-10 sm:py-14">
          <div className="grid gap-8 lg:grid-cols-[280px_1fr] lg:gap-10">
            {user && (
            <aside className="lg:sticky lg:top-28 lg:self-start">
              <div className="relative overflow-hidden rounded-3xl border border-line bg-card p-5">
                <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-lime/15 blur-2xl" aria-hidden />
                <div className="relative flex items-center gap-4">
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-lime font-display text-lg font-bold text-onlime">
                    {initials(user.name)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-display text-lg font-semibold">{user.name}</p>
                    <p className="truncate text-xs text-muted">{user.email}</p>
                    <p className="mt-0.5 text-[11px] text-subtle">Member since {formatDate(user.createdAt, { month: "short", year: "numeric" })}</p>
                  </div>
                </div>
              </div>

              <nav aria-label="Account" className="mt-4 hidden rounded-3xl border border-line bg-card p-2 lg:block">
                {accountNav.map((item) => (
                  <NavItem key={item.href} {...item} variant="side" />
                ))}
                <button
                  onClick={onLogout}
                  className="mt-1 flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm font-medium text-danger transition hover:bg-danger/10"
                >
                  <LogOut className="h-4.5 w-4.5" /> Sign out
                </button>
              </nav>

              <nav aria-label="Account" className="scrollbar-none -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 lg:hidden">
                {accountNav.map((item) => (
                  <NavItem key={item.href} {...item} variant="tab" />
                ))}
                <button
                  onClick={onLogout}
                  className={cn("flex shrink-0 items-center gap-2 rounded-full border border-danger/30 px-4 py-2 text-sm font-medium text-danger")}
                >
                  <LogOut className="h-4 w-4" /> Sign out
                </button>
              </nav>
            </aside>
            )}

            <div className="min-w-0">{children}</div>
          </div>
        </div>
      </div>
    </>
  );
}

export function AccountSectionTitle({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-display text-3xl font-semibold tracking-tight">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      </div>
      {action}
    </div>
  );
}
