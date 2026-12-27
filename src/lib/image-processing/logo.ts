/**
 * Client-side logo processing. Customer artwork never leaves the browser here.
 *
 * Security measures:
 * - Format detected from file *content* (magic bytes), not the extension/MIME.
 * - Size limit before decoding; pixel-dimension limit after decoding.
 * - SVGs are sanitised (scripts, event handlers, foreignObject, external
 *   references removed) and then rasterised through an <img>, a context in
 *   which browsers never execute script or fetch external resources.
 * - Output is a downscaled PNG; the original file is not stored.
 */

export const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_SOURCE_PIXELS = 40_000_000; // ~40 MP decoded
export const MAX_OUTPUT_EDGE = 1200;
export const LOW_RES_EDGE = 300;

export type DetectedFormat = "png" | "jpeg" | "webp" | "svg";

export class LogoError extends Error {
  constructor(
    public code: "too-large" | "unsupported" | "decode" | "dimensions" | "svg-unsafe" | "empty",
    message: string,
  ) {
    super(message);
  }
}

export function detectFormat(bytes: Uint8Array, textHead?: string): DetectedFormat | null {
  if (bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return "png";
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "jpeg";
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
    bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50
  )
    return "webp";
  const head = (textHead ?? new TextDecoder().decode(bytes.slice(0, 1024))).replace(/^\uFEFF/, "").trimStart().toLowerCase();
  if (head.startsWith("<svg") || ((head.startsWith("<?xml") || head.startsWith("<!--") || head.startsWith("<!doctype svg")) && head.includes("<svg"))) return "svg";
  return null;
}

const FORBIDDEN_TAGS = new Set(["script", "foreignobject", "iframe", "object", "embed", "audio", "video", "canvas", "link", "meta", "style", "animate", "set", "animatemotion", "animatetransform", "handler", "listener"]);

/** Returns sanitised SVG markup or throws. Exported for unit testing. */
export function sanitizeSvg(markup: string): string {
  if (markup.length > 2_000_000) throw new LogoError("too-large", "This SVG is too complex. Please export a simpler version or use PNG.");
  if (/<!ENTITY/i.test(markup)) throw new LogoError("svg-unsafe", "This SVG contains features we can't safely preview. Please upload a PNG instead.");
  const doc = new DOMParser().parseFromString(markup, "image/svg+xml");
  const root = doc.documentElement;
  if (!root || root.nodeName.toLowerCase() !== "svg" || doc.getElementsByTagName("parsererror").length) {
    throw new LogoError("decode", "We couldn't read this SVG file. Try exporting it again or upload a PNG.");
  }
  const walk = (el: Element) => {
    for (const child of Array.from(el.children)) {
      if (FORBIDDEN_TAGS.has(child.nodeName.toLowerCase())) {
        child.remove();
        continue;
      }
      walk(child);
    }
    for (const attr of Array.from(el.attributes)) {
      const name = attr.name.toLowerCase();
      const value = attr.value.trim();
      if (name.startsWith("on")) el.removeAttribute(attr.name);
      else if (name === "href" || name === "xlink:href" || name === "src") {
        const ok = value.startsWith("#") || /^data:image\/(png|jpe?g|webp|gif);base64,/i.test(value);
        if (!ok) el.removeAttribute(attr.name);
      } else if (/url\s*\(\s*['"]?\s*(?!#)/i.test(value) || /javascript:|expression\s*\(/i.test(value)) {
        el.removeAttribute(attr.name);
      }
    }
  };
  walk(root);
  // Ensure explicit size for rasterisation.
  const vb = root.getAttribute("viewBox")?.split(/[\s,]+/).map(Number);
  const w = parseFloat(root.getAttribute("width") ?? "") || (vb && vb[2]) || 512;
  const h = parseFloat(root.getAttribute("height") ?? "") || (vb && vb[3]) || 512;
  if (!root.getAttribute("viewBox")) root.setAttribute("viewBox", `0 0 ${w} ${h}`);
  const scale = 1024 / Math.max(w, h);
  root.setAttribute("width", String(Math.round(w * scale)));
  root.setAttribute("height", String(Math.round(h * scale)));
  return new XMLSerializer().serializeToString(root);
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new LogoError("decode", "We couldn't open this image. It may be damaged – please try another file."));
    img.src = src;
  });
}

function readHeader(file: Blob, bytes = 1024): Promise<Uint8Array> {
  return file.slice(0, bytes).arrayBuffer().then((b) => new Uint8Array(b));
}

