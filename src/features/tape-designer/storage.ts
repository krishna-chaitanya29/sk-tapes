/**
 * Local-only persistence for the tape designer.
 * - Configuration is stored in sessionStorage so navigating between the homepage,
 *   product pages, WhatsApp and /design preserves the customer's work.
 * - Uploaded logo artwork stays in sessionStorage only unless the visitor
 *   explicitly opts in to saving on this device, and can be cleared in one tap.
 */
import { DEFAULT_CONFIG, parseConfig, type DesignConfig, type LogoAsset } from "./config";

const CONFIG_KEY = "sk-tape-design-v1";
const LOGO_KEY = "sk-tape-logo-v1";

export function loadSavedConfig(): DesignConfig {
  if (typeof window === "undefined") return DEFAULT_CONFIG;
  try {
    const raw = window.sessionStorage.getItem(CONFIG_KEY);
    if (!raw) return DEFAULT_CONFIG;
    return parseConfig(JSON.parse(raw)) ?? DEFAULT_CONFIG;
  } catch {
    return DEFAULT_CONFIG;
  }
}

export function saveConfig(cfg: DesignConfig) {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(CONFIG_KEY, JSON.stringify(cfg));
  } catch {
    /* quota or private mode */
  }
}

export function loadSavedLogo(): LogoAsset | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(LOGO_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as LogoAsset;
    if (typeof parsed?.dataUrl === "string" && parsed.dataUrl.startsWith("data:image/png;base64,")) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveLogo(logo: LogoAsset | null) {
  if (typeof window === "undefined") return;
  try {
    if (!logo) window.sessionStorage.removeItem(LOGO_KEY);
    else window.sessionStorage.setItem(LOGO_KEY, JSON.stringify(logo));
  } catch {
    /* logo too large for sessionStorage – keep in memory only */
  }
}

export function clearAllSavedDesign() {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(CONFIG_KEY);
    window.sessionStorage.removeItem(LOGO_KEY);
  } catch {
    /* ignore */
  }
}
