/**
 * Tape options used by the designer, colour explorer and filters.
 * These are DEVELOPMENT VALUES. Replace with options confirmed by SK Tapes
 * (or manage them in the CMS). Nothing here is presented as confirmed stock.
 */

export interface TapeColour {
  id: string;
  name: string;
  hex: string;
  /** Clear film – rendered with real transparency. */
  transparent?: boolean;
  /** Matte paper look instead of glossy BOPP. */
  paper?: boolean;
  /** Ink colours that print with good contrast on this tape. */
  suggestedInks: string[];
}

export interface InkColour {
  id: string;
  name: string;
  hex: string;
}

export const TAPE_COLOURS: TapeColour[] = [
  { id: "white", name: "White", hex: "#F7F7F4", suggestedInks: ["navy", "black", "red", "blue"] },
  { id: "brown", name: "Brown", hex: "#B9824A", suggestedInks: ["black", "white", "navy"] },
  { id: "transparent", name: "Transparent", hex: "#E9EEF0", transparent: true, suggestedInks: ["black", "red", "blue", "navy"] },
  { id: "red", name: "Red", hex: "#C8262C", suggestedInks: ["white", "black"] },
  { id: "blue", name: "Blue", hex: "#1D4ED8", suggestedInks: ["white", "yellow"] },
  { id: "navy", name: "Navy", hex: "#0B1F3A", suggestedInks: ["orange", "white", "yellow"] },
  { id: "yellow", name: "Yellow", hex: "#F6C324", suggestedInks: ["black", "navy", "red"] },
  { id: "green", name: "Green", hex: "#1F7A4D", suggestedInks: ["white", "yellow"] },
  { id: "black", name: "Black", hex: "#151515", suggestedInks: ["white", "yellow", "orange"] },
  { id: "orange", name: "Orange", hex: "#FF611A", suggestedInks: ["white", "navy", "black"] },
  { id: "kraft-paper", name: "Kraft paper", hex: "#B68A5C", paper: true, suggestedInks: ["black", "white", "green"] },
];

export const INK_COLOURS: InkColour[] = [
  { id: "black", name: "Black", hex: "#111111" },
  { id: "white", name: "White", hex: "#FFFFFF" },
  { id: "navy", name: "Navy", hex: "#0B1F3A" },
  { id: "blue", name: "Blue", hex: "#1E50C8" },
  { id: "red", name: "Red", hex: "#D02028" },
  { id: "green", name: "Green", hex: "#167A45" },
  { id: "orange", name: "Orange", hex: "#FF611A" },
  { id: "yellow", name: "Yellow", hex: "#FFD21F" },
];

export const WIDTHS_MM = [24, 36, 48, 72] as const;
export const ROLL_LENGTHS_M = [50, 65, 100] as const;
export const MATERIALS = ["BOPP film", "Paper tape"] as const;
export const PRINT_COLOUR_COUNTS = ["1 colour", "2 colours", "Multicolour"] as const;
export const QUANTITY_PRESETS = ["Under 100 rolls", "100–500 rolls", "500–2,000 rolls", "2,000+ rolls"] as const;

export const NOT_SURE = "not-sure";

export function tapeColourById(id: string | undefined): TapeColour | undefined {
  return TAPE_COLOURS.find((c) => c.id === id);
}
export function inkById(id: string | undefined): InkColour | undefined {
  return INK_COLOURS.find((c) => c.id === id);
}

/** Relative luminance (WCAG). */
export function luminance(hex: string): number {
  const h = hex.replace("#", "");
  const n = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const [r, g, b] = [0, 2, 4].map((i) => {
    const v = parseInt(n.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(a: string, b: string): number {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

/**
 * Effective background for contrast checks. Transparent tape sits on
 * kraft cardboard, so ink is judged against the carton colour.
 */
export function effectiveTapeHex(tape: TapeColour): string {
  return tape.transparent ? "#C49A6C" : tape.hex;
}

export type ContrastLevel = "good" | "low" | "poor";
export function printContrast(tape: TapeColour, ink: InkColour): { ratio: number; level: ContrastLevel } {
  const ratio = contrastRatio(effectiveTapeHex(tape), ink.hex);
  return { ratio, level: ratio >= 3 ? "good" : ratio >= 1.8 ? "low" : "poor" };
}
