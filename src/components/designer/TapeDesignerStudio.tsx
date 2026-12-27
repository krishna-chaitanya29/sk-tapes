"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Copy,
  Download,
  RotateCcw,
  Sliders,
  Trash2,
  Undo2,
  Upload,
  X,
} from "lucide-react";
import {
  INK_COLOURS,
  MATERIALS,
  NOT_SURE,
  QUANTITY_PRESETS,
  ROLL_LENGTHS_M,
  TAPE_COLOURS,
  WIDTHS_MM,
  inkById,
  printContrast,
  tapeColourById,
} from "@/config/tape";
import {
  TAGLINE_MAX,
  TEXT_MAX,
  configToSearchParams,
  type Align,
  type Combo,
  type Orientation,
  type RepeatStyle,
} from "@/features/tape-designer/config";
import { exportDesignPng } from "@/features/tape-designer/render";
import { useTapeDesigner } from "@/features/tape-designer/useTapeDesigner";
import { TapePreviewStage } from "./TapePreviewStage";
import { WhatsAppButton } from "@/components/whatsapp/WhatsAppAction";
import { ShareButton } from "@/components/shared/ShareButton";
import { useMobileBar } from "@/components/layout/MobileBarContext";
import { messages } from "@/lib/whatsapp";
import { track } from "@/lib/analytics";
import type { BusinessInfo } from "@/types/content";

type PanelTab = "brand" | "colours" | "specs" | "layout";

