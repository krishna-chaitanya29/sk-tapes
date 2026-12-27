/**
 * Business & site configuration.
 *
 * Precedence for contact information (single source of truth at runtime):
 *   1. Sanity CMS "Business settings" document (when the CMS is connected)
 *   2. NEXT_PUBLIC_* environment variables (below)
 *   3. Empty – the UI hides or disables the related action. Nothing is invented.
 *
 * See docs/CONFIGURATION.md.
 */
import type { BusinessInfo } from "@/types/content";

function clean(value: string | undefined): string | undefined {
  const v = value?.trim();
  return v ? v : undefined;
}

/** Digits only, international format without "+" (e.g. 919876543210). */
export function normalisePhoneDigits(value: string | undefined): string | undefined {
  if (!value) return undefined;
  const digits = value.replace(/\D/g, "");
  return digits.length >= 10 && digits.length <= 15 ? digits : undefined;
}

export const SITE_URL = (clean(process.env.NEXT_PUBLIC_SITE_URL) ?? "http://localhost:3000").replace(/\/$/, "");

/** Demo mode labels sample content and prevents search indexing. Defaults to ON. */
export const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE !== "false";

export const envBusiness: BusinessInfo = {
  name: clean(process.env.NEXT_PUBLIC_BUSINESS_NAME) ?? "SK Tapes",
  tagline: "Custom printed packaging tapes",
  description:
    "SK Tapes supplies custom printed packaging tapes – BOPP tapes printed with your logo, business name and brand colours – for businesses across India.",
  whatsappNumber: normalisePhoneDigits(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER),
  phoneNumber: clean(process.env.NEXT_PUBLIC_PHONE_NUMBER),
  email: clean(process.env.NEXT_PUBLIC_BUSINESS_EMAIL),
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
