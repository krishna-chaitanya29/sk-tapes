import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";

/**
 * On-demand cache revalidation webhook for Sanity CMS.
 * Configure a Sanity webhook to POST here with header `x-revalidation-secret`.
 */
export async function POST(req: NextRequest) {
  const secret = process.env.SANITY_REVALIDATION_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "Revalidation not configured" }, { status: 503 });
  }
  const provided = req.headers.get("x-revalidation-secret");
  if (!provided || provided !== secret) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let tag = "cms";
  try {
    const body = (await req.json()) as { _type?: string };
    if (body._type === "product") tag = "products";
    else if (body._type === "work") tag = "work";
    else if (body._type === "faq") tag = "faqs";
    else if (body._type === "businessSettings") tag = "business";
    else if (body._type === "homePage") tag = "home";
  } catch {
    /* revalidate all cms content */
  }

  revalidateTag(tag, "max");
  revalidateTag("cms", "max");
  return NextResponse.json({ revalidated: true, tag });
}