/** Analyse alpha + trim transparent/white padding so the logo prints at a sensible size. */
function analyse(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const { data } = ctx.getImageData(0, 0, w, h);
  let transparent = 0;
  let minX = w, minY = h, maxX = -1, maxY = -1;
  const total = w * h;
  for (let i = 0, p = 0; p < total; p++, i += 4) {
    const a = data[i + 3];
    if (a < 250) transparent++;
    const isInk = a > 16 && !(data[i] > 245 && data[i + 1] > 245 && data[i + 2] > 245);
    if (isInk) {
      const x = p % w, y = (p / w) | 0;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }
  return { hasAlpha: transparent / total > 0.02, bounds: maxX >= 0 ? { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 } : null };
}

export interface ProcessedLogo {
  dataUrl: string;
  width: number;
  height: number;
  hasAlpha: boolean;
  lowRes: boolean;
  format: DetectedFormat;
}

export async function processLogoFile(file: File): Promise<ProcessedLogo> {
  if (file.size === 0) throw new LogoError("empty", "This file is empty. Please choose another image.");
  if (file.size > MAX_FILE_BYTES) throw new LogoError("too-large", "This file is larger than 10 MB. Please upload a smaller image (a logo is usually under 2 MB).");
  const header = await readHeader(file);
  const format = detectFormat(header);
  if (!format) throw new LogoError("unsupported", "Please upload a PNG, JPG, WebP or SVG logo. Other formats (like PDF, AI or HEIC) can be sent to us directly on WhatsApp.");

  let src: string;
  let revoke: string | null = null;
  if (format === "svg") {
    const text = await file.text();
    const safe = sanitizeSvg(text);
    src = URL.createObjectURL(new Blob([safe], { type: "image/svg+xml" }));
    revoke = src;
  } else {
    src = URL.createObjectURL(file);
    revoke = src;
  }

  try {
    const img = await loadImage(src);
    const sw = img.naturalWidth || 1024;
    const sh = img.naturalHeight || 1024;
    if (sw * sh > MAX_SOURCE_PIXELS) throw new LogoError("dimensions", "This image has very large dimensions. Please resize it to under 6000 px wide and try again.");
    if (sw < 16 || sh < 16) throw new LogoError("dimensions", "This image is too small to preview. Please upload a larger version of your logo.");

    // Draw at a bounded size first.
    const s1 = Math.min(1, 2000 / Math.max(sw, sh));
    const w1 = Math.max(1, Math.round(sw * s1));
    const h1 = Math.max(1, Math.round(sh * s1));
    const c1 = document.createElement("canvas");
    c1.width = w1;
    c1.height = h1;
    const x1 = c1.getContext("2d", { willReadFrequently: true });
    if (!x1) throw new LogoError("decode", "Your browser couldn't process this image.");
    x1.drawImage(img, 0, 0, w1, h1);
    const { hasAlpha, bounds } = analyse(x1, w1, h1);
    if (!bounds) throw new LogoError("empty", "This image looks blank. Please check the file and try again.");

    // Trim padding (keep a 2% margin) and downscale to output size.
    const pad = Math.round(Math.max(bounds.w, bounds.h) * 0.02);
    const bx = Math.max(0, bounds.x - pad), by = Math.max(0, bounds.y - pad);
    const bw = Math.min(w1 - bx, bounds.w + pad * 2), bh = Math.min(h1 - by, bounds.h + pad * 2);
    const s2 = Math.min(1, MAX_OUTPUT_EDGE / Math.max(bw, bh));
    const w2 = Math.max(1, Math.round(bw * s2));
    const h2 = Math.max(1, Math.round(bh * s2));
    const c2 = document.createElement("canvas");
    c2.width = w2;
    c2.height = h2;
    const x2 = c2.getContext("2d");
    if (!x2) throw new LogoError("decode", "Your browser couldn't process this image.");
    x2.imageSmoothingQuality = "high";
    x2.drawImage(c1, bx, by, bw, bh, 0, 0, w2, h2);

    const effectiveEdge = format === "svg" ? Infinity : Math.max(bw / s1, bh / s1);
    return {
      dataUrl: c2.toDataURL("image/png"),
      width: w2,
      height: h2,
      hasAlpha: format === "svg" ? true : hasAlpha,
      lowRes: effectiveEdge < LOW_RES_EDGE,
      format,
    };
  } finally {
    if (revoke) URL.revokeObjectURL(revoke);
  }
}

/**
 * Derive the printable version of a logo without modifying the original.
 * - mono: recolour to a single ink keeping the shape (alpha) – or, for opaque
 *   images (e.g. JPG on white), derive the shape from darkness.
 * - removeWhite: knock out near-white backgrounds for original-colour logos.
 */
export function deriveLogo(
  source: CanvasImageSource & { width: number; height: number },
  opts: { mode: "original" | "mono"; ink: string; hasAlpha: boolean; removeWhite: boolean },
): HTMLCanvasElement {
  const w = source.width, h = source.height;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(source, 0, 0, w, h);
  if (opts.mode === "original" && !opts.removeWhite) return c;

  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  const [ir, ig, ib] = hexToRgb(opts.ink);
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], g = d[i + 1], b = d[i + 2], a = d[i + 3];
    const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
    if (opts.mode === "mono") {
      let alpha = a;
      if (!opts.hasAlpha || opts.removeWhite) alpha = Math.min(a, Math.max(0, Math.min(255, (1 - lum) * 1.6 * 255)));
      d[i] = ir; d[i + 1] = ig; d[i + 2] = ib; d[i + 3] = alpha;
    } else if (opts.removeWhite) {
      const whiteness = Math.min(r, g, b) / 255;
      if (whiteness > 0.86) d[i + 3] = Math.round(a * Math.max(0, (0.96 - whiteness) / 0.1));
    }
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

export function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const n = h.length === 3 ? h.split("").map((x) => x + x).join("") : h;
  return [parseInt(n.slice(0, 2), 16), parseInt(n.slice(2, 4), 16), parseInt(n.slice(4, 6), 16)];
}
