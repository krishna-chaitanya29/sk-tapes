import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import {
  hasBlobStorage,
  readSiteOverrides,
  verifyAdminKey,
  writeSiteOverrides,
  type SiteOverrides,
} from "@/lib/admin-store";
import { getBusiness, getFaqs, getHomeContent, getProducts, getSiteImages, getWork } from "@/lib/cms";

export async function GET(req: NextRequest) {
  const auth = verifyAdminKey(req.headers.get("x-admin-key"));
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const [business, home, images, products, work, faqs] = await Promise.all([
    getBusiness(),
    getHomeContent(),
    getSiteImages(),
    getProducts(),
    getWork(),
    getFaqs(),
  ]);

  return NextResponse.json({
    ok: true,
    storageMode: hasBlobStorage() ? "vercel-blob" : process.env.VERCEL ? "unconfigured-vercel" : "local-disk",
    data: { business, home, images, products, work, faqs },
  });
}

export async function PUT(req: NextRequest) {
  try {
    const auth = verifyAdminKey(req.headers.get("x-admin-key"));
    if (!auth.ok) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const body = (await req.json()) as Partial<SiteOverrides>;
    const current = await readSiteOverrides();
    const merged: SiteOverrides = {
      ...current,
      ...(body.business !== undefined ? { business: body.business } : {}),
      ...(body.home !== undefined ? { home: { ...(current.home ?? {}), ...body.home } } : {}),
      ...(body.images !== undefined ? { images: { ...(current.images ?? {}), ...body.images } } : {}),
      ...(body.products !== undefined ? { products: body.products } : {}),
      ...(body.work !== undefined ? { work: body.work } : {}),
      ...(body.faqs !== undefined ? { faqs: body.faqs } : {}),
    };

    const saved = await writeSiteOverrides(merged);

    for (const tag of ["cms", "business", "home", "products", "work", "faqs"]) {
      revalidateTag(tag, "max");
    }
    for (const p of ["/", "/products", "/work", "/about", "/contact", "/faq", "/how-it-works", "/design"]) {
      revalidatePath(p);
    }

    return NextResponse.json({ ok: true, updatedAt: saved.updatedAt });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message || "Failed to save changes." },
      { status: 500 },
    );
  }
}
