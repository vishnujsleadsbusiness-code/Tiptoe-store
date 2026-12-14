"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type ComponentRef } from "react";
import { useThree } from "@react-three/fiber";
import { OrbitControls, useProgress } from "@react-three/drei";
import * as THREE from "three";
import { LoaderCircle, Maximize2, Minimize2, Pause, Play, Rotate3d, RotateCcw, ZoomIn, ZoomOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { hasWebGL } from "@/lib/webgl";
import type { ModelVariant, Product } from "@/types";
import { ModelErrorBoundary } from "./ModelErrorBoundary";
import { Scene } from "./Scene";
import { ShoeModel, type Finish } from "./ShoeModel";

export interface ShoeViewerProps {
  product: Product;
  variant?: ModelVariant;
  tint?: string | null;
  finish?: Finish;
  glow?: boolean;
  className?: string;
  /** Show the on-screen control bar (rotate / zoom / reset / fullscreen). */
  controls?: boolean;
}

interface ViewerApi {
  reset: () => void;
  zoom: (factor: number) => void;
}

type OrbitRef = ComponentRef<typeof OrbitControls>;

function ControlsRig({
  apiRef,
  autoRotate,
  onInteract,
}: {
  apiRef: React.RefObject<ViewerApi | null>;
  autoRotate: boolean;
  onInteract: () => void;
}) {
  const controls = useRef<OrbitRef>(null);
  const camera = useThree((s) => s.camera);

  useEffect(() => {
    apiRef.current = {
      reset: () => controls.current?.reset(),
      zoom: (factor) => {
        const c = controls.current;
        if (!c) return;
        const offset = camera.position.clone().sub(c.target);
        offset.setLength(THREE.MathUtils.clamp(offset.length() * factor, c.minDistance, c.maxDistance));
        camera.position.copy(c.target).add(offset);
        c.update();
      },
    };
    return () => {
      apiRef.current = null;
    };
  }, [apiRef, camera]);

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enablePan={false}
      enableDamping
      dampingFactor={0.08}
      minDistance={2.2}
      maxDistance={7}
      minPolarAngle={0.25}
      maxPolarAngle={Math.PI / 1.8}
      autoRotate={autoRotate}
      autoRotateSpeed={1.8}
      onStart={onInteract}
    />
  );
}

export function ViewerFallback({ product, reason }: { product: Product; reason?: string }) {
  return (
    <div className="absolute inset-0 overflow-hidden bg-card">
      {product.images[0] && (
        <Image
          src={product.images[0]}
          alt={product.name}
          fill
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="object-cover"
        />
      )}
      <p className="absolute bottom-3 left-3 rounded-full bg-ink/75 px-3 py-1.5 text-[11px] font-medium text-muted backdrop-blur">
        {reason ?? "Interactive 3D unavailable — showing product photo"}
      </p>
    </div>
  );
}

const ctrlBtn =
  "flex h-10 w-10 items-center justify-center rounded-full text-white/80 transition hover:bg-white/10 hover:text-lime focus-visible:text-lime";

