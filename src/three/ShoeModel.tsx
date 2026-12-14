"use client";

import { use, useEffect, useLayoutEffect, useMemo, type ComponentProps } from "react";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { SHOE_MODEL_PATH } from "@/data/products";
import type { ModelVariant } from "@/types";

export type Finish = "matte" | "satin" | "gloss" | "metallic";

export const MODEL_VARIANTS: { id: ModelVariant; label: string; swatch: [string, string] }[] = [
  { id: "midnight", label: "Midnight", swatch: ["#1B2A4A", "#0b0d14"] },
  { id: "beach", label: "Beach", swatch: ["#EFE6D2", "#3fb6b0"] },
  { id: "street", label: "Street", swatch: ["#F4F4F2", "#D7263D"] },
];

type GLTFResult = ReturnType<typeof useGLTF<string>>;
type VariantMaterials = Partial<Record<string, THREE.Material>>;

/** url → promise of per-mesh variant materials (mesh order = scene traversal order). */
const variantCache = new Map<string, Promise<VariantMaterials[]>>();

interface VariantsExtension {
  variants?: { name: string }[];
}
interface PrimitiveMapping {
  material: number;
  variants: number[];
}

/**
 * three's GLTFLoader ignores KHR_materials_variants and only applies the default
 * material. Resolve every variant material through the parser ourselves.
 */
function loadVariantMaterials(url: string, gltf: GLTFResult): Promise<VariantMaterials[]> {
  const cached = variantCache.get(url);
  if (cached) return cached;

  const promise = (async () => {
    const parser = gltf.parser;
    const json = parser.json;
    const ext = json?.extensions?.KHR_materials_variants as VariantsExtension | undefined;
    const names = ext?.variants?.map((v) => v.name) ?? [];

    const meshes: THREE.Mesh[] = [];
    gltf.scene.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) meshes.push(o as THREE.Mesh);
    });

    return Promise.all(
      meshes.map(async (mesh) => {
        const out: VariantMaterials = {};
        // three-stdlib sets `primitives` at runtime but omits it from its typings.
        const ref = parser.associations.get(mesh) as { meshes?: number; primitives?: number } | undefined;
        if (!ref || ref.meshes === undefined || ref.primitives === undefined) return out;
        const primitive = json.meshes?.[ref.meshes]?.primitives?.[ref.primitives];
        const mappings: PrimitiveMapping[] = primitive?.extensions?.KHR_materials_variants?.mappings ?? [];
        for (const mapping of mappings) {
          const material = (await parser.getDependency("material", mapping.material)) as THREE.Material;
          for (const vi of mapping.variants) {
            const name = names[vi];
            if (name) out[name] = material;
          }
        }
        return out;
      }),
    );
  })();

  variantCache.set(url, promise);
  return promise;
}

const FINISH: Record<Finish, { roughness: number; metalness: number; env: number }> = {
  matte: { roughness: 1, metalness: 0, env: 0.7 },
  satin: { roughness: 0.85, metalness: 0.05, env: 1 },
  gloss: { roughness: 0.32, metalness: 0.1, env: 1.45 },
  metallic: { roughness: 0.28, metalness: 0.85, env: 1.7 },
};

const WHITE = new THREE.Color("#ffffff");
const GLOW = new THREE.Color("#C6FF00");

export interface ShoeModelProps extends Omit<ComponentProps<"group">, "children"> {
  url?: string;
  variant?: ModelVariant;
  /** Hex colour multiplied over the base texture; null = original colours. */
  tint?: string | null;
  finish?: Finish;
  /** Neon emissive accent driven by the diffuse texture. */
  glow?: boolean;
  /** Called once the model and its variant materials are on screen. */
  onReady?: () => void;
}

export function ShoeModel({
  url = SHOE_MODEL_PATH,
  variant = "midnight",
  tint = null,
  finish = "satin",
  glow = false,
  onReady,
  ...groupProps
}: ShoeModelProps) {
  // No Draco: our GLB is uncompressed, so never fetch a decoder from a CDN.
  const gltf = useGLTF(url, false);
  const variantMaterials = use(loadVariantMaterials(url, gltf));

  // Per-instance clone so tint/finish never leak between viewers.
  const scene = useMemo(() => gltf.scene.clone(true), [gltf.scene]);
  const meshes = useMemo(() => {
    const list: THREE.Mesh[] = [];
    scene.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        list.push(mesh);
      }
    });
    return list;
  }, [scene]);

  const materials = useMemo(
    () =>
      meshes.map((mesh, i) => {
        const source = variantMaterials[i]?.[variant] ?? (mesh.material as THREE.Material);
        return source.clone();
      }),
    [meshes, variantMaterials, variant],
  );

  useLayoutEffect(() => {
    meshes.forEach((mesh, i) => {
      mesh.material = materials[i];
    });
    return () => materials.forEach((m) => m.dispose());
  }, [meshes, materials]);

  useLayoutEffect(() => {
    const f = FINISH[finish];
    materials.forEach((mat) => {
      const m = mat as THREE.MeshStandardMaterial;
      if (!m.isMeshStandardMaterial) return;
      if (tint) m.color.copy(WHITE).lerp(new THREE.Color(tint), 0.82);
      else m.color.copy(WHITE);
      m.roughness = f.roughness;
      m.metalness = f.metalness;
      m.envMapIntensity = f.env;
      const nextEmissiveMap = glow ? m.map : null;
      if (m.emissiveMap !== nextEmissiveMap) {
        m.emissiveMap = nextEmissiveMap;
        m.needsUpdate = true;
      }
      m.emissive.copy(glow ? GLOW : new THREE.Color(0x000000));
      m.emissiveIntensity = glow ? 0.55 : 0;
    });
  }, [materials, tint, finish, glow]);

  useEffect(() => {
    onReady?.();
  }, [onReady]);

  // Normalise: the GLB carries its own node transforms, so measure the real bounds
  // and scale the shoe to a 2-unit length, centred on the origin.
  const fit = useMemo(() => {
    const box = new THREE.Box3().setFromObject(scene);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const s = 2 / Math.max(size.x, size.z, 1e-6);
    return { scale: s, position: [-center.x * s, -center.y * s, -center.z * s] as [number, number, number] };
  }, [scene]);

  return (
    <group {...groupProps}>
      <group scale={fit.scale} position={fit.position}>
        <primitive object={scene} />
      </group>
    </group>
  );
}

useGLTF.preload(SHOE_MODEL_PATH, false);
