import { NOT_SURE, TAPE_COLOURS, INK_COLOURS, WIDTHS_MM, ROLL_LENGTHS_M, MATERIALS, QUANTITY_PRESETS } from "@/config/tape";
import { z } from "zod";

export type PreviewMode = "strip" | "roll" | "box";
export type Combo = "logo-text" | "stacked" | "logo" | "text";
export type Orientation = "along" | "across";
export type RepeatStyle = "single" | "staggered";
export type Align = "center" | "top" | "bottom";
export type LogoMode = "original" | "mono";

export interface DesignLayout {
  combo: Combo;
  logoScale: number; // 0.4 – 1  (fraction of printable height)
  textScale: number; // 0.5 – 1.3
  spacing: number; // 0.25 – 2.5 (gap as fraction of printable height)
  orientation: Orientation;
  repeat: RepeatStyle;
  align: Align;
}

export interface DesignConfig {
  v: 1;
  text: string;
  tagline: string;
  tapeColour: string;
  printColour: string;
  logoMode: LogoMode;
  removeWhite: boolean;
  widthMm: number | typeof NOT_SURE;
  lengthM: number | typeof NOT_SURE;
  material: string;
  quantity: string;
  productId?: string;
  layout: DesignLayout;
}

export interface LogoAsset {
  /** Downscaled PNG data URL kept only in this browser. */
  dataUrl: string;
  name: string;
  width: number;
  height: number;
  /** Original image had meaningful transparency. */
  hasAlpha: boolean;
  lowRes: boolean;
}

export const TEXT_MAX = 32;
export const TAGLINE_MAX = 40;

export const DEFAULT_LAYOUT: DesignLayout = {
  combo: "logo-text",
  logoScale: 0.78,
  textScale: 1,
  spacing: 0.9,
  orientation: "along",
  repeat: "single",
  align: "center",
};

export const DEFAULT_CONFIG: DesignConfig = {
  v: 1,
  text: "",
  tagline: "",
  tapeColour: "white",
  printColour: "navy",
  logoMode: "original",
  removeWhite: false,
  widthMm: 48,
  lengthM: 100,
  material: "BOPP film (45 Micron)",
  quantity: "",
  layout: DEFAULT_LAYOUT,
};

/** Placeholder brand used until the visitor adds their own name or logo. */
export const DEMO_TEXT = "YOUR BRAND";

const tapeIds = TAPE_COLOURS.map((c) => c.id) as [string, ...string[]];
const inkIds = INK_COLOURS.map((c) => c.id) as [string, ...string[]];

const widthSchema = z.union([z.literal(NOT_SURE), z.number().min(12).max(120)]);
const lengthSchema = z.union([z.literal(NOT_SURE), z.number().min(10).max(1000)]);

export const configSchema = z.object({
  v: z.literal(1),
  text: z.string().max(TEXT_MAX).default(""),
  tagline: z.string().max(TAGLINE_MAX).default(""),
  tapeColour: z.enum(tapeIds),
  printColour: z.enum(inkIds),
  logoMode: z.enum(["original", "mono"]).default("original"),
  removeWhite: z.boolean().default(false),
  widthMm: widthSchema,
  lengthM: lengthSchema,
  material: z.string().max(40),
  quantity: z.string().max(40).default(""),
  productId: z.string().max(60).optional(),
  layout: z.object({
    combo: z.enum(["logo-text", "stacked", "logo", "text"]),
    logoScale: z.number().min(0.3).max(1),
    textScale: z.number().min(0.4).max(1.4),
    spacing: z.number().min(0.2).max(3),
    orientation: z.enum(["along", "across"]),
    repeat: z.enum(["single", "staggered"]),
    align: z.enum(["center", "top", "bottom"]),
  }),
});

export function parseConfig(input: unknown): DesignConfig | null {
  const r = configSchema.safeParse(input);
  return r.success ? (r.data as DesignConfig) : null;
}

/* ---------- Shareable URL (safe values only – never artwork, never by default the typed name) ---------- */

const SHORT = {
  tapeColour: "tape",
  printColour: "ink",
  widthMm: "w",
  lengthM: "l",
  combo: "c",
  orientation: "o",
  repeat: "r",
  align: "a",
  logoMode: "lm",
  logoScale: "ls",
  textScale: "ts",
  spacing: "sp",
  productId: "p",
  material: "m",
} as const;

