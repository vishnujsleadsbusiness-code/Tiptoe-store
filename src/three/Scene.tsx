"use client";

import { Suspense, useState, type ReactNode } from "react";
import { Canvas, type CanvasProps } from "@react-three/fiber";
import { AdaptiveDpr, ContactShadows } from "@react-three/drei";
import { Lights } from "./Lights";
import { cn } from "@/lib/utils";

export interface SceneProps {
  children: ReactNode;
  className?: string;
  camera?: { position: [number, number, number]; fov?: number };
  /** Y position of the soft contact shadow (null hides it). */
  shadowY?: number | null;
  shadowOpacity?: number;
  lightIntensity?: number;
  frameloop?: CanvasProps["frameloop"];
  /** Rendered inside Suspense, outside the shadow – e.g. OrbitControls. */
  extras?: ReactNode;
}

function initialDpr(): [number, number] {
  if (typeof window === "undefined") return [1, 1.5];
  return window.innerWidth < 768 ? [1, 1.5] : [1, 2];
}

/** Shared <Canvas> wrapper: tone-mapped, shadowed, adaptive resolution. */
export function Scene({
  children,
  className,
  camera = { position: [0, 0.6, 4.2], fov: 35 },
  shadowY = -0.62,
  shadowOpacity = 0.55,
  lightIntensity = 1,
  frameloop = "always",
  extras,
}: SceneProps) {
  const [dpr] = useState(initialDpr);

  return (
    <Canvas
      className={cn("!absolute inset-0 touch-none", className)}
      shadows
      dpr={dpr}
      frameloop={frameloop}
      camera={{ position: camera.position, fov: camera.fov ?? 35, near: 0.1, far: 100 }}
      gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: "high-performance" }}
    >
      <Suspense fallback={null}>
        <Lights intensity={lightIntensity} />
        {children}
        {shadowY !== null && (
          <ContactShadows
            position={[0, shadowY, 0]}
            opacity={shadowOpacity}
            scale={6}
            blur={2.6}
            far={2}
            resolution={512}
            color="#000000"
          />
        )}
        {extras}
      </Suspense>
      <AdaptiveDpr />
    </Canvas>
  );
}
