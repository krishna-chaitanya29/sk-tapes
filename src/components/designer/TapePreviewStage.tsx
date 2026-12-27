"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Box, Disc3, Minus } from "lucide-react";
import type { DesignConfig, PreviewMode } from "@/features/tape-designer/config";
import { drawFlatStripPreview, type LoadedLogo } from "@/features/tape-designer/render";
import { isWebGLAvailable, WebGLBoundary } from "@/components/shared/WebGLBoundary";

const TapeRoll3D = dynamic(
  () => import("@/components/three/TapeRoll3D").then((m) => m.TapeRoll3D),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-paper text-sm font-medium text-muted">
        Loading 3D tape roll…
      </div>
    ),
  },
);

const PackagingBox3D = dynamic(
  () => import("@/components/three/PackagingBox3D").then((m) => m.PackagingBox3D),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-paper text-sm font-medium text-muted">
        Loading 3D shipping carton…
      </div>
    ),
  },
);

interface Props {
  config: DesignConfig;
  loadedLogo: LoadedLogo | null;
  mode: PreviewMode;
  onModeChange: (mode: PreviewMode) => void;
  onActiveCanvas?: (canvas: HTMLCanvasElement | null) => void;
  compact?: boolean;
  heightClass?: string;
}

function FlatStripCanvas({
  config,
  loadedLogo,
  onReady,
}: {
  config: DesignConfig;
  loadedLogo: LoadedLogo | null;
  onReady?: (c: HTMLCanvasElement | null) => void;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    drawFlatStripPreview(c, config, loadedLogo);
    onReady?.(c);
  }, [config, loadedLogo, onReady]);

  return (
    <canvas
      ref={ref}
      width={1200}
      height={840}
      className="h-full w-full object-contain bg-paper"
      aria-label="Flat printed packaging tape strip preview"
    />
  );
}

const MODES: { id: PreviewMode; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "strip", label: "Strip", icon: Minus },
  { id: "roll", label: "3D Roll", icon: Disc3 },
  { id: "box", label: "3D Box", icon: Box },
];

export function TapePreviewStage({
  config,
  loadedLogo,
  mode,
  onModeChange,
  onActiveCanvas,
  compact = false,
  heightClass = "aspect-[16/10] sm:aspect-[16/9]",
}: Props) {
  const [webglOk] = useState(() =>
    typeof window === "undefined" ? true : isWebGLAvailable(),
  );

  const fallback2D = (
    <div className="relative h-full w-full">
      <FlatStripCanvas config={config} loadedLogo={loadedLogo} onReady={onActiveCanvas} />
      {mode !== "strip" && (
        <div className="absolute bottom-3 left-3 rounded bg-white/90 px-2.5 py-1 text-xs font-medium text-muted">
          2D preview active (WebGL unavailable on this device)
        </div>
      )}
    </div>
  );

  return (
    <div className="flex flex-col gap-3">
      <div
        className={`relative w-full overflow-hidden rounded-lg border border-line bg-paper ${heightClass}`}
      >
        {mode === "strip" || !webglOk ? (
          fallback2D
        ) : mode === "roll" ? (
          <WebGLBoundary fallback={fallback2D}>
            <TapeRoll3D
              config={config}
              loadedLogo={loadedLogo}
              onCanvasReady={onActiveCanvas}
              compact={compact}
            />
          </WebGLBoundary>
        ) : (
          <WebGLBoundary fallback={fallback2D}>
            <PackagingBox3D
              config={config}
              loadedLogo={loadedLogo}
              onCanvasReady={onActiveCanvas}
              compact={compact}
            />
          </WebGLBoundary>
        )}
      </div>

      {/* Mode Switcher */}
      <div
        className="grid grid-cols-3 gap-1.5 rounded-lg border border-line bg-white p-1"
        role="tablist"
        aria-label="Preview view mode"
      >
        {MODES.map((m) => {
          const Icon = m.icon;
          const active = mode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onModeChange(m.id)}
              className={`flex min-h-[44px] items-center justify-center gap-2 rounded-md px-3 text-sm font-bold transition-colors ${
                active
                  ? "bg-navy-deep text-white shadow-xs"
                  : "text-navy-deep/75 hover:bg-soft hover:text-navy-deep"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{m.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