export function configToSearchParams(cfg: DesignConfig, opts: { includeText?: boolean } = {}): URLSearchParams {
  const sp = new URLSearchParams();
  sp.set(SHORT.tapeColour, cfg.tapeColour);
  sp.set(SHORT.printColour, cfg.printColour);
  sp.set(SHORT.widthMm, String(cfg.widthMm));
  sp.set(SHORT.lengthM, String(cfg.lengthM));
  sp.set(SHORT.combo, cfg.layout.combo);
  if (cfg.layout.orientation !== DEFAULT_LAYOUT.orientation) sp.set(SHORT.orientation, cfg.layout.orientation);
  if (cfg.layout.repeat !== DEFAULT_LAYOUT.repeat) sp.set(SHORT.repeat, cfg.layout.repeat);
  if (cfg.layout.align !== DEFAULT_LAYOUT.align) sp.set(SHORT.align, cfg.layout.align);
  if (cfg.logoMode !== "original") sp.set(SHORT.logoMode, cfg.logoMode);
  if (cfg.layout.logoScale !== DEFAULT_LAYOUT.logoScale) sp.set(SHORT.logoScale, cfg.layout.logoScale.toFixed(2));
  if (cfg.layout.textScale !== DEFAULT_LAYOUT.textScale) sp.set(SHORT.textScale, cfg.layout.textScale.toFixed(2));
  if (cfg.layout.spacing !== DEFAULT_LAYOUT.spacing) sp.set(SHORT.spacing, cfg.layout.spacing.toFixed(2));
  if (cfg.material !== DEFAULT_CONFIG.material) sp.set(SHORT.material, cfg.material);
  if (cfg.productId) sp.set(SHORT.productId, cfg.productId);
  if (opts.includeText && cfg.text) sp.set("t", cfg.text);
  return sp;
}

function num(v: string | null): number | undefined {
  if (v === null) return undefined;
  const n = Number(v);
  return Number.isFinite(n) ? n : undefined;
}

/** Merge whitelisted, validated URL values onto a base config. Unknown values are ignored. */
export function configFromSearchParams(sp: URLSearchParams, base: DesignConfig = DEFAULT_CONFIG): DesignConfig | null {
  if (![...sp.keys()].some((k) => Object.values(SHORT).includes(k as never) || k === "t")) return null;
  const w = sp.get(SHORT.widthMm);
  const l = sp.get(SHORT.lengthM);
  const candidate: DesignConfig = {
    ...base,
    tapeColour: sp.get(SHORT.tapeColour) ?? base.tapeColour,
    printColour: sp.get(SHORT.printColour) ?? base.printColour,
    widthMm: w === NOT_SURE ? NOT_SURE : num(w) ?? base.widthMm,
    lengthM: l === NOT_SURE ? NOT_SURE : num(l) ?? base.lengthM,
    logoMode: (sp.get(SHORT.logoMode) as LogoMode) ?? base.logoMode,
    material: sp.get(SHORT.material) ?? base.material,
    productId: sp.get(SHORT.productId) ?? base.productId,
    text: (sp.get("t") ?? base.text).slice(0, TEXT_MAX),
    layout: {
      ...base.layout,
      combo: (sp.get(SHORT.combo) as Combo) ?? base.layout.combo,
      orientation: (sp.get(SHORT.orientation) as Orientation) ?? base.layout.orientation,
      repeat: (sp.get(SHORT.repeat) as RepeatStyle) ?? base.layout.repeat,
      align: (sp.get(SHORT.align) as Align) ?? base.layout.align,
      logoScale: num(sp.get(SHORT.logoScale)) ?? base.layout.logoScale,
      textScale: num(sp.get(SHORT.textScale)) ?? base.layout.textScale,
      spacing: num(sp.get(SHORT.spacing)) ?? base.layout.spacing,
    },
  };
  return parseConfig(candidate);
}

export const OPTIONS = { WIDTHS_MM, ROLL_LENGTHS_M, MATERIALS, QUANTITY_PRESETS };
