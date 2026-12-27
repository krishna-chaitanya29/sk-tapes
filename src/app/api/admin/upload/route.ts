import { NextRequest, NextResponse } from "next/server";
import { saveAdminImage, verifyAdminKey } from "@/lib/admin-store";
import { detectImageExt } from "@/lib/work-uploads/store";

const MAX_BYTES = 10 * 1024 * 1024; // 10 MB

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();
    const key = req.headers.get("x-admin-key") || String(form.get("adminKey") ?? "");
    const auth = verifyAdminKey(key);
    if (!auth.ok) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const file = form.get("file");
    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json({ error: "Please select an image file." }, { status: 400 });
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: "Image must be under 10 MB." }, { status: 400 });
    }

    const buf = Buffer.from(await file.arrayBuffer());
    const ext = detectImageExt(new Uint8Array(buf.subarray(0, 16)));
    if (!ext) {
      return NextResponse.json(
        { error: "Unsupported image format. Please upload PNG, JPG or WebP." },
        { status: 400 },
      );
    }

    const folder = String(form.get("folder") ?? "general");
    const url = await saveAdminImage(buf, ext, folder);
    return NextResponse.json({ ok: true, url }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message || "Image upload failed." },
      { status: 500 },
    );
  }
}
