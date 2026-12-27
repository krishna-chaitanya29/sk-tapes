"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  DEFAULT_CONFIG,
  configFromSearchParams,
  type DesignConfig,
  type DesignLayout,
  type LogoAsset,
  type PreviewMode,
} from "./config";
import {
  clearAllSavedDesign,
  loadSavedConfig,
  loadSavedLogo,
  saveConfig,
  saveLogo,
} from "./storage";
import { LogoError, processLogoFile } from "@/lib/image-processing/logo";
import type { LoadedLogo } from "./render";
import { track } from "@/lib/analytics";

export function useTapeDesigner(initialOverrides?: Partial<DesignConfig>) {
  const [config, setConfigState] = useState<DesignConfig>(DEFAULT_CONFIG);
  const [history, setHistory] = useState<DesignConfig[]>([]);
  const [logoAsset, setLogoAsset] = useState<LogoAsset | null>(null);
  const [loadedLogo, setLoadedLogo] = useState<LoadedLogo | null>(null);
  const [mode, setModeState] = useState<PreviewMode>("strip");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const startedRef = useRef(false);

  // Hydrate from sessionStorage + optional URL params + optional product preset
  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      const saved = loadSavedConfig();
      const sp = new URLSearchParams(window.location.search);
      const fromUrl = configFromSearchParams(sp, saved);
      let next = fromUrl ?? saved;
      if (initialOverrides) {
        next = {
          ...next,
          ...initialOverrides,
          layout: { ...next.layout, ...(initialOverrides.layout ?? {}) },
        };
      }
      setConfigState(next);
      const savedLogo = loadSavedLogo();
      if (savedLogo) setLogoAsset(savedLogo);
      setHydrated(true);
    });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Decode logo dataUrl into HTMLImageElement for Canvas / Three.js
  useEffect(() => {
    if (!logoAsset) return;
    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (!cancelled) setLoadedLogo({ img, asset: logoAsset });
    };
    img.onerror = () => {
      if (!cancelled) setLoadedLogo(null);
    };
    img.src = logoAsset.dataUrl;
    return () => {
      cancelled = true;
    };
  }, [logoAsset]);

  // Persist config to sessionStorage
  useEffect(() => {
    if (!hydrated) return;
    saveConfig(config);
  }, [config, hydrated]);

  const markStarted = useCallback(() => {
    if (!startedRef.current) {
      startedRef.current = true;
      track("designer_started");
    }
  }, []);

  const updateConfig = useCallback(
    (patch: Partial<DesignConfig>) => {
      markStarted();
      setConfigState((prev) => {
        setHistory((h) => [...h.slice(-19), prev]);
        return { ...prev, ...patch };
      });
      if (patch.tapeColour) track("tape_colour_changed", { colour: patch.tapeColour });
    },
    [markStarted],
  );

  const updateLayout = useCallback(
    (patch: Partial<DesignLayout>) => {
      markStarted();
      setConfigState((prev) => {
        setHistory((h) => [...h.slice(-19), prev]);
        return { ...prev, layout: { ...prev.layout, ...patch } };
      });
    },
    [markStarted],
  );

  const setMode = useCallback(
    (next: PreviewMode) => {
      markStarted();
      setModeState(next);
      track("preview_mode_changed", { preview_mode: next });
    },
    [markStarted],
  );

  const undo = useCallback(() => {
    setHistory((h) => {
      if (h.length === 0) return h;
      const previous = h[h.length - 1];
      setConfigState(previous);
      return h.slice(0, -1);
    });
  }, []);

  const reset = useCallback(() => {
    setHistory((h) => [...h.slice(-19), config]);
    setConfigState(DEFAULT_CONFIG);
  }, [config]);

  const clearAll = useCallback(() => {
    clearAllSavedDesign();
    setConfigState(DEFAULT_CONFIG);
    setLogoAsset(null);
    setLoadedLogo(null);
    setHistory([]);
    setUploadError(null);
  }, []);

  const uploadLogo = useCallback(
    async (file: File) => {
      markStarted();
      setUploading(true);
      setUploadError(null);
      try {
        const res = await processLogoFile(file);
        const asset: LogoAsset = {
          dataUrl: res.dataUrl,
          name: file.name,
          width: res.width,
          height: res.height,
          hasAlpha: res.hasAlpha,
          lowRes: res.lowRes,
        };
        setLogoAsset(asset);
        saveLogo(asset);
        // Automatically enable white background removal for opaque JPEGs if helpful
        setConfigState((prev) => ({
          ...prev,
          removeWhite: !res.hasAlpha,
          layout: {
            ...prev.layout,
            combo: prev.text.trim() ? "logo-text" : "logo",
          },
        }));
        track("logo_selected");
      } catch (err) {
        setUploadError(
          err instanceof LogoError
            ? err.message
            : "We couldn't load that image. Please try a PNG, JPG, WebP or SVG file.",
        );
      } finally {
        setUploading(false);
      }
    },
    [markStarted],
  );

  const removeLogo = useCallback(() => {
    setLogoAsset(null);
    setLoadedLogo(null);
    saveLogo(null);
    setUploadError(null);
    setConfigState((prev) => ({
      ...prev,
      layout: { ...prev.layout, combo: "text" },
    }));
  }, []);

  return {
    config,
    logoAsset,
    loadedLogo,
    mode,
    setMode,
    uploading,
    uploadError,
    canUndo: history.length > 0,
    updateConfig,
    updateLayout,
    undo,
    reset,
    clearAll,
    uploadLogo,
    removeLogo,
  };
}