export function TapeDesignerStudio({ business }: { business: BusinessInfo }) {
  const {
    config,
    logoAsset,
    loadedLogo,
    mode,
    setMode,
    uploading,
    uploadError,
    canUndo,
    updateConfig,
    updateLayout,
    undo,
    reset,
    clearAll,
    uploadLogo,
    removeLogo,
  } = useTapeDesigner();

  const [tab, setTab] = useState<PanelTab>("brand");
  const [dragActive, setDragActive] = useState(false);
  const [downloadMsg, setDownloadMsg] = useState<string | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const activeCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Hide global mobile sticky bar so designer's own bottom bar has full space
  useMobileBar({ hidden: true });

  const selectedTape = tapeColourById(config.tapeColour) ?? TAPE_COLOURS[0];
  const selectedInk = inkById(config.printColour) ?? INK_COLOURS[0];
  const contrast = printContrast(selectedTape, selectedInk);

  const shareUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/design?${configToSearchParams(config).toString()}`
      : undefined;

  const waMessage = messages.design({
    tapeType: config.material,
    tapeColour: selectedTape.name,
    printColour:
      logoAsset && config.logoMode === "original" ? "Original logo colours" : selectedInk.name,
    width: config.widthMm === NOT_SURE ? "Not sure (need advice)" : `${config.widthMm} mm`,
    length: config.lengthM === NOT_SURE ? "Not sure (need advice)" : `${config.lengthM} m`,
    quantity: config.quantity || undefined,
    hasLogo: Boolean(logoAsset),
    url: shareUrl,
  });

  const handleFile = (files: FileList | null) => {
    const f = files?.[0];
    if (f) void uploadLogo(f);
  };

  const handleDownload = () => {
    try {
      const dataUrl = exportDesignPng(config, loadedLogo, activeCanvasRef.current);
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = `sk-tapes-preview-${selectedTape.id}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      track("design_downloaded", { preview_mode: mode });
      setDownloadMsg("Preview downloaded as PNG.");
      setTimeout(() => setDownloadMsg(null), 3200);
    } catch {
      setDownloadMsg("Couldn't export preview on this browser. Try taking a screenshot instead.");
      setTimeout(() => setDownloadMsg(null), 4000);
    }
  };

  const copySummary = async () => {
    try {
      await navigator.clipboard.writeText(waMessage);
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2200);
    } catch {
      /* clipboard blocked */
    }
  };

  return (
    <div className="min-h-[calc(100dvh-64px)] bg-warm pb-28 lg:pb-14">
      {/* Compact studio top bar */}
      <div className="border-b border-line bg-white">
        <div className="container-x flex flex-wrap items-center justify-between gap-2 py-3">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-line text-navy-deep hover:bg-soft"
              aria-label="Back to homepage"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div>
              <h1 className="text-base font-extrabold text-navy-deep sm:text-lg">
                Design Your Tape
              </h1>
              <p className="text-xs text-muted">
                Preview your logo on tape &amp; box — processed privately in your browser
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={undo}
              disabled={!canUndo}
              className="btn btn-ghost btn-sm px-2.5"
              title="Undo last change"
            >
              <Undo2 className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Undo</span>
            </button>
            <button
              type="button"
              onClick={reset}
              className="btn btn-ghost btn-sm px-2.5"
              title="Reset layout and colours"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Reset</span>
            </button>
            <ShareButton
              title="My SK Tapes custom tape preview"
              text="Check out this custom printed packaging tape configuration on SK Tapes"
              url={shareUrl}
              label="Share"
              className="btn btn-outline btn-sm px-3"
            />
          </div>
        </div>
      </div>

      {/* Main studio workspace */}
      <div className="container-x mt-4 lg:mt-6">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
          {/* Left: Sticky Live Preview */}
          <div className="lg:sticky lg:top-20 lg:col-span-7">
            <TapePreviewStage
              config={config}
              loadedLogo={loadedLogo}
              mode={mode}
              onModeChange={setMode}
              onActiveCanvas={(c) => {
                activeCanvasRef.current = c;
              }}
              heightClass="aspect-[4/3] sm:aspect-[16/10] lg:aspect-[4/3]"
            />

            {/* Disclaimer & desktop action bar */}
            <p className="mt-3 text-xs leading-relaxed text-muted">
              Preview for illustration. Final colours, dimensions and artwork will be confirmed before printing.
            </p>

            {downloadMsg && (
              <div
                role="status"
                className="mt-2.5 rounded-md border border-success/30 bg-success/10 px-3.5 py-2 text-xs font-semibold text-success"
              >
                {downloadMsg}
              </div>
            )}

            <div className="mt-4 hidden items-center gap-2.5 lg:flex">
              <WhatsAppButton
                business={business}
                message={waMessage}
                label="Get Quote on WhatsApp"
                className="btn btn-whatsapp flex-1"
                placement="designer_desktop"
                showPreviewModal={Boolean(logoAsset)}
                hasLogo={Boolean(logoAsset)}
                onDownloadPreview={handleDownload}
              />
              <button type="button" onClick={handleDownload} className="btn btn-dark">
                <Download className="h-4 w-4" aria-hidden="true" />
                Download PNG
              </button>
              <button type="button" onClick={copySummary} className="btn btn-outline">
                {copiedSummary ? <Check className="h-4 w-4 text-success" /> : <Copy className="h-4 w-4" />}
                {copiedSummary ? "Copied" : "Copy"}
              </button>
            </div>
          </div>

          {/* Right: Organised Customisation Panel */}
          <div className="card p-4 sm:p-5 lg:col-span-5">
            {/* Step tabs */}
            <div
              className="grid grid-cols-4 gap-1 rounded-lg bg-soft p-1"
              role="tablist"
              aria-label="Customisation sections"
            >
              {(
                [
                  ["brand", "1. Brand"],
                  ["colours", "2. Colours"],
                  ["specs", "3. Size"],
                  ["layout", "4. Layout"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={tab === id}
                  onClick={() => setTab(id)}
                  className={`min-h-[42px] whitespace-nowrap rounded-md px-1.5 text-[11px] font-bold transition-colors sm:px-2 sm:text-sm ${
                    tab === id
                      ? "bg-white text-navy-deep shadow-xs"
                      : "text-muted hover:text-navy-deep"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="mt-5 space-y-5">
              {/* TAB 1: BRAND & LOGO */}
              {tab === "brand" && (
                <>
                  <div>
                    <label htmlFor="brand-name" className="field-label">
                      Company or brand name
                    </label>
                    <input
                      id="brand-name"
                      type="text"
                      maxLength={TEXT_MAX}
                      value={config.text}
                      onChange={(e) => updateConfig({ text: e.target.value })}
                      placeholder="e.g. NORTHLEAF STUDIO"
                      className="field"
                    />
                    <div className="mt-1 flex justify-between text-xs text-muted">
                      <span>No logo file? Type your name to preview text-only tape.</span>
                      <span>
                        {config.text.length}/{TEXT_MAX}
                      </span>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="brand-tagline" className="field-label">
                      Short tagline or website <span className="font-normal text-muted">(optional)</span>
                    </label>
                    <input
                      id="brand-tagline"
                      type="text"
                      maxLength={TAGLINE_MAX}
                      value={config.tagline}
                      onChange={(e) => updateConfig({ tagline: e.target.value })}
                      placeholder="e.g. www.yourbrand.in · Handle with care"
                      className="field"
                    />
                  </div>

                  <div>
                    <span className="field-label">Upload your logo</span>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/svg+xml"
                      onChange={(e) => handleFile(e.target.files)}
                      className="sr-only"
                      id="logo-upload-input"
                    />

                    {!logoAsset ? (
                      <div
                        onDragOver={(e) => {
                          e.preventDefault();
                          setDragActive(true);
                        }}
                        onDragLeave={() => setDragActive(false)}
                        onDrop={(e) => {
                          e.preventDefault();
                          setDragActive(false);
                          handleFile(e.dataTransfer.files);
                        }}
                        className={`flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-5 text-center transition-colors ${
                          dragActive ? "border-accent bg-accent-soft/40" : "border-line bg-warm"
                        }`}
                      >
                        <Upload className="h-6 w-6 text-navy-deep" aria-hidden="true" />
                        <p className="mt-2 text-sm font-semibold text-navy-deep">
                          {uploading ? "Processing logo…" : "Choose a logo or drop it here"}
                        </p>
                        <p className="mt-1 text-xs text-muted">
                          PNG, JPG, WebP or SVG · Max 10 MB · Stays on your device
                        </p>
                        <button
                          type="button"
                          disabled={uploading}
                          onClick={() => fileInputRef.current?.click()}
                          className="btn btn-outline btn-sm mt-3.5"
                        >
                          Select logo file
                        </button>
                      </div>
                    ) : (
                      <div className="rounded-lg border border-line bg-warm p-3.5">
                        <div className="flex items-center gap-3">
                          <div className="checker flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded border border-line p-1">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={logoAsset.dataUrl}
                              alt="Uploaded logo"
                              className="max-h-full max-w-full object-contain"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-bold text-navy-deep">
                              {logoAsset.name}
                            </p>
                            <p className="text-xs text-muted">
                              {logoAsset.width} × {logoAsset.height} px · Local preview only
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={removeLogo}
                            className="flex h-10 w-10 items-center justify-center rounded-md text-muted hover:bg-white hover:text-danger"
                            aria-label="Remove logo"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="mt-3 flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="btn btn-outline btn-sm"
                          >
                            Replace logo
                          </button>
                          <button
                            type="button"
                            onClick={() => updateConfig({ removeWhite: !config.removeWhite })}
                            aria-pressed={config.removeWhite}
                            className="chip"
                          >
                            {config.removeWhite ? "White bg removed" : "Remove white background"}
                          </button>
                        </div>

                        {logoAsset.lowRes && (
                          <div className="mt-3 flex items-start gap-2 rounded-md border border-accent/35 bg-accent-soft/50 p-2.5 text-xs text-navy-deep">
                            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-accent-ink" />
                            <span>
                              This image looks low-resolution. It works for previewing, and we&apos;ll request a higher-resolution or vector file before printing.
                            </span>
                          </div>
                        )}
                      </div>
                    )}

                    {uploadError && (
                      <div
                        role="alert"
                        className="mt-2.5 flex items-start gap-2 rounded-md border border-danger/30 bg-danger/5 p-3 text-xs font-medium text-danger"
                      >
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>{uploadError}</span>
                      </div>
                    )}
                  </div>

                  {/* Quick presets for first-time visitors */}
                  <div className="border-t border-line pt-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                      Try a quick style
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {[
                        { label: "Clean White", tape: "white", ink: "navy" },
                        { label: "Clear Modern", tape: "transparent", ink: "red" },
                        { label: "Bold Black", tape: "black", ink: "white" },
                        { label: "Natural Kraft", tape: "kraft-paper", ink: "green" },
                      ].map((p) => (
                        <button
                          key={p.label}
                          type="button"
                          onClick={() =>
                            updateConfig({
                              tapeColour: p.tape,
                              printColour: p.ink,
                              material: p.tape === "kraft-paper" ? "Paper tape" : "BOPP film",
                            })
                          }
                          className="chip min-h-[38px] text-xs"
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {/* TAB 2: COLOURS */}
              {tab === "colours" && (
                <>
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="field-label mb-0">Tape background colour</span>
                      <span className="text-xs font-bold text-navy-deep">{selectedTape.name}</span>
                    </div>
                    <div
                      className="mt-2.5 grid grid-cols-3 gap-2 sm:grid-cols-4"
                      role="radiogroup"
                      aria-label="Tape background colour"
                    >
                      {TAPE_COLOURS.map((c) => {
                        const active = config.tapeColour === c.id;
                        return (
                          <button
                            key={c.id}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() =>
                              updateConfig({
                                tapeColour: c.id,
                                material: c.paper ? "Paper tape" : "BOPP film",
                              })
                            }
                            className={`flex min-h-[48px] flex-col items-center justify-center gap-1.5 rounded-md border p-2 text-xs font-semibold transition-all ${
                              active
                                ? "border-navy-deep bg-navy-deep text-white ring-2 ring-navy-deep/20"
                                : "border-line bg-white text-navy-deep hover:border-navy-deep/40"
                            }`}
                          >
                            <span
                              className={`h-5 w-9 rounded-xs border border-black/15 ${
                                c.transparent ? "checker" : ""
                              }`}
                              style={c.transparent ? undefined : { backgroundColor: c.hex }}
                              aria-hidden="true"
                            />
                            <span className="truncate">{c.name}</span>
                          </button>
                        );
                      })}
                    </div>
                    <p className="mt-2 text-xs text-muted">
                      Need a specific Pantone or custom brand colour? Mention it in your WhatsApp quote.
                    </p>
                  </div>

                  {logoAsset && (
                    <div>
                      <span className="field-label">Logo colour mode</span>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => updateConfig({ logoMode: "original" })}
                          aria-pressed={config.logoMode === "original"}
                          className="chip justify-center"
                        >
                          Original logo colours
                        </button>
                        <button
                          type="button"
                          onClick={() => updateConfig({ logoMode: "mono" })}
                          aria-pressed={config.logoMode === "mono"}
                          className="chip justify-center"
                        >
                          Single print colour
                        </button>
                      </div>
                    </div>
                  )}

                  <div>
                    <div className="flex items-center justify-between">
                      <span className="field-label mb-0">Print ink colour</span>
                      <span className="text-xs font-bold text-navy-deep">{selectedInk.name}</span>
                    </div>
                    <div
                      className="mt-2.5 grid grid-cols-4 gap-2"
                      role="radiogroup"
                      aria-label="Print ink colour"
                    >
                      {INK_COLOURS.map((ink) => {
                        const active = config.printColour === ink.id;
                        const suggested = selectedTape.suggestedInks.includes(ink.id);
                        return (
                          <button
                            key={ink.id}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => updateConfig({ printColour: ink.id })}
                            className={`flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-md border p-2 text-xs font-semibold transition-all ${
                              active
                                ? "border-navy-deep bg-navy-deep text-white"
                                : "border-line bg-white text-navy-deep hover:border-navy-deep/40"
                            }`}
                          >
                            <span
                              className="h-4 w-4 rounded-full border border-black/20"
                              style={{ backgroundColor: ink.hex }}
                              aria-hidden="true"
                            />
                            <span>{ink.name}</span>
                            {suggested && !active && (
                              <span className="text-[10px] font-medium text-muted">Popular</span>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {contrast.level !== "good" && (
                      <div
                        role="status"
                        className="mt-3 flex items-start gap-2 rounded-md border border-accent/40 bg-accent-soft/50 p-3 text-xs text-navy-deep"
                      >
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-accent-ink" />
                        <span>
                          <strong>Low print contrast:</strong> {selectedInk.name} print on{" "}
                          {selectedTape.name.toLowerCase()} tape may be hard to read on cartons.{" "}
                          {selectedTape.suggestedInks[0] && (
                            <button
                              type="button"
                              onClick={() =>
                                updateConfig({ printColour: selectedTape.suggestedInks[0] })
                              }
                              className="font-bold text-accent-ink underline"
                            >
                              Try {inkById(selectedTape.suggestedInks[0])?.name} instead
                            </button>
                          )}
                        </span>
                      </div>
                    )}
                  </div>
                </>
              )}

              {/* TAB 3: SIZE & SPECS */}
              {tab === "specs" && (
                <>
                  <div>
                    <span className="field-label">Tape width</span>
                    <div className="flex flex-wrap gap-2">
                      {WIDTHS_MM.map((w) => (
                        <button
                          key={w}
                          type="button"
                          aria-pressed={config.widthMm === w}
                          onClick={() => updateConfig({ widthMm: w })}
                          className="chip"
                        >
                          {w} mm {w === 48 && <span className="text-xs opacity-70">(standard)</span>}
                        </button>
                      ))}
                      <button
                        type="button"
                        aria-pressed={config.widthMm === NOT_SURE}
                        onClick={() => updateConfig({ widthMm: NOT_SURE })}
                        className="chip"
                      >
                        I&apos;m not sure
                      </button>
                    </div>
                  </div>

                  <div>
                    <span className="field-label">Roll length</span>
                    <div className="flex flex-wrap gap-2">
                      {ROLL_LENGTHS_M.map((l) => (
                        <button
                          key={l}
                          type="button"
                          aria-pressed={config.lengthM === l}
                          onClick={() => updateConfig({ lengthM: l })}
                          className="chip"
                        >
                          {l} m
                        </button>
                      ))}
                      <button
                        type="button"
                        aria-pressed={config.lengthM === NOT_SURE}
                        onClick={() => updateConfig({ lengthM: NOT_SURE })}
                        className="chip"
                      >
                        I&apos;m not sure
                      </button>
                    </div>
                  </div>

                  <div>
                    <span className="field-label">Material</span>
                    <div className="flex flex-wrap gap-2">
                      {MATERIALS.map((m) => (
                        <button
                          key={m}
                          type="button"
                          aria-pressed={config.material === m}
                          onClick={() => updateConfig({ material: m })}
                          className="chip"
                        >
                          {m}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="qty-input" className="field-label">
                      Estimated quantity <span className="font-normal text-muted">(optional)</span>
                    </label>
                    <div className="mb-2 flex flex-wrap gap-1.5">
                      {QUANTITY_PRESETS.map((q) => (
                        <button
                          key={q}
                          type="button"
                          aria-pressed={config.quantity === q}
                          onClick={() => updateConfig({ quantity: q })}
                          className="chip min-h-[38px] text-xs"
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                    <input
                      id="qty-input"
                      type="text"
                      value={config.quantity}
                      onChange={(e) => updateConfig({ quantity: e.target.value })}
                      placeholder="Or enter quantity, e.g. 2 boxes (MOQ)"
                      className="field"
                    />
                  </div>
                </>
              )}

              {/* TAB 4: LAYOUT */}
              {tab === "layout" && (
                <>
                  <div>
                    <span className="field-label">Logo &amp; text arrangement</span>
                    <div className="grid grid-cols-2 gap-2">
                      {(
                        [
                          ["logo-text", "Side by side"],
                          ["stacked", "Stacked"],
                          ["logo", "Logo only"],
                          ["text", "Text only"],
                        ] as [Combo, string][]
                      ).map(([id, label]) => (
                        <button
                          key={id}
                          type="button"
                          aria-pressed={config.layout.combo === id}
                          onClick={() => updateLayout({ combo: id })}
                          className="chip justify-center"
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-4">
                    {logoAsset && (
                      <div>
                        <div className="flex justify-between text-xs font-semibold text-navy-deep">
                          <label htmlFor="logo-scale">Logo size</label>
                          <span>{Math.round(config.layout.logoScale * 100)}%</span>
                        </div>
                        <input
                          id="logo-scale"
                          type="range"
                          min={0.4}
                          max={0.95}
                          step={0.05}
                          value={config.layout.logoScale}
                          onChange={(e) => updateLayout({ logoScale: Number(e.target.value) })}
                          className="mt-1.5 w-full accent-navy-deep"
                        />
                      </div>
                    )}

                    <div>
                      <div className="flex justify-between text-xs font-semibold text-navy-deep">
                        <label htmlFor="text-scale">Text size</label>
                        <span>{Math.round(config.layout.textScale * 100)}%</span>
                      </div>
                      <input
                        id="text-scale"
                        type="range"
                        min={0.6}
                        max={1.3}
                        step={0.05}
                        value={config.layout.textScale}
                        onChange={(e) => updateLayout({ textScale: Number(e.target.value) })}
                        className="mt-1.5 w-full accent-navy-deep"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-xs font-semibold text-navy-deep">
                        <label htmlFor="spacing-scale">Repeat spacing</label>
                        <span>{config.layout.spacing.toFixed(1)}×</span>
                      </div>
                      <input
                        id="spacing-scale"
                        type="range"
                        min={0.3}
                        max={2.2}
                        step={0.1}
                        value={config.layout.spacing}
                        onChange={(e) => updateLayout({ spacing: Number(e.target.value) })}
                        className="mt-1.5 w-full accent-navy-deep"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <span className="field-label">Pattern</span>
                      <div className="flex flex-col gap-1.5">
                        {(
                          [
                            ["single", "Single row"],
                            ["staggered", "Staggered"],
                          ] as [RepeatStyle, string][]
                        ).map(([id, label]) => (
                          <button
                            key={id}
                            type="button"
                            aria-pressed={config.layout.repeat === id}
                            onClick={() => updateLayout({ repeat: id })}
                            className="chip justify-center text-xs"
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <span className="field-label">Orientation</span>
                      <div className="flex flex-col gap-1.5">
                        {(
                          [
                            ["along", "Along tape"],
                            ["across", "Across tape"],
                          ] as [Orientation, string][]
                        ).map(([id, label]) => (
                          <button
                            key={id}
                            type="button"
                            aria-pressed={config.layout.orientation === id}
                            onClick={() => updateLayout({ orientation: id })}
                            className="chip justify-center text-xs"
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div>
                    <span className="field-label">Alignment</span>
                    <div className="grid grid-cols-3 gap-2">
                      {(
                        [
                          ["top", "Top"],
                          ["center", "Centre"],
                          ["bottom", "Bottom"],
                        ] as [Align, string][]
                      ).map(([id, label]) => (
                        <button
                          key={id}
                          type="button"
                          aria-pressed={config.layout.align === id}
                          onClick={() => updateLayout({ align: id })}
                          className="chip justify-center text-xs"
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="border-t border-line pt-4">
                    <button
                      type="button"
                      onClick={clearAll}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-danger"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete saved design &amp; logo from this browser
                    </button>
                  </div>
                </>
              )}
            </div>

            {/* Step forward helper */}
            <div className="mt-6 flex items-center justify-between border-t border-line pt-4 text-xs text-muted">
              <span className="inline-flex items-center gap-1.5">
                <Sliders className="h-3.5 w-3.5" />
                {selectedTape.name} · {config.widthMm === NOT_SURE ? "Width TBD" : `${config.widthMm} mm`}
              </span>
              {tab !== "layout" && (
                <button
                  type="button"
                  onClick={() =>
                    setTab(tab === "brand" ? "colours" : tab === "colours" ? "specs" : "layout")
                  }
                  className="font-bold text-navy-deep hover:underline"
                >
                  Next step →
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile fixed bottom bar: [Download Preview] [Get Quote] */}
      <div
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 px-3 pt-2.5 shadow-[0_-8px_24px_-12px_rgba(7,21,37,0.18)] backdrop-blur-md lg:hidden"
        style={{ paddingBottom: "max(10px, env(safe-area-inset-bottom))" }}
      >
        <div className="mx-auto flex max-w-lg items-center gap-2.5">
          <button
            type="button"
            onClick={handleDownload}
            className="btn btn-outline shrink-0 px-3.5"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Download</span>
          </button>
          <div className="flex-1">
            <WhatsAppButton
              business={business}
              message={waMessage}
              label="Get Quote"
              className="btn btn-whatsapp w-full"
              placement="designer_mobile_bar"
              showPreviewModal={Boolean(logoAsset)}
              hasLogo={Boolean(logoAsset)}
              onDownloadPreview={handleDownload}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
