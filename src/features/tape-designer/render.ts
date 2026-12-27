/**
 * 2D HTML Canvas rendering for:
 *  1. Repeating tape texture (used by 2D strip preview AND 3D roll / 3D box UV maps)
 *  2. Flat tape strip preview (with realistic cardboard/studio backdrop, edges, gloss)
 *  3. High-resolution downloadable PNG preview with SK Tapes branding & disclaimer
 */
import { inkById, tapeColourById, NOT_SURE } from "@/config/tape";
import { deriveLogo } from "@/lib/image-processing/logo";
import { DEMO_TEXT, type DesignConfig, type LogoAsset } from "./config";

export interface LoadedLogo {
  img: HTMLImageElement;
  asset: LogoAsset;
}

/**
 * Render one seamless repeating tile of the printed tape artwork onto a Canvas.
 * If `transparentBg` is true and the tape is transparent, the canvas stays transparent
 * so it can be layered directly over kraft cardboard (e.g. on the 3D box or flat strip).
 */
export function renderTapePatternCanvas(
  cfg: DesignConfig,
  loadedLogo: LoadedLogo | null,
  opts: { heightPx?: number; repeatCount?: number; transparentBg?: boolean } = {},
): HTMLCanvasElement {
  const heightPx = opts.heightPx ?? 256;
  const repeatCount = opts.repeatCount ?? 4;
  const tape = tapeColourById(cfg.tapeColour) ?? { id: "white", name: "White", hex: "#F7F7F4", suggestedInks: ["navy"] };
  const ink = inkById(cfg.printColour) ?? { id: "navy", name: "Navy", hex: "#0B1F3A" };

  // Realistic printing margins: 11% top & bottom
  const margin = Math.round(heightPx * 0.11);
  const printableH = heightPx - margin * 2;

  // Determine what to draw
  const hasLogo = Boolean(loadedLogo);
  const displayText = (cfg.text.trim() || (hasLogo ? "" : DEMO_TEXT)).toUpperCase();
  const displayTagline = cfg.tagline.trim();
  const combo = cfg.layout.combo;

  const showLogo = hasLogo && combo !== "text";
  const showText = Boolean(displayText) && (combo !== "logo" || !hasLogo);

  // Measure unit width using a scratch canvas
  const scratch = document.createElement("canvas");
  const sctx = scratch.getContext("2d")!;

  let derivedLogo: HTMLCanvasElement | null = null;
  let logoW = 0;
  let logoH = 0;
  if (showLogo && loadedLogo) {
    derivedLogo = deriveLogo(loadedLogo.img, {
      mode: cfg.logoMode,
      ink: ink.hex,
      hasAlpha: loadedLogo.asset.hasAlpha,
      removeWhite: cfg.removeWhite,
    });
    const maxH = printableH * (combo === "stacked" && showText ? cfg.layout.logoScale * 0.56 : cfg.layout.logoScale);
    const ratio = derivedLogo.width / Math.max(1, derivedLogo.height);
    logoH = Math.max(12, Math.round(maxH));
    logoW = Math.min(Math.round(heightPx * 2.2), Math.round(logoH * ratio));
    if (logoW / ratio < logoH) logoH = Math.round(logoW / ratio);
  }

  const baseFontPx = Math.round(
    printableH *
      (combo === "stacked" && showLogo ? 0.3 : displayTagline ? 0.42 : 0.52) *
      cfg.layout.textScale,
  );
  const fontPx = Math.max(14, Math.min(Math.round(printableH * 0.82), baseFontPx));
  const tagFontPx = Math.max(11, Math.round(fontPx * 0.42));

  sctx.font = `800 ${fontPx}px "Manrope", "Inter", system-ui, sans-serif`;
  const textW = showText ? Math.ceil(sctx.measureText(displayText).width) : 0;
  sctx.font = `600 ${tagFontPx}px "Inter", system-ui, sans-serif`;
  const tagW = showText && displayTagline ? Math.ceil(sctx.measureText(displayTagline).width) : 0;
  const textBlockW = Math.max(textW, tagW);

  const innerGap = showLogo && showText ? Math.round(printableH * 0.22) : 0;
  let unitW = 0;
  if (combo === "stacked" && showLogo && showText) {
    unitW = Math.max(logoW, textBlockW);
  } else {
    unitW = logoW + innerGap + textBlockW;
  }
  unitW = Math.max(Math.round(heightPx * 0.6), unitW);

  const gapPx = Math.round(printableH * cfg.layout.spacing);
  const tileW = Math.max(120, unitW + gapPx);
  const totalW = tileW * repeatCount;

  const canvas = document.createElement("canvas");
  canvas.width = totalW;
  canvas.height = heightPx;
  const ctx = canvas.getContext("2d")!;

  // Background
  if (tape.transparent && opts.transparentBg) {
    ctx.clearRect(0, 0, totalW, heightPx);
    // Very faint glossy film tint
    ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
    ctx.fillRect(0, 0, totalW, heightPx);
  } else if (tape.transparent) {
    // Translucent film look on neutral backing
    ctx.fillStyle = "rgba(235, 240, 242, 0.42)";
    ctx.fillRect(0, 0, totalW, heightPx);
  } else {
    ctx.fillStyle = tape.hex;
    ctx.fillRect(0, 0, totalW, heightPx);
  }

  // Subtle paper fibres if kraft paper tape
  if (tape.paper) {
    ctx.save();
    ctx.globalAlpha = 0.06;
    ctx.fillStyle = "#3a2512";
    for (let y = 0; y < heightPx; y += 3) {
      ctx.fillRect(0, y, totalW, 1);
    }
    ctx.restore();
  }

  // Vertical alignment anchor inside printable area
  const alignY = (itemH: number) => {
    if (cfg.layout.align === "top") return margin;
    if (cfg.layout.align === "bottom") return heightPx - margin - itemH;
    return margin + (printableH - itemH) / 2;
  };

  const drawUnit = (cx: number, cyOffset = 0, scaleMul = 1) => {
    ctx.save();
    ctx.translate(cx, heightPx / 2 + cyOffset);
    if (cfg.layout.orientation === "across") {
      ctx.rotate(-Math.PI / 2);
      const fit = Math.min(1, (printableH * 0.92) / Math.max(1, unitW));
      ctx.scale(fit * scaleMul, fit * scaleMul);
    } else if (scaleMul !== 1) {
      ctx.scale(scaleMul, scaleMul);
    }

    ctx.fillStyle = ink.hex;
    ctx.textBaseline = "middle";

    if (combo === "stacked" && showLogo && showText && derivedLogo) {
      const textH = displayTagline ? fontPx + tagFontPx * 1.3 : fontPx;
      const stackH = logoH + Math.round(printableH * 0.08) + textH;
      const topY = -stackH / 2;
      ctx.drawImage(derivedLogo, -logoW / 2, topY, logoW, logoH);
      ctx.textAlign = "center";
      ctx.font = `800 ${fontPx}px "Manrope", "Inter", system-ui, sans-serif`;
      const textY = topY + logoH + Math.round(printableH * 0.08) + fontPx * 0.5;
      ctx.fillText(displayText, 0, textY);
      if (displayTagline) {
        ctx.font = `600 ${tagFontPx}px "Inter", system-ui, sans-serif`;
        ctx.globalAlpha = 0.85;
        ctx.fillText(displayTagline, 0, textY + fontPx * 0.55 + tagFontPx * 0.4);
      }
    } else {
      let x = -unitW / 2;
      const shiftY = cfg.layout.orientation === "along" ? alignY(printableH) - margin : 0;
      if (showLogo && derivedLogo) {
        const ly = -logoH / 2 + shiftY;
        ctx.drawImage(derivedLogo, x, ly, logoW, logoH);
        x += logoW + innerGap;
      }
      if (showText) {
        ctx.textAlign = "left";
        ctx.font = `800 ${fontPx}px "Manrope", "Inter", system-ui, sans-serif`;
        if (displayTagline) {
          const totalTH = fontPx + tagFontPx * 1.25;
          const ty = -totalTH / 2 + fontPx * 0.5 + shiftY;
          ctx.fillText(displayText, x, ty);
          ctx.font = `600 ${tagFontPx}px "Inter", system-ui, sans-serif`;
          ctx.globalAlpha = 0.85;
          ctx.fillText(displayTagline, x, ty + fontPx * 0.55 + tagFontPx * 0.45);
        } else {
          ctx.fillText(displayText, x, shiftY);
        }
      }
    }
    ctx.restore();
  };

  if (cfg.layout.repeat === "staggered") {
    for (let i = 0; i < repeatCount; i++) {
      const x1 = i * tileW + tileW * 0.25;
      const x2 = i * tileW + tileW * 0.75;
      drawUnit(x1, -printableH * 0.23, 0.52);
      drawUnit(x2, printableH * 0.23, 0.52);
    }
  } else {
    for (let i = 0; i < repeatCount; i++) {
      drawUnit(i * tileW + tileW / 2);
    }
  }

  return canvas;
}

