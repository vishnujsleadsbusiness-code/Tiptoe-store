"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Box, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Badge, Price, QuantitySelector, Rating } from "@/components/ui/misc";
import { getProductBySlug } from "@/data/products";
import { useAddToCart, type SelectionErrors } from "@/features/cart/useAddToCart";
import { useUIStore } from "@/store/ui-store";
import type { Product } from "@/types";
import { ColorSelector, SizeSelector } from "./ProductOptions";
import { WishlistButton } from "./WishlistButton";

function QuickViewBody({ product, onDone }: { product: Product; onDone: () => void }) {
  const [size, setSize] = useState<number | null>(null);
  const [color, setColor] = useState<string | null>(product.colors.length === 1 ? product.colors[0].name : null);
  const [quantity, setQuantity] = useState(1);
  const [errors, setErrors] = useState<SelectionErrors>({});
  const addToCart = useAddToCart();

  const onAdd = () => {
    const errs = addToCart(product, { size, color, quantity });
    if (errs) return setErrors(errs);
    onDone();
  };

  return (
    <div className="grid gap-0 md:grid-cols-2">
      <div className="relative aspect-square bg-card md:aspect-auto md:min-h-[520px]">
        <Image src={product.images[0]} alt={product.name} fill sizes="(min-width: 768px) 420px, 100vw" className="object-cover" />
        {product.model3d && (
          <Badge tone="lime" className="absolute left-4 top-4">
            <Box className="h-3 w-3" /> 3D available
          </Badge>
        )}
      </div>
      <div className="flex flex-col gap-5 p-6 sm:p-8">
        <div>
          <p className="text-sm text-subtle">{product.brand}</p>
          <h2 className="mt-1 font-display text-2xl font-semibold">{product.name}</h2>
          <Rating value={product.rating} count={product.reviewCount} className="mt-2" />
        </div>
        <Price price={product.price} originalPrice={product.originalPrice} size="lg" />
        <SizeSelector
          product={product}
          value={size}
          onChange={(s) => {
            setSize(s);
            setErrors((e) => ({ ...e, size: undefined }));
          }}
          error={errors.size}
        />
        <ColorSelector
          product={product}
          value={color}
          onChange={(c) => {
            setColor(c);
            setErrors((e) => ({ ...e, color: undefined }));
          }}
          error={errors.color}
        />
        <div className="flex items-center gap-3">
          <QuantitySelector value={quantity} onChange={setQuantity} max={Math.min(10, product.stock)} />
          <Button size="lg" className="flex-1" onClick={onAdd} icon={<ShoppingBag className="h-4 w-4" />}>
            Add to bag
          </Button>
          <WishlistButton product={product} className="h-12 w-12 bg-white/5" />
        </div>
        <Link
          href={`/product/${product.slug}`}
          onClick={onDone}
          className="inline-flex items-center gap-2 text-sm font-semibold text-lime hover:underline"
        >
          View full details {product.model3d && "& 3D viewer"} <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}

export function QuickView() {
  const slug = useUIStore((s) => s.quickViewSlug);
  const close = useUIStore((s) => s.closeQuickView);
  const product = slug ? getProductBySlug(slug) : undefined;

  return (
    <Modal open={!!product} onClose={close} size="xl">
      {product && <QuickViewBody key={product.id} product={product} onDone={close} />}
    </Modal>
  );
}
