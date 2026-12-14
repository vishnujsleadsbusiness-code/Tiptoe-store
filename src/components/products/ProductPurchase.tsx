"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Box, ChevronDown, MapPin, Package, RotateCcw, ShieldCheck, ShoppingBag, Truck, Wallet, Zap } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Badge, Price, QuantitySelector, Rating } from "@/components/ui/misc";
import { CATEGORY_LABELS, GENDER_LABELS } from "@/data/products";
import { siteConfig } from "@/data/site";
import { useAddToCart, type SelectionErrors } from "@/features/cart/useAddToCart";
import { cn, formatINR } from "@/lib/utils";
import type { Product } from "@/types";
import { ColorSelector, SizeSelector } from "./ProductOptions";
import { SizeGuideTable, measuringSteps, type SizeChartKey } from "./SizeGuideTable";
import { WishlistButton } from "./WishlistButton";

function DeliveryChecker() {
  const [pin, setPin] = useState("");
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);

  const check = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[1-9]\d{5}$/.test(pin)) {
      setResult({ ok: false, text: "Enter a valid 6-digit PIN code." });
      return;
    }
    const metro = /^(11|40|56|60|70|50)/.test(pin);
    const days = metro ? 3 : 5;
    const date = new Date(Date.now() + days * 86400000).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
    setResult({ ok: true, text: `Delivery by ${date} · Express available${metro ? " (1–2 days)" : ""}` });
  };

  return (
    <form onSubmit={check} className="rounded-2xl border border-line bg-surface p-4">
      <label htmlFor="pin" className="mb-2 flex items-center gap-2 text-sm font-semibold">
        <MapPin className="h-4 w-4 text-lime" /> Check delivery
      </label>
      <div className="flex gap-2">
        <input
          id="pin"
          inputMode="numeric"
          maxLength={6}
          value={pin}
          onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
          placeholder="Enter PIN code"
          className="h-10 flex-1 rounded-full border border-line bg-ink px-4 text-sm outline-none focus:border-lime/60"
        />
        <Button type="submit" size="sm" variant="secondary">
          Check
        </Button>
      </div>
      {result && <p className={cn("mt-2 text-xs", result.ok ? "text-lime" : "text-danger")}>{result.text}</p>}
    </form>
  );
}

