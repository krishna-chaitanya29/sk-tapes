/**
 * Procedural Canvas textures for realistic 3D packaging materials:
 *  - Concentric wound BOPP/paper tape roll side face
 *  - Spiral-wound kraft cardboard core interior
 *  - Corrugated kraft shipping carton surface
 */
import * as THREE from "three";

export function createRollSideTexture(baseHex: string, transparent?: boolean, paper?: boolean): THREE.CanvasTexture {
  const size = 512;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d")!;
  const cx = size / 2;
  const cy = size / 2;
  const maxR = size / 2;

  ctx.fillStyle = transparent ? "#d8d4c8" : baseHex;
  ctx.fillRect(0, 0, size, size);

  // Concentric wound layers
  const innerR = maxR * 0.56;
  const rings = 48;
  for (let i = 0; i < rings; i++) {
    const t = i / rings;
    const r = innerR + t * (maxR - innerR);
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    const dark = i % 2 === 0;
    ctx.strokeStyle = transparent
      ? dark
        ? "rgba(90, 75, 55, 0.16)"
        : "rgba(255, 255, 255, 0.25)"
      : paper
        ? dark
          ? "rgba(60, 38, 18, 0.14)"
          : "rgba(255, 240, 220, 0.08)"
        : dark
          ? "rgba(0, 0, 0, 0.09)"
          : "rgba(255, 255, 255, 0.14)";
    ctx.lineWidth = (maxR - innerR) / rings + 0.5;
    ctx.stroke();
  }

  // Subtle radial gloss sheen across wound film
  if (!paper) {
    const grad = ctx.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0, "rgba(255,255,255,0.22)");
    grad.addColorStop(0.45, "rgba(255,255,255,0)");
    grad.addColorStop(0.55, "rgba(0,0,0,0.08)");
    grad.addColorStop(1, "rgba(255,255,255,0.14)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }

  // Cardboard core rim ring
  ctx.beginPath();
  ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
  ctx.lineWidth = maxR * 0.075;
  ctx.strokeStyle = "#b58b60";
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, innerR - maxR * 0.036, 0, Math.PI * 2);
  ctx.lineWidth = 2;
  ctx.strokeStyle = "#8a643f";
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createCoreTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#b88d61";
  ctx.fillRect(0, 0, 512, 256);

  // Subtle kraft speckles & spiral seam
  ctx.fillStyle = "rgba(80, 50, 20, 0.08)";
  for (let i = 0; i < 600; i++) {
    ctx.fillRect((i * 73) % 512, (i * 41) % 256, 3, 2);
  }
  ctx.strokeStyle = "rgba(75, 45, 18, 0.35)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 30);
  ctx.lineTo(512, 220);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

export function createKraftBoxTexture(withTopSeam = false): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d")!;

  const g = ctx.createLinearGradient(0, 0, 512, 512);
  g.addColorStop(0, "#cca374");
  g.addColorStop(0.5, "#c29665");
  g.addColorStop(1, "#b48655");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);

  // Corrugated flute lines
  ctx.fillStyle = "rgba(70, 42, 16, 0.045)";
  for (let y = 0; y < 512; y += 6) {
    ctx.fillRect(0, y, 512, 2);
  }

  // Natural paper fibre flecks
  ctx.fillStyle = "rgba(65, 38, 12, 0.07)";
  for (let i = 0; i < 900; i++) {
    ctx.fillRect((i * 97) % 512, (i * 53) % 512, 2 + (i % 3), 1);
  }

  // Subtle edge vignette
  ctx.strokeStyle = "rgba(65, 38, 12, 0.16)";
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 502, 502);

  if (withTopSeam) {
    // Centre cardboard flap meeting seam
    ctx.fillStyle = "rgba(45, 25, 8, 0.42)";
    ctx.fillRect(0, 254, 512, 4);
    ctx.fillStyle = "rgba(255, 235, 210, 0.18)";
    ctx.fillRect(0, 258, 512, 2);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