export function ShoeViewer({
  product,
  variant,
  tint = null,
  finish = "satin",
  glow = false,
  className,
  controls = true,
}: ShoeViewerProps) {
  const wrapper = useRef<HTMLDivElement>(null);
  const api = useRef<ViewerApi | null>(null);
  const [supported] = useState(hasWebGL);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [interacted, setInteracted] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [pseudoFull, setPseudoFull] = useState(false);
  const progress = useProgress((s) => s.progress);

  const onReady = useCallback(() => setReady(true), []);
  const onInteract = useCallback(() => setInteracted(true), []);

  useEffect(() => {
    const onChange = () => setFullscreen(document.fullscreenElement === wrapper.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  useEffect(() => {
    if (!pseudoFull) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setPseudoFull(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pseudoFull]);

  const toggleFullscreen = async () => {
    const el = wrapper.current;
    if (!el) return;
    if (document.fullscreenElement) {
      await document.exitFullscreen().catch(() => undefined);
      return;
    }
    if (pseudoFull) {
      setPseudoFull(false);
      return;
    }
    if (el.requestFullscreen) {
      await el.requestFullscreen().catch(() => setPseudoFull(true));
    } else {
      setPseudoFull(true); // iOS Safari: CSS fullscreen fallback
    }
  };

  const isFull = fullscreen || pseudoFull;
  const modelVariant = variant ?? product.modelVariant ?? "midnight";

  if (!product.model3d) {
    return (
      <div className={cn("relative h-full w-full", className)}>
        <ViewerFallback product={product} reason="3D model not available for this style — showing product photo" />
      </div>
    );
  }

  if (!supported || failed) {
    return (
      <div className={cn("relative h-full w-full", className)}>
        <ViewerFallback product={product} />
      </div>
    );
  }

  return (
    <div
      ref={wrapper}
      className={cn(
        "relative h-full w-full overflow-hidden bg-[radial-gradient(ellipse_at_center,#1e222c_0%,#11131a_55%,#08090d_100%)]",
        pseudoFull && "fixed inset-0 z-[90] h-dvh w-screen",
        className,
      )}
    >
      <div className="grid-bg pointer-events-none absolute inset-0 opacity-40" aria-hidden />

      <ModelErrorBoundary fallback={<ViewerFallback product={product} />} onError={() => setFailed(true)}>
        <Scene
          camera={{ position: [0, 0.7, 4.2], fov: 35 }}
          shadowY={-0.62}
          extras={<ControlsRig apiRef={api} autoRotate={autoRotate} onInteract={onInteract} />}
        >
          <ShoeModel
            url={product.model3d}
            variant={modelVariant}
            tint={tint}
            finish={finish}
            glow={glow}
            rotation={[0, -0.6, 0]}
            onReady={onReady}
          />
        </Scene>
      </ModelErrorBoundary>

      {!ready && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-surface/70 backdrop-blur-sm" role="status">
          <LoaderCircle className="h-8 w-8 animate-spin text-lime" />
          <p className="text-sm font-medium">Loading 3D model… {Math.round(progress)}%</p>
          <div className="h-1 w-40 overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-lime transition-all" style={{ width: `${progress}%` }} />
          </div>
        </div>
      )}

      <div className="pointer-events-none absolute left-4 top-4 flex items-center gap-2 rounded-full bg-ink/70 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-lime backdrop-blur">
        <Rotate3d className="h-3.5 w-3.5" /> Interactive 3D
      </div>

      {ready && !interacted && (
        <p className="pointer-events-none absolute inset-x-0 bottom-20 text-center text-xs text-muted">
          Drag to rotate · Scroll / pinch to zoom
        </p>
      )}

      {controls && (
        <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full border border-line bg-ink/75 p-1 backdrop-blur-md">
          <button
            type="button"
            className={ctrlBtn}
            onClick={() => setAutoRotate((v) => !v)}
            aria-pressed={autoRotate}
            aria-label={autoRotate ? "Pause auto-rotation" : "Start auto-rotation"}
            title={autoRotate ? "Pause rotation" : "Auto-rotate"}
          >
            {autoRotate ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </button>
          <button type="button" className={ctrlBtn} onClick={() => api.current?.zoom(0.8)} aria-label="Zoom in" title="Zoom in">
            <ZoomIn className="h-4 w-4" />
          </button>
          <button type="button" className={ctrlBtn} onClick={() => api.current?.zoom(1.25)} aria-label="Zoom out" title="Zoom out">
            <ZoomOut className="h-4 w-4" />
          </button>
          <button type="button" className={ctrlBtn} onClick={() => api.current?.reset()} aria-label="Reset camera" title="Reset view">
            <RotateCcw className="h-4 w-4" />
          </button>
          <button
            type="button"
            className={ctrlBtn}
            onClick={toggleFullscreen}
            aria-label={isFull ? "Exit fullscreen" : "Enter fullscreen"}
            title={isFull ? "Exit fullscreen" : "Fullscreen"}
          >
            {isFull ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </button>
        </div>
      )}
    </div>
  );
}

export default ShoeViewer;