function Disclosure({ title, children, defaultOpen }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(!!defaultOpen);
  return (
    <div className="border-b border-line">
      <button onClick={() => setOpen((o) => !o)} className="flex w-full items-center justify-between py-4 text-left font-semibold" aria-expanded={open}>
        {title}
        <ChevronDown className={cn("h-4 w-4 text-subtle transition-transform", open && "rotate-180")} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="pb-5 text-sm leading-relaxed text-muted">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function SizeGuideModal({ open, onClose, defaultChart }: { open: boolean; onClose: () => void; defaultChart: SizeChartKey }) {
  const [chart, setChart] = useState<SizeChartKey>(defaultChart);
  return (
    <Modal open={open} onClose={onClose} title="Size guide" description="All sizes are UK. Measure your foot length for the best fit." size="lg">
      <div className="space-y-6 p-6">
        <div className="inline-flex rounded-full border border-line bg-ink p-1">
          {(["men", "women", "kids"] as SizeChartKey[]).map((k) => (
            <button
              key={k}
              onClick={() => setChart(k)}
              className={cn("h-9 rounded-full px-5 text-sm font-semibold capitalize transition", chart === k ? "bg-lime text-onlime" : "text-muted hover:text-white")}
            >
              {k}
            </button>
          ))}
        </div>
        <SizeGuideTable chart={chart} />
        <div>
          <p className="mb-3 font-semibold">How to measure</p>
          <ol className="space-y-2 text-sm text-muted">
            {measuringSteps.map((s, i) => (
              <li key={s} className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-lime/15 text-xs font-bold text-lime">{i + 1}</span>
                {s}
              </li>
            ))}
          </ol>
        </div>
        <Link href="/size-guide" onClick={onClose} className="inline-block text-sm font-semibold text-lime hover:underline">
          Open the full size guide →
        </Link>
      </div>
    </Modal>
  );
}

export function ProductPurchase({ product }: { product: Product }) {
  const router = useRouter();
  const addToCart = useAddToCart();
  const [size, setSize] = useState<number | null>(null);
  const [color, setColor] = useState<string | null>(product.colors.length === 1 ? product.colors[0].name : null);
  const [quantity, setQuantity] = useState(1);
  const [errors, setErrors] = useState<SelectionErrors>({});
  const [guideOpen, setGuideOpen] = useState(false);
  const [showBar, setShowBar] = useState(false);
  const ctaRef = useRef<HTMLDivElement>(null);
  const outOfStock = product.stock <= 0;

  useEffect(() => {
    const el = ctaRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setShowBar(!entry.isIntersecting && entry.boundingClientRect.top < 0));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const scrollToOptions = () => document.getElementById("purchase-options")?.scrollIntoView({ behavior: "smooth", block: "center" });

  const add = (buyNow: boolean) => {
    const errs = addToCart(product, { size, color, quantity }, { silent: buyNow });
    if (errs) {
      setErrors(errs);
      scrollToOptions();
      return;
    }
    if (buyNow) router.push("/checkout");
  };

  const chart: SizeChartKey = product.gender === "kids" ? "kids" : product.gender === "women" ? "women" : "men";

  return (
    <div className="flex flex-col gap-6">
      <div>
        <div className="mb-3 flex flex-wrap items-center gap-2">
          {product.model3d && (
            <Badge tone="lime">
              <Box className="h-3 w-3" /> Interactive 3D
            </Badge>
          )}
          {product.newArrival && <Badge tone="outline">New arrival</Badge>}
          {product.bestSeller && <Badge>Best seller</Badge>}
        </div>
        <Link href={`/shop?brand=${encodeURIComponent(product.brand)}`} className="text-sm font-medium text-muted hover:text-lime">
          {product.brand}
        </Link>
        <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight sm:text-4xl">{product.name}</h1>
        <p className="mt-1 text-sm text-subtle">
          {GENDER_LABELS[product.gender]} · {CATEGORY_LABELS[product.category]} · SKU {product.sku}
        </p>
        <a href="#reviews" className="mt-3 inline-block">
          <Rating value={product.rating} count={product.reviewCount} size="md" />
        </a>
      </div>

      <div>
        <Price price={product.price} originalPrice={product.originalPrice} size="lg" />
        <p className="mt-1 text-xs text-subtle">Inclusive of all taxes · You save {formatINR(product.originalPrice - product.price)}</p>
      </div>

      <p className="leading-relaxed text-muted">{product.description}</p>

      <div id="purchase-options" className="flex flex-col gap-6 scroll-mt-32">
        <ColorSelector
          product={product}
          value={color}
          onChange={(c) => {
            setColor(c);
            setErrors((e) => ({ ...e, color: undefined }));
          }}
          error={errors.color}
        />
        <SizeSelector
          product={product}
          value={size}
          onChange={(s) => {
            setSize(s);
            setErrors((e) => ({ ...e, size: undefined }));
          }}
          error={errors.size}
          onOpenGuide={() => setGuideOpen(true)}
        />
      </div>

      <p className={cn("flex items-center gap-2 text-sm", outOfStock ? "text-danger" : product.stock <= 5 ? "text-warning" : "text-success")}>
        <Package className="h-4 w-4" />
        {outOfStock ? "Out of stock" : product.stock <= 5 ? `Hurry — only ${product.stock} left in stock` : "In stock, ready to ship"}
      </p>

      <div ref={ctaRef} className="flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <QuantitySelector value={quantity} onChange={setQuantity} max={Math.max(1, Math.min(10, product.stock))} />
          <Button size="lg" className="h-12 flex-1" onClick={() => add(false)} disabled={outOfStock} icon={<ShoppingBag className="h-4 w-4" />}>
            Add to bag
          </Button>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Button size="lg" variant="white" className="h-13" onClick={() => add(true)} disabled={outOfStock} icon={<Zap className="h-4 w-4" />}>
            Buy now
          </Button>
          <WishlistButton product={product} variant="full" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 text-sm">
        {[
          { icon: Truck, title: "Free delivery", text: `On orders over ${formatINR(siteConfig.freeShippingThreshold)}` },
          { icon: RotateCcw, title: "30-day returns", text: "Free size exchanges" },
          { icon: Wallet, title: "Cash on delivery", text: "Available on all orders" },
          { icon: ShieldCheck, title: "Authentic", text: "Quality checked pairs" },
        ].map(({ icon: Icon, title, text }) => (
          <div key={title} className="flex items-start gap-3 rounded-2xl border border-line bg-surface p-3">
            <Icon className="mt-0.5 h-4 w-4 shrink-0 text-lime" />
            <div>
              <p className="font-semibold">{title}</p>
              <p className="text-xs text-subtle">{text}</p>
            </div>
          </div>
        ))}
      </div>

      <DeliveryChecker />

      <div className="border-t border-line">
        <Disclosure title="Product details" defaultOpen>
          <ul className="mb-4 space-y-1.5">
            {product.highlights.map((h) => (
              <li key={h} className="flex gap-2">
                <span className="text-lime">✦</span> {h}
              </li>
            ))}
          </ul>
          <dl className="grid grid-cols-[120px_1fr] gap-y-2">
            <dt className="text-subtle">Material</dt>
            <dd className="text-white/85">{product.material}</dd>
            <dt className="text-subtle">Category</dt>
            <dd className="text-white/85">{CATEGORY_LABELS[product.category]}</dd>
            <dt className="text-subtle">Gender</dt>
            <dd className="text-white/85">{GENDER_LABELS[product.gender]}</dd>
            <dt className="text-subtle">SKU</dt>
            <dd className="text-white/85">{product.sku}</dd>
          </dl>
        </Disclosure>
        <Disclosure title="Shipping information">
          Standard delivery in 4–6 business days — free on orders over {formatINR(siteConfig.freeShippingThreshold)}, otherwise{" "}
          {formatINR(siteConfig.standardShipping)}. Express delivery in 1–2 business days for {formatINR(siteConfig.expressShipping)}. Cash on
          delivery carries a {formatINR(siteConfig.codFee)} handling fee. See our <Link href="/policies/shipping" className="text-lime underline">shipping policy</Link>.
        </Disclosure>
        <Disclosure title="Returns & exchanges">
          Return or exchange unworn pairs within 30 days of delivery. Size exchanges are free. Read the full{" "}
          <Link href="/policies/returns" className="text-lime underline">return & refund policy</Link>.
        </Disclosure>
      </div>

      <SizeGuideModal open={guideOpen} onClose={() => setGuideOpen(false)} defaultChart={chart} />

      <AnimatePresence>
        {showBar && (
          <motion.div
            initial={{ y: 100 }}
            animate={{ y: 0 }}
            exit={{ y: 100 }}
            className="fixed inset-x-3 bottom-[calc(max(0.75rem,env(safe-area-inset-bottom))+4.75rem)] z-40 mx-auto max-w-md rounded-2xl border border-line bg-surface/95 p-3 shadow-card backdrop-blur-xl lg:hidden"
          >
            <div className="flex items-center gap-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{product.name}</p>
                <p className="text-sm text-lime">{formatINR(product.price)}</p>
              </div>
              <Button onClick={() => (size && color ? add(false) : scrollToOptions())} disabled={outOfStock} icon={<ShoppingBag className="h-4 w-4" />}>
                {size && color ? "Add to bag" : "Select size"}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
