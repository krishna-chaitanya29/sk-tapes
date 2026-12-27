import { NextRequest, NextResponse } from "next/server";
import { get } from "@vercel/blob";

/**
 * Streams images stored in a Private Vercel Blob store safely to the browser.
 * Only serves paths under `admin/` or `work/images/` (no path traversal).
 */
export async function GET(req: NextRequest) {
  const pathname = req.nextUrl.searchParams.get("path")?.trim();
  if (
    !pathname ||
    pathname.includes("..") ||
    (!pathname.startsWith("admin/") && !pathname.startsWith("work/images/"))
  ) {
    return NextResponse.json({ error: "Invalid media path" }, { status: 400 });
  }

  try {
    const result = await get(pathname, { access: "private" });
    if (!result || result.statusCode !== 200 || !result.stream) {
      return NextResponse.json({ error: "Image not found" }, { status: 404 });
    }
    return new NextResponse(result.stream, {
      status: 200,
      headers: {
        "Content-Type": result.blob.contentType || "image/jpeg",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return NextResponse.json({ error: "Unable to load image" }, { status: 404 });
  }
}
