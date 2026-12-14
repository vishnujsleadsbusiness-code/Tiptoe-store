"use client";

import { Environment, Lightformer } from "@react-three/drei";
import { useTheme } from "@/components/layout/ThemeToggle";

/** Brand accent per theme: lime at night, orange by day. */
const ACCENT = { dark: "#C6FF00", light: "#FF6B1A" } as const;

/**
 * Studio lighting rig. The environment map is generated locally from
 * Lightformers (no HDR downloads, works fully offline).
 */
export function Lights({ intensity = 1 }: { intensity?: number }) {
  const { theme } = useTheme();
  const accent = ACCENT[theme];
  return (
    <>
      <ambientLight intensity={0.35 * intensity} />
      {/* Key light */}
      <spotLight
        position={[4, 6, 4]}
        angle={0.45}
        penumbra={0.9}
        intensity={90 * intensity}
        decay={2}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0001}
      />
      {/* Brand-accent rim */}
      <directionalLight position={[-4, 1.5, -3]} intensity={1.6 * intensity} color={accent} />
      {/* Cool back rim */}
      <directionalLight position={[3.5, 1, -4]} intensity={0.9 * intensity} color="#9db8ff" />
      {/* Soft fill */}
      <directionalLight position={[-3, 2, 4]} intensity={0.5 * intensity} color="#ffffff" />

      {/* frames={1} bakes the map once, so re-key it when the accent changes */}
      <Environment key={theme} resolution={256} frames={1}>
        <Lightformer form="rect" intensity={2.2} position={[0, 5, -1]} rotation-x={Math.PI / 2} scale={[10, 3, 1]} />
        <Lightformer form="rect" intensity={1.6} position={[-5, 1, -1]} rotation-y={Math.PI / 2} scale={[8, 2, 1]} />
        <Lightformer form="rect" intensity={1.2} position={[5, 1, 1]} rotation-y={-Math.PI / 2} scale={[8, 2, 1]} />
        <Lightformer form="ring" color={accent} intensity={1.4} position={[-3, 2, -4]} scale={2.5} />
        <Lightformer form="circle" intensity={1} position={[2, -2, 4]} scale={3} />
      </Environment>
    </>
  );
}
