"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { Pause, Play, RotateCcw } from "lucide-react";
import { tapeColourById } from "@/config/tape";
import type { DesignConfig } from "@/features/tape-designer/config";
import { renderTapePatternCanvas, type LoadedLogo } from "@/features/tape-designer/render";
import { createKraftBoxTexture } from "./textures";

interface Props {
  config: DesignConfig;
  loadedLogo: LoadedLogo | null;
  onCanvasReady?: (canvas: HTMLCanvasElement | null) => void;
  compact?: boolean;
}

function CartonMesh({
  config,
  loadedLogo,
  branded,
  autoRotate,
}: {
  config: DesignConfig;
  loadedLogo: LoadedLogo | null;
  branded: boolean;
  autoRotate: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const tape = tapeColourById(config.tapeColour) ?? { id: "white", name: "White", hex: "#F7F7F4", suggestedInks: ["navy"] };
  const widthMm = typeof config.widthMm === "number" ? config.widthMm : 48;

  // Carton dimensions
  const W = 2.6;
  const H = 1.75;
  const D = 2.05;
  const tapeW = Math.max(0.24, Math.min(0.56, (widthMm / 48) * 0.36));
  const dropH = 0.62;
  const eps = 0.006;

  const { boxSideTex, boxTopTex, tapeTopTex, tapeDropTex } = useMemo(() => {
    const side = createKraftBoxTexture(false);
    const top = createKraftBoxTexture(true);

    const patternCanvas = renderTapePatternCanvas(config, loadedLogo, {
      heightPx: 256,
      repeatCount: 3,
      transparentBg: true,
    });

    const tTop = new THREE.CanvasTexture(patternCanvas);
    tTop.colorSpace = THREE.SRGBColorSpace;
    tTop.wrapS = THREE.RepeatWrapping;
    tTop.wrapT = THREE.ClampToEdgeWrapping;
    tTop.anisotropy = 8;
    tTop.needsUpdate = true;

    const tDrop = new THREE.CanvasTexture(patternCanvas);
    tDrop.colorSpace = THREE.SRGBColorSpace;
    tDrop.wrapS = THREE.RepeatWrapping;
    tDrop.wrapT = THREE.ClampToEdgeWrapping;
    tDrop.repeat.set(0.32, 1);
    tDrop.anisotropy = 8;
    tDrop.needsUpdate = true;

    return { boxSideTex: side, boxTopTex: top, tapeTopTex: tTop, tapeDropTex: tDrop };
  }, [config, loadedLogo]);

  useEffect(() => {
    return () => {
      boxSideTex.dispose();
      boxTopTex.dispose();
      tapeTopTex.dispose();
      tapeDropTex.dispose();
    };
  }, [boxSideTex, boxTopTex, tapeTopTex, tapeDropTex]);

  useFrame((_, delta) => {
    if (autoRotate && groupRef.current) {
      groupRef.current.rotation.y += Math.min(delta, 0.05) * 0.24;
    }
  });

  const roughness = branded ? (tape.paper ? 0.86 : tape.transparent ? 0.16 : 0.28) : 0.2;
  const clearcoat = branded ? (tape.paper ? 0 : 0.55) : 0.65;

  return (
    <group ref={groupRef} rotation={[0, -0.52, 0]} position={[0, 0.05, 0]}>
      {/* Corrugated kraft shipping carton (6 faces: +X, -X, +Y, -Y, +Z, -Z) */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[W, H, D]} />
        <meshStandardMaterial attach="material-0" map={boxSideTex} roughness={0.9} />
        <meshStandardMaterial attach="material-1" map={boxSideTex} roughness={0.9} />
        <meshStandardMaterial attach="material-2" map={boxTopTex} roughness={0.88} />
        <meshStandardMaterial attach="material-3" map={boxSideTex} roughness={0.92} />
        <meshStandardMaterial attach="material-4" map={boxSideTex} roughness={0.9} />
        <meshStandardMaterial attach="material-5" map={boxSideTex} roughness={0.9} />
      </mesh>

      {/* Top centre tape strip (sealing the flap seam along X) */}
      <mesh position={[0, H / 2 + eps, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[W + eps * 2, tapeW]} />
        {branded ? (
          <meshPhysicalMaterial
            map={tapeTopTex}
            transparent={Boolean(tape.transparent)}
            roughness={roughness}
            clearcoat={clearcoat}
            clearcoatRoughness={0.2}
          />
        ) : (
          <meshPhysicalMaterial color="#d8c3a4" transparent opacity={0.42} roughness={0.18} clearcoat={0.7} />
        )}
      </mesh>

      {/* Right-side (+X) fold-down tape flap */}
      <mesh position={[W / 2 + eps, H / 2 - dropH / 2, 0]} rotation={[0, Math.PI / 2, -Math.PI / 2]}>
        <planeGeometry args={[dropH, tapeW]} />
        {branded ? (
          <meshPhysicalMaterial
            map={tapeDropTex}
            transparent={Boolean(tape.transparent)}
            roughness={roughness}
            clearcoat={clearcoat}
            clearcoatRoughness={0.2}
          />
        ) : (
          <meshPhysicalMaterial color="#d8c3a4" transparent opacity={0.42} roughness={0.18} clearcoat={0.7} />
        )}
      </mesh>

      {/* Left-side (-X) fold-down tape flap */}
      <mesh position={[-W / 2 - eps, H / 2 - dropH / 2, 0]} rotation={[0, -Math.PI / 2, Math.PI / 2]}>
        <planeGeometry args={[dropH, tapeW]} />
        {branded ? (
          <meshPhysicalMaterial
            map={tapeDropTex}
            transparent={Boolean(tape.transparent)}
            roughness={roughness}
            clearcoat={clearcoat}
            clearcoatRoughness={0.2}
          />
        ) : (
          <meshPhysicalMaterial color="#d8c3a4" transparent opacity={0.42} roughness={0.18} clearcoat={0.7} />
        )}
      </mesh>
    </group>
  );
}

function CanvasRegistrar({ onReady }: { onReady?: (c: HTMLCanvasElement | null) => void }) {
  const { gl } = useThree();
  useEffect(() => {
    onReady?.(gl.domElement);
    return () => onReady?.(null);
  }, [gl, onReady]);
  return null;
}

export function PackagingBox3D({ config, loadedLogo, onCanvasReady, compact }: Props) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const [branded, setBranded] = useState(true);
  const [autoRotate, setAutoRotate] = useState(() =>
    typeof window !== "undefined" ? !window.matchMedia("(prefers-reduced-motion: reduce)").matches : true,
  );
  const [contextLost, setContextLost] = useState(false);

  if (contextLost) {
    return (
      <div className="flex h-full min-h-[280px] flex-col items-center justify-center gap-3 bg-paper p-6 text-center text-sm text-muted">
        <p>3D box preview paused to free device memory.</p>
        <button type="button" onClick={() => setContextLost(false)} className="btn btn-outline btn-sm">
          Reload 3D view
        </button>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full select-none bg-[#F3F1EC]" aria-label="Interactive 3D shipping box preview">
      <Canvas
        shadows
        dpr={[1, 1.75]}
        camera={{ position: [3.65, 2.6, 4.15], fov: compact ? 38 : 35 }}
        gl={{ antialias: true, preserveDrawingBuffer: true, powerPreference: "default" }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
            setContextLost(true);
          });
        }}
      >
        <color attach="background" args={["#F3F1EC"]} />
        <ambientLight intensity={0.72} />
        <hemisphereLight args={["#ffffff", "#d8cfc1", 0.55]} />
        <directionalLight position={[5, 7, 4]} intensity={1.2} castShadow shadow-mapSize={[1024, 1024]} />
        <directionalLight position={[-4, 3, -4]} intensity={0.4} color="#eef3ff" />

        <CartonMesh config={config} loadedLogo={loadedLogo} branded={branded} autoRotate={autoRotate} />

        <ContactShadows position={[0, -0.84, 0]} opacity={0.35} scale={9} blur={2.4} far={3} />
        <OrbitControls
          ref={controlsRef}
          enablePan={false}
          minDistance={3.2}
          maxDistance={7.5}
          minPolarAngle={0.25}
          maxPolarAngle={Math.PI / 2 - 0.06}
          dampingFactor={0.08}
          enableDamping
        />
        <CanvasRegistrar onReady={onCanvasReady} />
      </Canvas>

      {/* Top-right plain vs branded toggle */}
      <div className="absolute right-3 top-3 flex rounded-md border border-line bg-white/95 p-0.5 shadow-xs backdrop-blur-sm">
        <button
          type="button"
          onClick={() => setBranded(true)}
          aria-pressed={branded}
          className={`rounded px-2.5 py-1.5 text-xs font-semibold transition-colors ${
            branded ? "bg-navy-deep text-white" : "text-muted hover:text-navy-deep"
          }`}
        >
          Your tape
        </button>
        <button
          type="button"
          onClick={() => setBranded(false)}
          aria-pressed={!branded}
          className={`rounded px-2.5 py-1.5 text-xs font-semibold transition-colors ${
            !branded ? "bg-navy-deep text-white" : "text-muted hover:text-navy-deep"
          }`}
        >
          Plain tape
        </button>
      </div>

      {/* Bottom controls */}
      <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between gap-2">
        <span className="rounded bg-white/85 px-2.5 py-1 text-xs font-medium text-muted backdrop-blur-sm">
          Drag to rotate carton
        </span>
        <div className="pointer-events-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setAutoRotate((v) => !v)}
            className="flex h-9 w-9 items-center justify-center rounded-md border border-line bg-white/90 text-navy-deep shadow-xs hover:bg-white"
            aria-label={autoRotate ? "Pause rotation" : "Resume rotation"}
          >
            {autoRotate ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => controlsRef.current?.reset()}
            className="flex h-9 w-9 items-center justify-center rounded-md border border-line bg-white/90 text-navy-deep shadow-xs hover:bg-white"
            aria-label="Reset camera view"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
