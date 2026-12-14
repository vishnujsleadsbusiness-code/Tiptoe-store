"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import { useReducedMotion } from "framer-motion";
import * as THREE from "three";
import type { ModelVariant } from "@/types";
import { hasWebGL } from "@/lib/webgl";
import { ModelErrorBoundary } from "./ModelErrorBoundary";
import { Scene } from "./Scene";
import { ShoeModel } from "./ShoeModel";

/** Tracks the pointer across the whole window (hero text sits above the canvas). */
function useWindowPointer() {
  const pointer = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);
  return pointer;
}

function PointerRig({ children, reduced }: { children: ReactNode; reduced: boolean }) {
  const group = useRef<THREE.Group>(null);
  const pointer = useWindowPointer();
  const spin = useRef(0);
  const entrance = useRef(0);

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    const dt = Math.min(delta, 0.05);
    if (!reduced) spin.current += dt * 0.35;

    // Entrance: rise + scale up once on mount.
    entrance.current = THREE.MathUtils.damp(entrance.current, 1, reduced ? 50 : 2.2, dt);
    const e = entrance.current;
    g.scale.setScalar(0.65 + 0.35 * e);
    g.position.y = (1 - e) * -0.8;

    // Auto rotation + pointer steering (smoothly damped).
    const targetY = spin.current + pointer.current.x * 0.7;
    const targetX = -pointer.current.y * 0.22;
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, targetY, 3, dt);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, targetX, 3, dt);

    // Subtle camera parallax.
    state.camera.position.x = THREE.MathUtils.damp(state.camera.position.x, pointer.current.x * 0.35, 2, dt);
    state.camera.position.y = THREE.MathUtils.damp(state.camera.position.y, 0.35 + pointer.current.y * 0.2, 2, dt);
    state.camera.lookAt(0, 0, 0);
  });

  return <group ref={group}>{children}</group>;
}

export interface HeroShoeProps {
  variant?: ModelVariant;
  /** Shown if WebGL is unavailable or the model fails to load. */
  fallback?: ReactNode;
}

/** Full-bleed floating hero sneaker. Fills its (positioned) parent. */
export function HeroShoe({ variant = "midnight", fallback = null }: HeroShoeProps) {
  const reduced = useReducedMotion() ?? false;
  const [supported] = useState(hasWebGL);

  if (!supported) return <>{fallback}</>;

  return (
    <div className="absolute inset-0" aria-label="Animated 3D sneaker" role="img">
      <ModelErrorBoundary fallback={fallback}>
        <Scene camera={{ position: [0, 0.35, 5.6], fov: 32 }} shadowY={null} lightIntensity={1.1}>
          <PointerRig reduced={reduced}>
            <Float enabled={!reduced} speed={1.6} rotationIntensity={0.35} floatIntensity={0.9} floatingRange={[-0.08, 0.12]}>
              <ShoeModel variant={variant} scale={1.25} rotation={[0.12, -0.55, 0.1]} />
            </Float>
          </PointerRig>
        </Scene>
      </ModelErrorBoundary>
    </div>
  );
}

export default HeroShoe;
