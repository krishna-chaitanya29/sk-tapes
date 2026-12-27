"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, MoveHorizontal } from "lucide-react";

/**
 * Draws the exact same isometric studio kraft carton in identical lighting,
 * perspective, background and contact shadow. Only the tape changes between
 * `branded = false` (plain clear tape) and `branded = true` (SK Tapes custom tape).
 */
function renderStudioBox(canvas: HTMLCanvasElement, branded: boolean) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);

  // Studio seamless warm backdrop
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#F5F3EE");
  bg.addColorStop(0.65, "#EFECE4");
  bg.addColorStop(1, "#E5E0D5");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle floor horizon
  const floorY = H * 0.68;
  const floorGrad = ctx.createLinearGradient(0, floorY, 0, H);
  floorGrad.addColorStop(0, "#E7E2D8");
  floorGrad.addColorStop(1, "#DDD7CB");
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, floorY, W, H - floorY);

  // Isometric box anchor points (identical for Before & After)
  const cx = W * 0.5;
  const cy = H * 0.54;
  const rx = W * 0.24; // right/left horizontal spread
  const ry = H * 0.145; // top-face vertical depth
  const bh = H * 0.34; // box vertical height

  const top = { x: cx, y: cy - ry * 1.95 };
  const right = { x: cx + rx, y: cy - ry * 0.95 };
  const front = { x: cx, y: cy + ry * 0.05 };
  const left = { x: cx - rx, y: cy - ry * 0.95 };
  const bottomFront = { x: front.x, y: front.y + bh };
  const bottomRight = { x: right.x, y: right.y + bh };
  const bottomLeft = { x: left.x, y: left.y + bh };

  // Soft studio contact shadow under box
  ctx.save();
  ctx.filter = "blur(18px)";
  ctx.fillStyle = "rgba(11, 31, 58, 0.22)";
  ctx.beginPath();
  ctx.moveTo(bottomLeft.x - 16, bottomLeft.y + 10);
  ctx.lineTo(bottomFront.x, bottomFront.y + 16);
  ctx.lineTo(bottomRight.x + 28, bottomRight.y + 8);
  ctx.lineTo(cx + 12, bottomRight.y - ry * 0.9);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Left face (lit side)
  const leftGrad = ctx.createLinearGradient(left.x, left.y, front.x, bottomFront.y);
  leftGrad.addColorStop(0, "#CEAA7E");
  leftGrad.addColorStop(1, "#BF9668");
  ctx.fillStyle = leftGrad;
  ctx.beginPath();
  ctx.moveTo(left.x, left.y);
  ctx.lineTo(front.x, front.y);
  ctx.lineTo(bottomFront.x, bottomFront.y);
  ctx.lineTo(bottomLeft.x, bottomLeft.y);
  ctx.closePath();
  ctx.fill();

  // Right face (shadowed side)
  const rightGrad = ctx.createLinearGradient(front.x, front.y, right.x, bottomRight.y);
  rightGrad.addColorStop(0, "#AE8254");
  rightGrad.addColorStop(1, "#9B7045");
  ctx.fillStyle = rightGrad;
  ctx.beginPath();
  ctx.moveTo(front.x, front.y);
  ctx.lineTo(right.x, right.y);
  ctx.lineTo(bottomRight.x, bottomRight.y);
  ctx.lineTo(bottomFront.x, bottomFront.y);
  ctx.closePath();
  ctx.fill();

  // Top face (brightest)
  const topGrad = ctx.createLinearGradient(top.x, top.y, front.x, front.y);
  topGrad.addColorStop(0, "#DEC097");
  topGrad.addColorStop(1, "#CFA97A");
  ctx.fillStyle = topGrad;
  ctx.beginPath();
  ctx.moveTo(top.x, top.y);
  ctx.lineTo(right.x, right.y);
  ctx.lineTo(front.x, front.y);
  ctx.lineTo(left.x, left.y);
  ctx.closePath();
  ctx.fill();

  // Subtle cardboard edge highlights & centre flap seam
  ctx.strokeStyle = "rgba(80, 48, 20, 0.16)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(left.x, left.y);
  ctx.lineTo(front.x, front.y);
  ctx.lineTo(right.x, right.y);
  ctx.moveTo(front.x, front.y);
  ctx.lineTo(bottomFront.x, bottomFront.y);
  ctx.stroke();

  // Centre seam along top (from mid(top,left) to mid(front,right))
  const lerp = (a: { x: number; y: number }, b: { x: number; y: number }, t: number) => ({
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
  });

  const seamA = lerp(top, left, 0.5);
  const seamB = lerp(right, front, 0.5);
  ctx.strokeStyle = "rgba(65, 38, 12, 0.35)";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(seamA.x, seamA.y);
  ctx.lineTo(seamB.x, seamB.y);
  ctx.stroke();

  // Tape polygon on top face (width = 0.24 of edge length, centred at 0.5)
  const t1 = 0.38;
  const t2 = 0.62;
  const tpTL = lerp(top, left, t1);
  const tpBL = lerp(top, left, t2);
  const tpTR = lerp(right, front, t1);
  const tpBR = lerp(right, front, t2);

  // Tape drop down right face
  const dropPx = bh * 0.36;
  const dpTR = { x: tpTR.x, y: tpTR.y + dropPx };
  const dpBR = { x: tpBR.x, y: tpBR.y + dropPx };

  if (!branded) {
    // Plain ordinary glossy translucent tape
    ctx.fillStyle = "rgba(232, 214, 186, 0.45)";
    ctx.beginPath();
    ctx.moveTo(tpTL.x, tpTL.y);
    ctx.lineTo(tpTR.x, tpTR.y);
    ctx.lineTo(tpBR.x, tpBR.y);
    ctx.lineTo(tpBL.x, tpBL.y);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "rgba(210, 190, 160, 0.38)";
    ctx.beginPath();
    ctx.moveTo(tpTR.x, tpTR.y);
    ctx.lineTo(dpTR.x, dpTR.y);
    ctx.lineTo(dpBR.x, dpBR.y);
    ctx.lineTo(tpBR.x, tpBR.y);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "rgba(255,255,255,0.45)";
    ctx.lineWidth = 1.5;
    ctx.stroke();
  } else {
    // Branded SK Tapes navy tape with crisp orange repeating print
    ctx.fillStyle = "#0B1F3A";
    ctx.beginPath();
    ctx.moveTo(tpTL.x, tpTL.y);
    ctx.lineTo(tpTR.x, tpTR.y);
    ctx.lineTo(tpBR.x, tpBR.y);
    ctx.lineTo(tpBL.x, tpBL.y);
    ctx.closePath();
    ctx.fill();

    // Subtle specular sheen on top tape
    const sheen = ctx.createLinearGradient(tpTL.x, tpTL.y, tpBR.x, tpBR.y);
    sheen.addColorStop(0, "rgba(255,255,255,0.16)");
    sheen.addColorStop(0.5, "rgba(255,255,255,0.03)");
    sheen.addColorStop(1, "rgba(0,0,0,0.12)");
    ctx.fillStyle = sheen;
    ctx.fill();

    // Top printed text aligned with the isometric tape axis
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(tpTL.x, tpTL.y);
    ctx.lineTo(tpTR.x, tpTR.y);
    ctx.lineTo(tpBR.x, tpBR.y);
    ctx.lineTo(tpBL.x, tpBL.y);
    ctx.closePath();
    ctx.clip();

    const midStart = lerp(tpTL, tpBL, 0.5);
    const midEnd = lerp(tpTR, tpBR, 0.5);
    const angle = Math.atan2(midEnd.y - midStart.y, midEnd.x - midStart.x);
    ctx.translate(midStart.x, midStart.y);
    ctx.rotate(angle);
    ctx.transform(1, 0, -0.42, 0.72, 0, 0);
    ctx.fillStyle = "#FF611A";
    ctx.font = `800 ${Math.round(W * 0.026)}px "Manrope", system-ui, sans-serif`;
    ctx.textBaseline = "middle";
    ctx.fillText("SK TAPES   •   SK TAPES   •   SK TAPES", 16, 0);
    ctx.restore();

    // Side drop flap (slightly darker in shadow)
    ctx.fillStyle = "#071525";
    ctx.beginPath();
    ctx.moveTo(tpTR.x, tpTR.y);
    ctx.lineTo(dpTR.x, dpTR.y);
    ctx.lineTo(dpBR.x, dpBR.y);
    ctx.lineTo(tpBR.x, tpBR.y);
    ctx.closePath();
    ctx.fill();

    // Side printed text
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(tpTR.x, tpTR.y);
    ctx.lineTo(dpTR.x, dpTR.y);
    ctx.lineTo(dpBR.x, dpBR.y);
    ctx.lineTo(tpBR.x, tpBR.y);
    ctx.closePath();
    ctx.clip();
    const sideTopMid = lerp(tpTR, tpBR, 0.5);
    ctx.translate(sideTopMid.x, sideTopMid.y + dropPx * 0.52);
    ctx.rotate(Math.PI / 2);
    ctx.fillStyle = "#FF611A";
    ctx.font = `800 ${Math.round(W * 0.021)}px "Manrope", system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("SK TAPES", 0, 0);
    ctx.restore();
  }
}

export function BeforeAfterSlider() {
  const [percent, setPercent] = useState(52);
  const [dragging, setDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const beforeRef = useRef<HTMLCanvasElement>(null);
  const afterRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (beforeRef.current) renderStudioBox(beforeRef.current, false);
    if (afterRef.current) renderStudioBox(afterRef.current, true);
  }, []);

  const updateFromClientX = (clientX: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    const next = Math.max(4, Math.min(96, ((clientX - rect.left) / rect.width) * 100));
    setPercent(next);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      setPercent((p) => Math.max(0, p - 5));
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      setPercent((p) => Math.min(100, p + 5));
    } else if (e.key === "Home") {
      e.preventDefault();
      setPercent(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setPercent(100);
    }
  };

  return (
    <div className="space-y-4">
      <div
        ref={containerRef}
        className="relative aspect-[16/10] w-full select-none overflow-hidden rounded-xl border border-line bg-paper shadow-soft"
        style={{ touchAction: "pan-y" }}
        onPointerDown={(e) => {
          setDragging(true);
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
          updateFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (dragging) updateFromClientX(e.clientX);
        }}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
      >
        {/* After layer (full) */}
        <canvas
          ref={afterRef}
          width={1280}
          height={800}
          className="h-full w-full object-cover"
          aria-label="Shipping carton sealed with SK Tapes custom printed tape"
        />

        {/* Before layer (clipped from left up to percent) */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{ clipPath: `inset(0 ${100 - percent}% 0 0)` }}
        >
          <canvas
            ref={beforeRef}
            width={1280}
            height={800}
            className="h-full w-full object-cover"
            aria-label="Identical shipping carton sealed with plain ordinary tape"
          />
        </div>

        {/* Labels */}
        <span className="pointer-events-none absolute left-3 top-3 rounded bg-white/90 px-2.5 py-1 text-xs font-bold text-navy-deep shadow-xs backdrop-blur-xs">
          Plain tape
        </span>
        <span className="pointer-events-none absolute right-3 top-3 rounded bg-navy-deep px-2.5 py-1 text-xs font-bold text-white shadow-xs">
          Your brand on tape
        </span>

        {/* Divider line & draggable handle */}
        <div
          className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow-[0_0_8px_rgba(7,21,37,0.45)]"
          style={{ left: `${percent}%` }}
        />
        <div
          role="slider"
          tabIndex={0}
          aria-label="Compare plain tape and custom printed tape"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(percent)}
          onKeyDown={handleKeyDown}
          style={{ left: `${percent}%` }}
          className="absolute top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize items-center justify-center rounded-full border-2 border-white bg-navy-deep text-white shadow-lift transition-transform hover:scale-105"
        >
          <MoveHorizontal className="h-5 w-5" aria-hidden="true" />
        </div>
      </div>

      {/* Accessible quick-toggle alternative + CTA */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setPercent(92)}
            className="chip min-h-[38px] text-xs"
          >
            Show plain
          </button>
          <button
            type="button"
            onClick={() => setPercent(50)}
            className="chip min-h-[38px] text-xs"
          >
            50 / 50
          </button>
          <button
            type="button"
            onClick={() => setPercent(8)}
            className="chip min-h-[38px] text-xs"
          >
            Show branded
          </button>
        </div>

        <Link href="/design" className="link-arrow text-sm">
          <span>Imagine your brand here</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
