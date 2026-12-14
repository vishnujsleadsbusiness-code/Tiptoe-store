"use client";

import dynamic from "next/dynamic";
import { LoaderCircle } from "lucide-react";

/** Placeholder shown while a 3D chunk downloads (also the server-rendered HTML). */
export function ThreeLoading({ label = "Loading 3D experience", minimal = false }: { label?: string; minimal?: boolean }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3" role="status" aria-live="polite">
      <div className="relative">
        <div className="h-14 w-14 rounded-full border border-lime/20" />
        <LoaderCircle className="absolute inset-0 m-auto h-7 w-7 animate-spin text-lime" />
      </div>
      {!minimal && <p className="text-xs font-medium uppercase tracking-[0.2em] text-subtle">{label}</p>}
    </div>
  );
}

// Three.js touches `window` / WebGL, so these are browser-only and code-split.

export const LazyHeroShoe = dynamic(() => import("@/three/HeroShoe").then((m) => m.HeroShoe), {
  ssr: false,
  loading: () => <ThreeLoading label="Loading 3D sneaker" />,
});

export const LazyShoeViewer = dynamic(() => import("@/three/ShoeViewer").then((m) => m.ShoeViewer), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,#1e222c_0%,#11131a_60%,#08090d_100%)]">
      <ThreeLoading label="Loading 3D viewer" />
    </div>
  ),
});

export const LazyShoeCustomizer = dynamic(() => import("@/three/ShoeCustomizer").then((m) => m.ShoeCustomizer), {
  ssr: false,
  loading: () => (
    <div className="relative min-h-[620px] rounded-3xl border border-line bg-surface">
      <ThreeLoading label="Loading 3D customiser" />
    </div>
  ),
});

export const LazyProductSpinner = dynamic(() => import("@/three/ProductSpinner").then((m) => m.ProductSpinner), {
  ssr: false,
  loading: () => <ThreeLoading minimal />,
});
