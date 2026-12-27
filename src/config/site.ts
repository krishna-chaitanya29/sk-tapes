/**
 * Business & site configuration for SK Tapezu (Tapes World).
 *
 * Precedence for contact information:
 *   1. Sanity CMS "Business settings" document (when the CMS is connected)
 *   2. NEXT_PUBLIC_* environment variables
 *   3. Confirmed SK Tapezu defaults below
 */
import type { BusinessInfo } from "@/types/content";

function clean(value: string | undefined): string | undefined {
  const v = value?.trim();
  return v ? v : undefined;
}

/** Digits only, international format without "+" (e.g. 918374792976). */
export function normalisePhoneDigits(value: string | undefined): string | undefined {
  if (!value) return undefined;
  const digits = value.replace(/\D/g, "");
  return digits.length >= 10 && digits.length <= 15 ? digits : undefined;
}

export const SITE_URL = (clean(process.env.NEXT_PUBLIC_SITE_URL) ?? "https://sktapezu.vercel.app").replace(/\/$/, "");

/** Demo mode labels illustrative sample visuals. Defaults to false now that SK Tapezu details are live. */
export const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

export const envBusiness: BusinessInfo = {
  name: clean(process.env.NEXT_PUBLIC_BUSINESS_NAME) ?? "SK Tapezu",
  tagline: "Tapes World — Custom Tape Printing",
  description:
    "SK Tapezu (Tapes World) supplies 45-micron custom printed BOPP and packaging tapes with FREE cylinder charges and a low MOQ of just 2 boxes across India.",
  whatsappNumber: normalisePhoneDigits(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER) ?? "918374792976",
  phoneNumber: clean(process.env.NEXT_PUBLIC_PHONE_NUMBER) ?? "+91 83747 92976",
  email: clean(process.env.NEXT_PUBLIC_BUSINESS_EMAIL) ?? "sktapezu@gmail.com",
  address: clean(process.env.NEXT_PUBLIC_BUSINESS_ADDRESS),
  hours: clean(process.env.NEXT_PUBLIC_BUSINESS_HOURS),
  mapsUrl: clean(process.env.NEXT_PUBLIC_GOOGLE_MAPS_URL),
  gstin: undefined,
  social: [],
  logoUrl: undefined,
};

export const ANALYTICS_ID = clean(process.env.NEXT_PUBLIC_ANALYTICS_ID);

export const NAV_LINKS = [
  { href: "/products", label: "Products" },
  { href: "/work", label: "Our Work" },
  { href: "/design", label: "Design Your Tape" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/about", label: "About" },
] as const;
