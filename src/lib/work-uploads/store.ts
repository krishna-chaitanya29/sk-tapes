/**
 * Persistent storage for owner-uploaded completed work photos.
 * - Production (Vercel): works with BOTH Private and Public Vercel Blob stores.
 * - Local / Node server: stores files in `public/uploads/work/` and metadata
 *   in `data/uploaded-work.json`.
 */
import { promises as fs } from "node:fs";
import path from "node:path";
import { get, list, put } from "@vercel/blob";
import type { WorkProject } from "@/types/content";

const BLOB_INDEX_PATH = "work/index.json";
const LOCAL_INDEX_PATH = path.join(process.cwd(), "data", "uploaded-work.json");
const LOCAL_UPLOAD_DIR = path.join(process.cwd(), "public", "uploads", "work");

export function hasBlobStorage(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN?.trim());
}

async function putBlobFlexible(
  pathname: string,
  body: string | Buffer,
  contentType: string,
  allowOverwrite = false,
): Promise<{ pathname: string; url: string; access: "private" | "public" }> {
  try {
    const blob = await put(pathname, body, {
      access: "private",
      addRandomSuffix: false,
      allowOverwrite,
      contentType,
    });
    return { pathname: blob.pathname, url: blob.url, access: "private" };
  } catch (err) {
    const msg = (err as Error).message || "";
    if (/public|private/i.test(msg)) {
      const blob = await put(pathname, body, {
        access: "public",
        addRandomSuffix: false,
        allowOverwrite,
        contentType,
      });
      return { pathname: blob.pathname, url: blob.url, access: "public" };
    }
    throw err;
  }
}

export async function readUploadedWork(): Promise<WorkProject[]> {
  if (hasBlobStorage()) {
    try {
      const res = await get(BLOB_INDEX_PATH, { access: "private" });
      if (res && res.statusCode === 200 && res.stream) {
        const text = await new Response(res.stream).text();
        const data = JSON.parse(text) as WorkProject[];
        return Array.isArray(data) ? data : [];
      }
    } catch {
      try {
        const { blobs } = await list({ prefix: BLOB_INDEX_PATH, limit: 1 });
        const idx = blobs.find((b) => b.pathname === BLOB_INDEX_PATH);
        if (!idx) return [];
        const res = await fetch(idx.url, { cache: "no-store", signal: AbortSignal.timeout(6000) });
        if (!res.ok) return [];
        const data = (await res.json()) as WorkProject[];
        return Array.isArray(data) ? data : [];
      } catch {
        return [];
      }
    }
    return [];
  }

  try {
    const raw = await fs.readFile(LOCAL_INDEX_PATH, "utf8");
    const data = JSON.parse(raw) as WorkProject[];
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

async function writeUploadedWork(items: WorkProject[]): Promise<void> {
  const payload = JSON.stringify(items, null, 2);
  if (hasBlobStorage()) {
    await putBlobFlexible(BLOB_INDEX_PATH, payload, "application/json", true);
    return;
  }

  await fs.mkdir(path.dirname(LOCAL_INDEX_PATH), { recursive: true });
  await fs.writeFile(LOCAL_INDEX_PATH, payload, "utf8");
}

export async function saveWorkImage(
  buffer: Buffer,
  ext: "jpg" | "png" | "webp",
  slug: string,
  index: number,
): Promise<string> {
  const filename = `${slug}-${Date.now()}-${index}.${ext}`;
  const mime = ext === "png" ? "image/png" : ext === "webp" ? "image/webp" : "image/jpeg";

  if (hasBlobStorage()) {
    const res = await putBlobFlexible(`work/images/${filename}`, buffer, mime, false);
    return res.access === "private"
      ? `/api/media?path=${encodeURIComponent(res.pathname)}`
      : res.url;
  }

  if (process.env.VERCEL) {
    throw new Error(
      "BLOB_READ_WRITE_TOKEN is not configured on Vercel. Enable Vercel Blob in Storage settings so uploaded photos persist.",
    );
  }

  await fs.mkdir(LOCAL_UPLOAD_DIR, { recursive: true });
  await fs.writeFile(path.join(LOCAL_UPLOAD_DIR, filename), buffer);
  return `/uploads/work/${filename}`;
}

export async function appendUploadedWork(project: WorkProject): Promise<WorkProject[]> {
  const existing = await readUploadedWork();
  const next = [project, ...existing.filter((w) => w.slug !== project.slug)];
  await writeUploadedWork(next);
  return next;
}

export async function removeUploadedWork(refOrSlug: string): Promise<boolean> {
  const key = refOrSlug.trim().toLowerCase();
  const existing = await readUploadedWork();
  const next = existing.filter((w) => w.slug.toLowerCase() !== key && w.ref.toLowerCase() !== key);
  if (next.length === existing.length) return false;
  await writeUploadedWork(next);
  return true;
}

export function detectImageExt(bytes: Uint8Array): "png" | "jpg" | "webp" | null {
  if (bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) {
    return "png";
  }
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "jpg";
  }
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
    bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50
  ) {
    return "webp";
  }
  return null;
}
