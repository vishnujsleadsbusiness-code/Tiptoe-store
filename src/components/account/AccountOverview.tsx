"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Heart, MapPin, Package, ShieldCheck, ShoppingBag, Sparkles, User } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/misc";
import { formatDate, formatINR } from "@/lib/utils";
import { useCurrentUser } from "@/store/auth-store";
import { useCartCount } from "@/store/cart-store";
import { useWishlistStore } from "@/store/wishlist-store";
import { ItemThumbs, StatusBadge, orderStatus, useNow, useUserOrders } from "./order-bits";

export function AccountOverview() {
  const user = useCurrentUser();
  const orders = useUserOrders(user?.id ?? "");
  const wishCount = useWishlistStore((s) => s.ids.length);
  const cartCount = useCartCount();
  const now = useNow();
  if (!user) return null;

  const active = orders.filter((o) => {
    const s = orderStatus(o, now);
    return s !== "delivered" && s !== "cancelled";
  }).length;

  const stats = [
    { label: "Total orders", value: orders.length, icon: Package, href: "/account/orders" },
    { label: "In progress", value: active, icon: Sparkles, href: "/account/orders" },
    { label: "Wishlist", value: wishCount, icon: Heart, href: "/account/wishlist" },
    { label: "Saved addresses", value: user.addresses.length, icon: MapPin, href: "/account/addresses" },
  ];

  const quick = [
    { label: "Edit profile", text: "Name, email & phone", href: "/account/profile", icon: User },
    { label: "Manage addresses", text: "Add or update delivery spots", href: "/account/addresses", icon: MapPin },
    { label: "Security", text: "Change your password", href: "/account/security", icon: ShieldCheck },
    { label: "Your bag", text: `${cartCount} item${cartCount === 1 ? "" : "s"} waiting`, href: "/cart", icon: ShoppingBag },
  ];

  return (
    <div className="space-y-8">
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl border border-line bg-gradient-to-br from-card to-surface p-6 sm:p-8"
      >
        <div className="grid-bg absolute inset-0 opacity-50" aria-hidden />
        <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-lime/15 blur-3xl" aria-hidden />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-lime">My account</p>
            <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              Hey {user.name.split(" ")[0]}, welcome back.
            </h1>
            <p className="mt-2 text-sm text-muted">Track orders, manage your details and pick up where you left off.</p>
          </div>
          <ButtonLink href="/shop" icon={<ShoppingBag className="h-4 w-4" />}>
            Continue shopping
          </ButtonLink>
        </div>
      </motion.section>

      <section className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, href }, i) => (
          <motion.div key={label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 * i }}>
            <Link href={href} className="group block rounded-3xl border border-line bg-card p-5 transition hover:border-lime/40">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-lime/10 text-lime">
                <Icon className="h-5 w-5" />
              </span>
              <p className="mt-4 font-display text-3xl font-semibold tabular-nums">{value}</p>
              <p className="mt-1 text-sm text-muted group-hover:text-white">{label}</p>
            </Link>
          </motion.div>
        ))}
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold">Recent orders</h2>
          {orders.length > 0 && (
            <Link href="/account/orders" className="inline-flex items-center gap-1 text-sm font-semibold text-lime hover:underline">
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>
        {orders.length === 0 ? (
          <EmptyState
            icon={<Package className="h-7 w-7" />}
            title="No orders yet"
            description="When you place an order it will appear here with live tracking."
            action={<ButtonLink href="/shop">Shop now</ButtonLink>}
          />
        ) : (
          <div className="space-y-3">
            {orders.slice(0, 3).map((o) => (
              <Link
                key={o.id}
                href={`/account/orders/${o.id}`}
                className="flex flex-col gap-4 rounded-3xl border border-line bg-card p-4 transition hover:border-line-strong sm:flex-row sm:items-center sm:p-5"
              >
                <ItemThumbs items={o.items} max={3} />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{o.number}</p>
                  <p className="text-xs text-muted">
                    {formatDate(o.placedAt)} · {o.items.reduce((n, i) => n + i.quantity, 0)} item(s)
                  </p>
                </div>
                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <StatusBadge status={orderStatus(o, now)} />
                  <span className="font-display font-semibold">{formatINR(o.totals.total)}</span>
                  <ArrowRight className="hidden h-4 w-4 text-subtle sm:block" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-4 font-display text-xl font-semibold">Quick links</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {quick.map(({ label, text, href, icon: Icon }) => (
            <Link key={label} href={href} className="group flex items-center gap-4 rounded-3xl border border-line bg-card p-5 transition hover:border-lime/40">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/5 text-lime">
                <Icon className="h-5 w-5" />
              </span>
              <div className="flex-1">
                <p className="font-semibold">{label}</p>
                <p className="text-sm text-muted">{text}</p>
              </div>
              <ArrowRight className="h-4 w-4 text-subtle transition group-hover:translate-x-1 group-hover:text-lime" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
