"use client";

import { useState } from "react";
import { Box, Image as ImageIcon } from "lucide-react";
import { LazyShoeViewer } from "@/components/three/LazyThree";
import { cn } from "@/lib/utils";
import type { Product } from "@/types";
import { ProductGallery } from "./ProductGallery";

export function ProductMedia({ product }: { product: Product }) {
  const has3D = !!product.model3d;
  const [tab, setTab] = useState<"3d" | "photos">(has3D ? "3d" : "photos");

  return (
    <div id="viewer" className="scroll-mt-28">
      {has3D && (
        <div className="mb-4 inline-flex rounded-full border border-line bg-surface p-1" role="tablist" aria-label="Media view">
          {(
            [
              { id: "3d", label: "3D View", icon: Box },
              { id: "photos", label: "Photos", icon: ImageIcon },
            ] as const
          ).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={cn(
                "flex h-9 items-center gap-2 rounded-full px-4 text-sm font-semibold transition",
                tab === id ? "bg-lime text-onlime" : "text-muted hover:text-white",
              )}
            >
              <Icon className="h-4 w-4" /> {label}
            </button>
          ))}
        </div>
      )}

      {tab === "3d" && has3D ? (
        <div className="relative aspect-square overflow-hidden rounded-3xl border border-line bg-gradient-to-b from-card to-surface">
          <LazyShoeViewer product={product} variant={product.modelVariant} />
        </div>
      ) : (
        <ProductGallery product={product} />
      )}
    </div>
  );
}
