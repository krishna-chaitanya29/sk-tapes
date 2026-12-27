"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { INK_COLOURS, TAPE_COLOURS, inkById, tapeColourById } from "@/config/tape";
import { DEFAULT_CONFIG } from "@/features/tape-designer/config";
import { drawFlatStripPreview } from "@/features/tape-designer/render";

export function ColourExplorer() {
  const [tapeId, setTapeId] = useState("white");
  const [inkId, setInkId] = useState("navy");
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const tape = tapeColourById(tapeId) ?? TAPE_COLOURS[0];
  const ink = inkById(inkId) ?? INK_COLOURS[0];

  const handleTapeSelect = (id: string) => {
    setTapeId(id);
    const nextTape = tapeColourById(id);
    if (nextTape && !nextTape.suggestedInks.includes(inkId) && nextTape.suggestedInks[0]) {
      setInkId(nextTape.suggestedInks[0]);
    }
  };

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    drawFlatStripPreview(
      c,
      {
        ...DEFAULT_CONFIG,
        text: "SK TAPES",
        tapeColour: tapeId,
        printColour: inkId,
        material: tape.paper ? "Paper tape" : "BOPP film",
      },
      null,
    );
  }, [tapeId, inkId, tape.paper]);

  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
      {/* Live realistic tape strip visual */}
      <div className="lg:col-span-7">
        <div className="overflow-hidden rounded-xl border border-line bg-paper shadow-soft">
          <canvas
            ref={canvasRef}
            width={1120}
            height={560}
            className="aspect-[2/1] w-full object-cover"
            aria-label={`${tape.name} packaging tape printed in ${ink.name}`}
          />
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-white px-4 py-3 text-sm">
            <div className="flex items-center gap-2.5">
              <span
                className={`h-5 w-5 rounded-xs border border-black/15 ${tape.transparent ? "checker" : ""}`}
                style={tape.transparent ? undefined : { backgroundColor: tape.hex }}
                aria-hidden="true"
              />
              <span className="font-bold text-navy-deep">{tape.name} tape</span>
              <span className="text-muted">·</span>
              <span className="text-muted">{ink.name} print</span>
            </div>
            <Link
              href={`/design?tape=${tapeId}&ink=${inkId}`}
              className="inline-flex items-center gap-1 text-xs font-bold text-accent-ink hover:underline"
            >
              Try your logo on this <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Swatch selector */}
      <div className="space-y-5 lg:col-span-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-muted">
            1. Select tape colour
          </p>
          <div className="mt-2.5 grid grid-cols-3 gap-2 sm:grid-cols-4" role="radiogroup" aria-label="Tape background colours">
            {TAPE_COLOURS.map((c) => {
              const active = c.id === tapeId;
              return (
                <button
                  key={c.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => handleTapeSelect(c.id)}
                  className={`flex min-h-[48px] flex-col items-center justify-center gap-1.5 rounded-md border p-2 text-xs font-semibold transition-all ${
                    active
                      ? "border-navy-deep bg-navy-deep text-white shadow-xs"
                      : "border-line bg-white text-navy-deep hover:border-navy-deep/40"
                  }`}
                >
                  <span
                    className={`h-4 w-8 rounded-xs border border-black/15 ${c.transparent ? "checker" : ""}`}
                    style={c.transparent ? undefined : { backgroundColor: c.hex }}
                    aria-hidden="true"
                  />
                  <span className="truncate">{c.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-muted">
            2. Recommended print inks for {tape.name.toLowerCase()}
          </p>
          <div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-label="Compatible ink colours">
            {tape.suggestedInks.map((id) => {
              const c = inkById(id);
              if (!c) return null;
              const active = c.id === inkId;
              return (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setInkId(id)}
                  className="chip"
                >
                  <span
                    className="h-3.5 w-3.5 rounded-full border border-black/20"
                    style={{ backgroundColor: c.hex }}
                    aria-hidden="true"
                  />
                  <span>{c.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        <p className="text-xs leading-relaxed text-muted">
          Looking for a specific brand shade? Share your Pantone code or sample on WhatsApp and we&apos;ll confirm custom colour options.
        </p>
      </div>
    </div>
  );
}
