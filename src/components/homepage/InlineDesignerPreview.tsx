"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { ArrowRight, Upload, X } from "lucide-react";
import { INK_COLOURS, TAPE_COLOURS, inkById, tapeColourById } from "@/config/tape";
import { TEXT_MAX } from "@/features/tape-designer/config";
import { useTapeDesigner } from "@/features/tape-designer/useTapeDesigner";
import { TapePreviewStage } from "@/components/designer/TapePreviewStage";

const HOME_TAPE_IDS = ["white", "brown", "transparent", "navy", "black", "orange"];
const HOME_INK_IDS = ["navy", "black", "white", "red", "blue", "orange"];

export function InlineDesignerPreview() {
  const {
    config,
    logoAsset,
    loadedLogo,
    mode,
    setMode,
    uploading,
    uploadError,
    updateConfig,
    uploadLogo,
    removeLogo,
  } = useTapeDesigner();

  const fileRef = useRef<HTMLInputElement>(null);
  const selectedTape = tapeColourById(config.tapeColour) ?? TAPE_COLOURS[0];
  const selectedInk = inkById(config.printColour) ?? INK_COLOURS[0];

  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
      {/* Live preview */}
      <div className="lg:col-span-7">
        <TapePreviewStage
          config={config}
          loadedLogo={loadedLogo}
          mode={mode}
          onModeChange={setMode}
          compact
          heightClass="aspect-[4/3] sm:aspect-[16/10]"
        />
      </div>

      {/* Streamlined controls (Hick's law: only the 4 essential choices on homepage) */}
      <div className="card p-5 sm:p-6 lg:col-span-5">
        <div className="space-y-4">
          <div>
            <label htmlFor="home-brand-name" className="field-label">
              Your business name
            </label>
            <input
              id="home-brand-name"
              type="text"
              maxLength={TEXT_MAX}
              value={config.text}
              onChange={(e) => updateConfig({ text: e.target.value })}
              placeholder="Type your brand name…"
              className="field"
            />
          </div>

          <div>
            <span className="field-label">Or add your logo</span>
            <input
              ref={fileRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/svg+xml"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void uploadLogo(f);
              }}
              className="sr-only"
            />
            {!logoAsset ? (
              <button
                type="button"
                disabled={uploading}
                onClick={() => fileRef.current?.click()}
                className="btn btn-outline w-full justify-center"
              >
                <Upload className="h-4 w-4" aria-hidden="true" />
                <span>{uploading ? "Processing…" : "Upload Logo (PNG, JPG, SVG)"}</span>
              </button>
            ) : (
              <div className="flex items-center justify-between gap-2 rounded-md border border-line bg-warm px-3 py-2">
                <span className="truncate text-sm font-semibold text-navy-deep">
                  {logoAsset.name}
                </span>
                <button
                  type="button"
                  onClick={removeLogo}
                  className="flex h-8 w-8 items-center justify-center rounded text-muted hover:bg-white hover:text-danger"
                  aria-label="Remove logo"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}
            {uploadError && <p className="mt-1.5 text-xs font-medium text-danger">{uploadError}</p>}
          </div>

          <div>
            <div className="flex items-center justify-between">
              <span className="field-label mb-0">Tape colour</span>
              <span className="text-xs font-semibold text-muted">{selectedTape.name}</span>
            </div>
            <div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-label="Tape colour">
              {HOME_TAPE_IDS.map((id) => {
                const c = tapeColourById(id)!;
                const active = config.tapeColour === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    aria-label={c.name}
                    onClick={() => updateConfig({ tapeColour: id })}
                    className={`flex h-10 w-10 items-center justify-center rounded-md border transition-transform ${
                      active
                        ? "scale-105 border-navy-deep ring-2 ring-navy-deep ring-offset-2"
                        : "border-black/15 hover:scale-105"
                    } ${c.transparent ? "checker" : ""}`}
                    style={c.transparent ? undefined : { backgroundColor: c.hex }}
                  />
                );
              })}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <span className="field-label mb-0">Print colour</span>
              <span className="text-xs font-semibold text-muted">{selectedInk.name}</span>
            </div>
            <div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-label="Print colour">
              {HOME_INK_IDS.map((id) => {
                const ink = inkById(id)!;
                const active = config.printColour === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    aria-label={ink.name}
                    onClick={() => updateConfig({ printColour: id })}
                    className={`h-9 w-9 rounded-full border transition-transform ${
                      active
                        ? "scale-110 border-navy-deep ring-2 ring-navy-deep ring-offset-2"
                        : "border-black/20 hover:scale-105"
                    }`}
                    style={{ backgroundColor: ink.hex }}
                  />
                );
              })}
            </div>
          </div>

          <div className="pt-1">
            <Link href="/design" className="btn btn-dark w-full">
              <span>Open Full Design Studio</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <p className="mt-2 text-center text-xs text-muted">
              Your brand name, logo &amp; colours carry over automatically.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