/**
 * Draw a realistic flat tape strip preview on a studio / kraft surface.
 */
export function drawFlatStripPreview(
  canvas: HTMLCanvasElement,
  cfg: DesignConfig,
  loadedLogo: LoadedLogo | null,
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const W = canvas.width;
  const H = canvas.height;
  const tape = tapeColourById(cfg.tapeColour) ?? { id: "white", name: "White", hex: "#F7F7F4", suggestedInks: ["navy"] };

  ctx.clearRect(0, 0, W, H);

  // Studio backdrop: kraft cardboard surface when transparent (so transparency is real),
  // warm studio paper otherwise.
  if (tape.transparent) {
    drawKraftBackdrop(ctx, W, H);
  } else {
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#F5F3EE");
    bg.addColorStop(1, "#EAE6DD");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
  }

  // Scale tape height proportionally to selected width (24mm–72mm)
  const widthMm = typeof cfg.widthMm === "number" ? cfg.widthMm : 48;
  const widthFactor = Math.max(0.32, Math.min(0.62, 0.26 + (widthMm / 72) * 0.34));
  const stripH = Math.round(H * widthFactor);
  const stripY = Math.round((H - stripH) / 2);
  const padX = Math.round(W * 0.04);
  const stripW = W - padX * 2;

  // Soft realistic contact shadow beneath the tape strip
  ctx.save();
  ctx.shadowColor = "rgba(7, 21, 37, 0.22)";
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 10;
  ctx.fillStyle = tape.transparent ? "rgba(255,255,255,0.18)" : tape.hex;
  ctx.fillRect(padX, stripY, stripW, stripH);
  ctx.restore();

  // Render repeating artwork
  const pattern = renderTapePatternCanvas(cfg, loadedLogo, {
    heightPx: stripH,
    repeatCount: 5,
    transparentBg: true,
  });

  ctx.save();
  // Clip to strip with a realistic slightly serrated cut right edge
  ctx.beginPath();
  ctx.moveTo(padX, stripY);
  ctx.lineTo(padX + stripW, stripY);
  const teeth = 14;
  const toothH = stripH / teeth;
  for (let i = 0; i < teeth; i++) {
    ctx.lineTo(padX + stripW - (i % 2 === 0 ? 4 : 0), stripY + (i + 0.5) * toothH);
    ctx.lineTo(padX + stripW, stripY + (i + 1) * toothH);
  }
  ctx.lineTo(padX, stripY + stripH);
  ctx.closePath();
  ctx.clip();

  // Draw pattern tiled across stripW
  for (let x = padX; x < padX + stripW; x += pattern.width) {
    ctx.drawImage(pattern, x, stripY);
  }

  // Glossy BOPP highlight / matte paper shading
  if (!tape.paper) {
    const sheen = ctx.createLinearGradient(0, stripY, 0, stripY + stripH);
    sheen.addColorStop(0, "rgba(255,255,255,0.30)");
    sheen.addColorStop(0.22, "rgba(255,255,255,0.06)");
    sheen.addColorStop(0.55, "rgba(255,255,255,0)");
    sheen.addColorStop(0.88, "rgba(0,0,0,0.05)");
    sheen.addColorStop(1, "rgba(0,0,0,0.12)");
    ctx.fillStyle = sheen;
    ctx.fillRect(padX, stripY, stripW, stripH);
  }

  // Subtle top/bottom film edges
  ctx.strokeStyle = tape.transparent ? "rgba(255,255,255,0.55)" : "rgba(0,0,0,0.08)";
  ctx.lineWidth = 2;
  ctx.strokeRect(padX, stripY + 1, stripW, stripH - 2);
  ctx.restore();

  // Subtle dimension callout at bottom-left
  ctx.save();
  ctx.fillStyle = tape.transparent ? "rgba(255,255,255,0.88)" : "rgba(11,31,58,0.65)";
  ctx.font = `600 ${Math.max(12, Math.round(H * 0.036))}px ui-monospace, SFMono-Regular, Menlo, monospace`;
  const dimLabel = typeof cfg.widthMm === "number" ? `${cfg.widthMm} mm width · ${tape.name}` : `Custom width · ${tape.name}`;
  ctx.fillText(dimLabel, padX, H - Math.round(H * 0.06));
  ctx.restore();
}

