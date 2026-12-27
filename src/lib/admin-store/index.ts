/**
 * Persistent site-content & image store for the SK Tapezu Admin Panel (/admin).
 * - Production (Vercel): stores JSON & uploaded images in Vercel Blob (`BLOB_READ_WRITE_TOKEN`).
 * - Local dev: stores JSON in `data/site-overrides.json` and images in `public/uploads/admin/`.
 */
import { promises as fs } from "node:fs";
import path from "node:path";
import { list, put } from "@vercel/blob";
import type { BusinessInfo, Faq, HomeContent, Product, WorkProject } from "@/types/content";

export interface SiteImages {
  heroImage?: string;
  finalCtaImage?: string;
}

export interface SiteOverrides {
  business?: Partial<BusinessInfo>;
  home?: Partial<HomeContent>;
  images?: SiteImages;
  products?: Product[];
  work?: WorkProject[];
  faqs?: Faq[];
  updatedAt?: string;
}

const BLOB_OVERRIDES_PATH = "admin/site-overrides.json";
const LOCAL_OVERRIDES_PATH = path.join(process.cwd(), "data", "site-overrides.json");
const LOCAL_UPLOAD_DIR = path.join(process.cwd(), "public", "uploads", "admin");

export function hasBlobStorage(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN?.trim());
}

export function verifyAdminKey(provided: string | null | undefined): {
  ok: boolean;
  status?: number;
  error?: string;
} {
  const configured = process.env.ADMIN_UPLOAD_KEY?.trim();
  const expected = configured || (process.env.NODE_ENV === "development" ? "sktapezu-admin" : "");
  if (!expected) {
    return {
      ok: false,
      status: 503,
      error:
        "ADMIN_UPLOAD_KEY is not set in Vercel Environment Variables. Add ADMIN_UPLOAD_KEY in Vercel Settings -> Environment Variables and redeploy.",
    };
  }
  if (!provided || provided.trim() !== expected) {
    return { ok: false, status: 401, error: "Incorrect admin key." };
  }
  return { ok: true };
}

export async function readSiteOverrides(): Promise<SiteOverrides> {
  if (hasBlobStorage()) {
    try {
      const { blobs } = await list({ prefix: BLOB_OVERRIDES_PATH, limit: 1 });
      const file = blobs.find((b) => b.pathname === BLOB_OVERRIDES_PATH);
      if (!file) return {};
      const res = await fetch(file.url, { cache: "no-store", signal: AbortSignal.timeout(6000) });
      if (!res.ok) return {};
      const data = (await res.json()) as SiteOverrides;
      return data && typeof data === "object" ? data : {};
    } catch (err) {
      console.error("[admin-store] blob read failed:", (err as Error).message);
      return {};
    }
  }

  try {
    const raw = await fs.readFile(LOCAL_OVERRIDES_PATH, "utf8");
    const data = JSON.parse(raw) as SiteOverrides;
    return data && typeof data === "object" ? data : {};
  } catch {
    return {};
  }
}

export async function writeSiteOverrides(next: SiteOverrides): Promise<SiteOverrides> {
  const payload: SiteOverrides = { ...next, updatedAt: new Date().toISOString() };
  const serialized = JSON.stringify(payload, null, 2);

  if (hasBlobStorage()) {
    await put(BLOB_OVERRIDES_PATH, serialized, {
      access: "public",
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: "application/json",
    });
    return payload;
  }

  if (process.env.VERCEL) {
    throw new Error(
      "Vercel Blob storage is not connected yet. In Vercel Dashboard -> Storage -> Create Blob Store to enable saving changes.",
    );
  }

  await fs.mkdir(path.dirname(LOCAL_OVERRIDES_PATH), { recursive: true });
  await fs.writeFile(LOCAL_OVERRIDES_PATH, serialized, "utf8");
  return payload;
}

export async function saveAdminImage(
  buffer: Buffer,
  ext: "png" | "jpg" | "webp",
  folder = "general",
): Promise<string> {
  const safeFolder = folder.replace(/[^a-z0-9-_]/gi, "").toLowerCase() || "general";
  const filename = `${safeFolder}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
  const mime = ext === "png" ? "image/png" : ext === "webp" ? "image/webp" : "image/jpeg";

  if (hasBlobStorage()) {
    const blob = await put(`admin/${safeFolder}/${filename}`, buffer, {
      access: "public",
      contentType: mime,
    });
    return blob.url;
  }

  if (process.env.VERCEL) {
    throw new Error(
      "Vercel Blob storage is not connected yet. In Vercel Dashboard -> Storage -> Create Blob Store to enable image uploads.",
    );
  }

  await fs.mkdir(LOCAL_UPLOAD_DIR, { recursive: true });
  await fs.writeFile(path.join(LOCAL_UPLOAD_DIR, filename), buffer);
  return `/uploads/admin/${filename}`;
}
