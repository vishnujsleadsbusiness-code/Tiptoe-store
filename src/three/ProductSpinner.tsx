"use client";

import { useRef, useState, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { hasWebGL } from "@/lib/webgl";
import type { Product } from "@/types";
import { ModelErrorBoundary } from "./ModelErrorBoundary";
import { Scene } from "./Scene";
import { ShoeModel } from "./ShoeModel";

function Spin({ children }: { children: ReactNode }) {
  const group = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (group.current) group.current.rotation.y += Math.min(delta, 0.05) * 0.9;
  });
  return <group ref={group}>{children}</group>;
}

/** Lightweight auto-rotating preview (no controls). Mount only while needed. */
export function ProductSpinner({ product, onReady }: { product: Product; onReady?: () => void }) {
  const [supported] = useState(hasWebGL);
  if (!supported || !product.model3d) return null;

  return (
    <div className="absolute inset-0">
      <ModelErrorBoundary fallback={null}>
        <Scene camera={{ position: [0, 0.6, 3.6], fov: 35 }} shadowY={-0.6} shadowOpacity={0.5}>
          <Spin>
            <ShoeModel url={product.model3d} variant={product.modelVariant} rotation={[0.1, -0.5, 0]} scale={1.05} onReady={onReady} />
          </Spin>
        </Scene>
      </ModelErrorBoundary>
    </div>
  );
}

export default ProductSpinner;
