/**
 * Provider-independent analytics layer.
 *
 * - Disabled unless NEXT_PUBLIC_ANALYTICS_ID is set AND the visitor consents.
 * - Only whitelisted, non-personal properties are forwarded. Uploaded logos,
 *   typed company names, message text and phone numbers are never sent.
 * - WhatsApp/call clicks are *outbound intent*, not confirmed conversations.
 */
export type AnalyticsEvent =
  | "homepage_view"
  | "product_view"
  | "portfolio_view"
  | "product_filter_used"
  | "designer_started"
  | "logo_selected"
  | "tape_colour_changed"
  | "preview_mode_changed"
  | "design_completed"
  | "design_downloaded"
  | "product_shared"
  | "product_link_copied"
  | "whatsapp_clicked"
  | "call_clicked"
  | "directions_clicked";

const ALLOWED_PROPS = ["product_id", "portfolio_ref", "page_type", "placement", "preview_mode", "category", "colour", "method"] as const;
type AllowedProp = (typeof ALLOWED_PROPS)[number];
export type EventProps = Partial<Record<AllowedProp, string>>;

type Provider = (event: AnalyticsEvent, props: EventProps) => void;

const providers: Provider[] = [];
const CONSENT_KEY = "sk-analytics-consent";

export function registerAnalyticsProvider(p: Provider) {
  providers.push(p);
}

export function hasConsent(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(CONSENT_KEY) === "granted";
  } catch {
    return false;
  }
}

export function setConsent(granted: boolean) {
  try {
    window.localStorage.setItem(CONSENT_KEY, granted ? "granted" : "denied");
  } catch {
    /* storage unavailable */
  }
}

export function sanitiseProps(props: Record<string, unknown> = {}): EventProps {
  const out: EventProps = {};
  for (const key of ALLOWED_PROPS) {
    const v = props[key];
    if (typeof v === "string" && v.length <= 80) out[key] = v;
  }
  return out;
}

export function track(event: AnalyticsEvent, props: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  const safe = sanitiseProps(props);
  if (process.env.NODE_ENV === "development" && process.env.NEXT_PUBLIC_DEBUG_ANALYTICS === "true") {
    console.info("[analytics]", event, safe);
  }
  if (!hasConsent()) return;
  for (const p of providers) {
    try {
      p(event, safe);
    } catch {
      /* never break the UI for analytics */
    }
  }
}