function drawKraftBackdrop(ctx: CanvasRenderingContext2D, W: number, H: number) {
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, "#CCA375");
  g.addColorStop(0.5, "#C29666");
  g.addColorStop(1, "#B58756");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // Corrugated flutes & centre carton flap seam
  ctx.fillStyle = "rgba(65, 38, 12, 0.045)";
  for (let x = 0; x < W; x += 6) ctx.fillRect(x, 0, 2, H);
  ctx.fillStyle = "rgba(50, 28, 10, 0.25)";
  ctx.fillRect(0, Math.round(H / 2) - 1, W, 2);
}

/**
 * Generate a high-resolution downloadable PNG card with the current preview,
 * SK Tapes wordmark, configuration summary, and illustrative disclaimer.
 */
export function exportDesignPng(
  cfg: DesignConfig,
  loadedLogo: LoadedLogo | null,
  captureCanvas?: HTMLCanvasElement | null,
): string {
  const W = 1600;
  const H = 1040;
  const out = document.createElement("canvas");
  out.width = W;
  out.height = H;
  const ctx = out.getContext("2d")!;

  // Background
  ctx.fillStyle = "#FAFAF7";
  ctx.fillRect(0, 0, W, H);

  // Header bar
  ctx.fillStyle = "#071525";
  ctx.fillRect(0, 0, W, 112);

  // Brand mark
  ctx.fillStyle = "#FF611A";
  ctx.fillRect(56, 34, 44, 44);
  ctx.fillStyle = "#071525";
  ctx.font = `800 22px "Manrope", system-ui, sans-serif`;
  ctx.textBaseline = "middle";
  ctx.textAlign = "center";
  ctx.fillText("SK", 78, 57);

  ctx.textAlign = "left";
  ctx.fillStyle = "#FFFFFF";
  ctx.font = `800 28px "Manrope", system-ui, sans-serif`;
  ctx.fillText("SK TAPEZU · TAPES WORLD", 116, 48);
  ctx.fillStyle = "rgba(255,255,255,0.72)";
  ctx.font = `500 16px "Inter", system-ui, sans-serif`;
  ctx.fillText("45 Micron Custom Printed Tape · FREE Cylinder Charges · MOQ 2 Boxes · +91 83747 92976", 116, 76);

  // Main preview area
  const previewX = 56;
  const previewY = 148;
  const previewW = W - 112;
  const previewH = 620;

  ctx.save();
  ctx.fillStyle = "#F3F1EC";
  ctx.fillRect(previewX, previewY, previewW, previewH);

  let drewCapture = false;
  if (captureCanvas && captureCanvas.width > 0 && captureCanvas.height > 0) {
    try {
      const scale = Math.min(previewW / captureCanvas.width, previewH / captureCanvas.height);
      const dw = captureCanvas.width * scale;
      const dh = captureCanvas.height * scale;
      ctx.drawImage(captureCanvas, previewX + (previewW - dw) / 2, previewY + (previewH - dh) / 2, dw, dh);
      drewCapture = true;
    } catch {
      drewCapture = false;
    }
  }
  if (!drewCapture) {
    const strip = document.createElement("canvas");
    strip.width = previewW;
    strip.height = previewH;
    drawFlatStripPreview(strip, cfg, loadedLogo);
    ctx.drawImage(strip, previewX, previewY);
  }
  ctx.strokeStyle = "#E2E5E9";
  ctx.lineWidth = 2;
  ctx.strokeRect(previewX, previewY, previewW, previewH);
  ctx.restore();

  // Specs bar
  const tape = tapeColourById(cfg.tapeColour);
  const ink = inkById(cfg.printColour);
  const specs = [
    ["Tape colour", tape?.name ?? cfg.tapeColour],
    ["Print colour", cfg.logoMode === "original" && loadedLogo ? "Original logo colours" : ink?.name ?? cfg.printColour],
    ["Width", cfg.widthMm === NOT_SURE ? "To be advised" : `${cfg.widthMm} mm`],
    ["Roll length", cfg.lengthM === NOT_SURE ? "To be advised" : `${cfg.lengthM} m`],
    ["Material", cfg.material],
    ["Quantity", cfg.quantity || "To be confirmed"],
  ];

  const specY = 804;
  const colW = (W - 112) / 3;
  specs.forEach(([label, value], i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = 56 + col * colW;
    const y = specY + row * 68;
    ctx.fillStyle = "#5F6670";
    ctx.font = `600 15px "Inter", system-ui, sans-serif`;
    ctx.fillText(label.toUpperCase(), x, y);
    ctx.fillStyle = "#071525";
    ctx.font = `700 22px "Manrope", system-ui, sans-serif`;
    ctx.fillText(value, x, y + 28);
  });

  // Disclaimer footer
  ctx.fillStyle = "#E2E5E9";
  ctx.fillRect(56, 954, W - 112, 1);
  ctx.fillStyle = "#5F6670";
  ctx.font = `500 16px "Inter", system-ui, sans-serif`;
  ctx.fillText(
    "Preview for illustration. Final colours, dimensions and artwork will be confirmed before printing.",
    56,
    992,
  );

  return out.toDataURL("image/png");
}
