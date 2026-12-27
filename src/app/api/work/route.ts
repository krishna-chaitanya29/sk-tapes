import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { SITE_URL } from "@/config/site";
import { demoWork } from "@/data/work";
import {
  appendUploadedWork,
  detectImageExt,
  readUploadedWork,
  removeUploadedWork,
  saveWorkImage,
} from "@/lib/work-uploads/store";
import type { WorkProject } from "@/types/content";

const MAX_PHOTO_BYTES = 10 * 1024 * 1024; // 10 MB per photo
const MAX_PHOTOS = 6;

function verifyUploadKey(req: NextRequest, formKey?: string | null): { ok: boolean; status?: number; error?: string } {
  const configured = process.env.ADMIN_UPLOAD_KEY?.trim();
  const expected = configured || (process.env.NODE_ENV === "development" ? "sktapezu-admin" : "");
  if (!expected) {
    return {
      ok: false,
      status: 503,
      error: "ADMIN_UPLOAD_KEY is not configured in Vercel Environment Variables.",
    };
  }
  const provided = (req.headers.get("x-upload-key") || formKey || "").trim();
  if (!provided || provided !== expected) {
    return { ok: false, status: 401, error: "Invalid upload key." };
  }
  return { ok: true };
}

function nextReferenceCode(existing: WorkProject[]): string {
  const all = [...existing, ...demoWork];
  let max = 0;
  for (const w of all) {
    const m = /^SK-(\d+)$/i.exec(w.ref);
    if (m) max = Math.max(max, Number(m[1]));
  }
  return `SK-${String(max + 1).padStart(3, "0")}`;
}

export async function GET() {
  const items = await readUploadedWork();
  return NextResponse.json({ count: items.length, items });
}

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();
    const auth = verifyUploadKey(req, String(form.get("uploadKey") ?? ""));
    if (!auth.ok) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const title = String(form.get("title") ?? "").trim();
    if (!title || title.length > 100) {
      return NextResponse.json(
        { error: "Please enter a short design title (1–100 characters)." },
        { status: 400 },
      );
    }

    const files = form
      .getAll("photos")
      .filter((v): v is File => v instanceof File && v.size > 0);
    if (files.length === 0) {
      return NextResponse.json({ error: "Please attach at least one photo (PNG, JPG or WebP)." }, { status: 400 });
    }
    if (files.length > MAX_PHOTOS) {
      return NextResponse.json({ error: `You can upload up to ${MAX_PHOTOS} photos at a time.` }, { status: 400 });
    }

    const existing = await readUploadedWork();
    const rawRef = String(form.get("ref") ?? "").trim().toUpperCase();
    const ref = /^SK-\d{3,5}$/.test(rawRef) ? rawRef : nextReferenceCode(existing);
    const slug = ref.toLowerCase();

    const images: WorkProject["images"] = [];
    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      if (f.size > MAX_PHOTO_BYTES) {
        return NextResponse.json(
          { error: `Photo "${f.name}" is larger than 10 MB.` },
          { status: 400 },
        );
      }
      const buf = Buffer.from(await f.arrayBuffer());
      const ext = detectImageExt(new Uint8Array(buf.subarray(0, 16)));
      if (!ext) {
        return NextResponse.json(
          { error: `File "${f.name}" is not a valid PNG, JPG or WebP image.` },
          { status: 400 },
        );
      }
      const url = await saveWorkImage(buf, ext, slug, i + 1);
      images.push({
        src: url,
        alt: `${title} — custom printed packaging tape by SK Tapezu (${ref})`,
        illustrative: false,
      });
    }

    const widthRaw = Number(form.get("widthMm"));
    const project: WorkProject = {
      ref,
      slug,
      title,
      brand: String(form.get("brand") ?? "").trim() || "SK Tapezu Customer Order",
      summary:
        String(form.get("summary") ?? "").trim() ||
        `Custom printed 45-micron packaging tape (${ref}) printed by SK Tapezu (Tapes World).`,
      images,
      productId: "custom-printed-bopp",
      category: String(form.get("category") ?? "").trim() || "Printed BOPP",
      industry: String(form.get("industry") ?? "").trim() || undefined,
      tapeColour: String(form.get("tapeColour") ?? "").trim() || "white",
      printColour: String(form.get("printColour") ?? "").trim() || "navy",
      printConfig: String(form.get("printConfig") ?? "").trim() || "1 colour",
      material: String(form.get("material") ?? "").trim() || "BOPP film (45 Micron)",
      widthMm: Number.isFinite(widthRaw) && widthRaw >= 12 && widthRaw <= 120 ? widthRaw : 48,
      relatedProducts: ["custom-printed-bopp"],
      featured: form.get("featured") !== "false",
      published: true,
      publishingApproved: true,
      isDemo: false,
      order: 1,
    };

    await appendUploadedWork(project);
    revalidateTag("work", "max");
    revalidateTag("cms", "max");

    return NextResponse.json(
      {
        ok: true,
        project,
        shareUrl: `${SITE_URL}/work/${project.slug}`,
      },
      { status: 201 },
    );
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message || "Upload failed." },
      { status: 500 },
    );
  }
}

export async function DELETE(req: NextRequest) {
  const auth = verifyUploadKey(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const ref = req.nextUrl.searchParams.get("ref");
  if (!ref) {
    return NextResponse.json({ error: "Missing ?ref=SK-XXX query parameter." }, { status: 400 });
  }
  const removed = await removeUploadedWork(ref);
  if (!removed) {
    return NextResponse.json({ error: "Uploaded project not found." }, { status: 404 });
  }
  revalidateTag("work", "max");
  revalidateTag("cms", "max");
  return NextResponse.json({ ok: true, removed: ref });
}
