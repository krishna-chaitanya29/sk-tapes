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
import { createCoreTexture, createRollSideTexture } from "./textures";

interface Props {
  config: DesignConfig;
  loadedLogo: LoadedLogo | null;
  onCanvasReady?: (canvas: HTMLCanvasElement | null) => void;
  compact?: boolean;
}

function TapeRollMesh({
  config,
  loadedLogo,
  autoRotate,
}: {
  config: DesignConfig;
  loadedLogo: LoadedLogo | null;
  autoRotate: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const tape = tapeColourById(config.tapeColour) ?? { id: "white", name: "White", hex: "#F7F7F4", suggestedInks: ["navy"] };
  const widthMm = typeof config.widthMm === "number" ? config.widthMm : 48;
  // Scale tape width proportionally: 48mm -> 1.05 units
  const tapeWidth = Math.max(0.58, Math.min(1.5, (widthMm / 48) * 1.05));
  const outerR = 1.25;
  const innerR = 0.72;

  const { outerTex, sideTex, coreTex } = useMemo(() => {
    const patternCanvas = renderTapePatternCanvas(config, loadedLogo, {
      heightPx: 256,
      repeatCount: 4,
      transparentBg: false,
    });
    const oTex = new THREE.CanvasTexture(patternCanvas);
    oTex.colorSpace = THREE.SRGBColorSpace;
    oTex.wrapS = THREE.RepeatWrapping;
    oTex.wrapT = THREE.ClampToEdgeWrapping;
    oTex.anisotropy = 8;
    oTex.needsUpdate = true;

    const sTex = createRollSideTexture(tape.hex, tape.transparent, tape.paper);
    const cTex = createCoreTexture();
    return { outerTex: oTex, sideTex: sTex, coreTex: cTex };
  }, [config, loadedLogo, tape.hex, tape.transparent, tape.paper]);

  useEffect(() => {
    return () => {
      outerTex.dispose();
      sideTex.dispose();
      coreTex.dispose();
    };
  }, [outerTex, sideTex, coreTex]);

  // Partially unwound curling tape strip emerging from the bottom-front of the roll
  const tailGeo = useMemo(() => {
    const segs = 28;
    const len = 1.95;
    const geo = new THREE.PlaneGeometry(len, tapeWidth, segs, 1);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i) + len / 2; // 0 .. len
      const t = x / len;
      // Start tangent at bottom of roll (y = -outerR), curve slightly onto studio floor
      const y = -outerR + Math.sin(t * Math.PI * 0.85) * 0.04 + t * t * 0.08;
      const z = x;
      // Plane lies horizontally in XZ: map plane X -> Z, plane Y -> X (tape width)
      const w = pos.getY(i);
      pos.setXYZ(i, w, y, z);
    }
    geo.computeVertexNormals();
    // Adjust UVs so artwork flows naturally along Z
    const uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      const u = uv.getX(i);
      const v = uv.getY(i);
      uv.setXY(i, u * 0.35, v);
    }
    return geo;
  }, [tapeWidth, outerR]);

  useEffect(() => () => tailGeo.dispose(), [tailGeo]);

  useFrame((_, delta) => {
    if (autoRotate && groupRef.current) {
      groupRef.current.rotation.y += Math.min(delta, 0.05) * 0.32;
    }
  });

  const roughness = tape.paper ? 0.84 : tape.transparent ? 0.14 : 0.24;
  const clearcoat = tape.paper ? 0 : tape.transparent ? 0.85 : 0.55;

  return (
    <group ref={groupRef} rotation={[0.12, -0.58, 0]} position={[0, 0.02, -0.22]}>
      {/* Outer tape roll rotated so its axis is along X (standing upright on the floor) */}
      <group rotation={[0, 0, Math.PI / 2]}>
        {/* Outer printed surface */}
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[outerR, outerR, tapeWidth, 72, 1, true]} />
          <meshPhysicalMaterial
            map={outerTex}
            roughness={roughness}
            metalness={0.02}
            clearcoat={clearcoat}
            clearcoatRoughness={0.18}
            transparent={Boolean(tape.transparent)}
            opacity={tape.transparent ? 0.82 : 1}
          />
        </mesh>

        {/* Hollow kraft cardboard core */}
        <mesh receiveShadow>
          <cylinderGeometry args={[innerR, innerR, tapeWidth + 0.004, 56, 1, true]} />
          <meshStandardMaterial map={coreTex} roughness={0.92} side={THREE.DoubleSide} />
        </mesh>

        {/* Core thickness inner lip */}
        <mesh>
          <cylinderGeometry args={[innerR - 0.045, innerR - 0.045, tapeWidth, 56, 1, true]} />
          <meshStandardMaterial color="#8c6742" roughness={0.95} side={THREE.BackSide} />
        </mesh>

        {/* Concentric wound-layer end faces (+Y and -Y in cylinder local space) */}
        <mesh position={[0, tapeWidth / 2, 0]} rotation={[-Math.PI / 2, 0, 0]} castShadow receiveShadow>
          <ringGeometry args={[innerR - 0.045, outerR, 72]} />
          <meshStandardMaterial map={sideTex} roughness={tape.paper ? 0.88 : 0.35} />
        </mesh>
        <mesh position={[0, -tapeWidth / 2, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
          <ringGeometry args={[innerR - 0.045, outerR, 72]} />
          <meshStandardMaterial map={sideTex} roughness={tape.paper ? 0.88 : 0.35} />
        </mesh>
      </group>

      {/* Partially unwound tape strip extending forward */}
      <mesh geometry={tailGeo} position={[0, 0.02, 0.1]} castShadow receiveShadow>
        <meshPhysicalMaterial
          map={outerTex}
          roughness={roughness}
          clearcoat={clearcoat}
          clearcoatRoughness={0.2}
          side={THREE.DoubleSide}
          transparent={Boolean(tape.transparent)}
          opacity={tape.transparent ? 0.8 : 1}
        />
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

export function TapeRoll3D({ config, loadedLogo, onCanvasReady, compact }: Props) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const [autoRotate, setAutoRotate] = useState(() =>
    typeof window !== "undefined" ? !window.matchMedia("(prefers-reduced-motion: reduce)").matches : true,
  );
  const [contextLost, setContextLost] = useState(false);

  const resetCamera = () => {
    controlsRef.current?.reset();
  };

  if (contextLost) {
    return (
      <div className="flex h-full min-h-[280px] flex-col items-center justify-center gap-3 bg-paper p-6 text-center text-sm text-muted">
        <p>3D preview paused to free device memory.</p>
        <button type="button" onClick={() => setContextLost(false)} className="btn btn-outline btn-sm">
          Reload 3D view
        </button>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full select-none bg-[#F3F1EC]" aria-label="Interactive 3D tape roll preview">
      <Canvas
        shadows
        dpr={[1, 1.75]}
        camera={{ position: [3.25, 1.8, 4.35], fov: compact ? 38 : 35 }}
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
        <hemisphereLight args={["#ffffff", "#d9d2c5", 0.55]} />
        <directionalLight
          position={[4, 6, 4]}
          intensity={1.25}
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-bias={-0.0004}
        />
        <directionalLight position={[-4, 3, -3]} intensity={0.45} color="#eef3ff" />

        <TapeRollMesh config={config} loadedLogo={loadedLogo} autoRotate={autoRotate} />

        <ContactShadows position={[0, -1.08, 0]} opacity={0.34} scale={8} blur={2.2} far={3} />
        <OrbitControls
          ref={controlsRef}
          enablePan={false}
          minDistance={2.8}
          maxDistance={6.8}
          minPolarAngle={0.35}
          maxPolarAngle={Math.PI / 2 - 0.05}
          dampingFactor={0.08}
          enableDamping
        />
        <CanvasRegistrar onReady={onCanvasReady} />
      </Canvas>

      {/* Subtle 3D controls */}
      <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between gap-2">
        <span className="rounded bg-white/85 px-2.5 py-1 text-xs font-medium text-muted backdrop-blur-sm">
          Drag to rotate · Pinch to zoom
        </span>
        <div className="pointer-events-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setAutoRotate((v) => !v)}
            className="flex h-9 w-9 items-center justify-center rounded-md border border-line bg-white/90 text-navy-deep shadow-xs hover:bg-white"
            aria-label={autoRotate ? "Pause rotation" : "Resume rotation"}
            title={autoRotate ? "Pause rotation" : "Resume rotation"}
          >
            {autoRotate ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={resetCamera}
            className="flex h-9 w-9 items-center justify-center rounded-md border border-line bg-white/90 text-navy-deep shadow-xs hover:bg-white"
            aria-label="Reset camera view"
            title="Reset view"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
