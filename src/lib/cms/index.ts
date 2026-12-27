/**
 * Content repository for SK Tapezu.
 *
 * Precedence:
 *   1. Admin Panel overrides (/admin -> Vercel Blob or local data/site-overrides.json)
 *   2. Sanity CMS (when NEXT_PUBLIC_SANITY_PROJECT_ID is set)
 *   3. Bundled defaults in src/data/* and src/config/site.ts
 */
import { cacheLife, cacheTag } from "next/cache";
import { z } from "zod";
import { envBusiness } from "@/config/site";
import { demoFaqs, demoHome } from "@/data/content";
import { demoProducts } from "@/data/products";
import { demoWork } from "@/data/work";
import {
  businessSchema,
  faqSchema,
  productSchema,
  workSchema,
  type BusinessInfo,
  type Faq,
  type HomeContent,
  type Product,
  type WorkProject,
} from "@/types/content";
import { GROQ } from "./queries";
import { readUploadedWork } from "@/lib/work-uploads/store";
import { readSiteOverrides, type SiteImages } from "@/lib/admin-store";

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID?.trim();
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET?.trim() || "production";
const apiVersion = "2025-02-19";

export const cmsConfigured = Boolean(projectId && /^[a-z0-9-]+$/.test(projectId));

async function sanityFetch<T>(query: string, schema: z.ZodType<T>): Promise<T | null> {
  if (!cmsConfigured) return null;
  const token = process.env.SANITY_API_READ_TOKEN;
  const host = token ? "api.sanity.io" : "apicdn.sanity.io";
  const url = `https://${projectId}.${host}/v${apiVersion}/data/query/${dataset}?query=${encodeURIComponent(query)}&perspective=published`;
  try {
    const res = await fetch(url, {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`Sanity responded ${res.status}`);
    const json = (await res.json()) as { result: unknown };
    const parsed = schema.safeParse(json.result);
    if (!parsed.success) return null;
    return parsed.data;
  } catch (err) {
    console.error("[cms] request failed – using fallback content", (err as Error).message);
    return null;
  }
}

function byOrder<T extends { order?: number }>(a: T, b: T) {
  return (a.order ?? 100) - (b.order ?? 100);
}

export async function getSiteImages(): Promise<SiteImages> {
  "use cache";
  cacheTag("cms", "home");
  cacheLife("hours");
  const overrides = await readSiteOverrides();
  return {
    heroImage: overrides.images?.heroImage || "/images/hero/hero-roll.jpg",
    finalCtaImage: overrides.images?.finalCtaImage || "/images/hero/hero-roll.jpg",
  };
}

export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheTag("cms", "products");
  cacheLife("hours");
  const overrides = await readSiteOverrides();
  if (overrides.products && overrides.products.length > 0) {
    return overrides.products.filter((p) => p.published).sort(byOrder);
  }
  const remote = await sanityFetch(GROQ.products, z.array(productSchema));
  const list = remote && remote.length > 0 ? remote : demoProducts;
  return list.filter((p) => p.published).sort(byOrder);
}

export async function getProduct(slug: string): Promise<Product | undefined> {
  const all = await getProducts();
  return all.find((p) => p.slug === slug);
}

export async function getWork(): Promise<WorkProject[]> {
  "use cache";
  cacheTag("cms", "work");
  cacheLife("hours");
  const [overrides, remote, uploaded] = await Promise.all([
    readSiteOverrides(),
    sanityFetch(GROQ.work, z.array(workSchema)),
    readUploadedWork(),
  ]);
  const base =
    overrides.work && overrides.work.length > 0
      ? overrides.work
      : remote && remote.length > 0
        ? remote
        : demoWork;
  const uploadedSlugs = new Set(uploaded.map((u) => u.slug));
  const merged = [...uploaded, ...base.filter((b) => !uploadedSlugs.has(b.slug))];
  return merged.filter((w) => w.published && (w.isDemo || w.publishingApproved)).sort(byOrder);
}

export async function getWorkProject(slug: string): Promise<WorkProject | undefined> {
  const all = await getWork();
  return all.find((w) => w.slug === slug.toLowerCase());
}

export async function getFaqs(): Promise<Faq[]> {
  "use cache";
  cacheTag("cms", "faqs");
  cacheLife("hours");
  const overrides = await readSiteOverrides();
  if (overrides.faqs && overrides.faqs.length > 0) {
    return overrides.faqs.sort(byOrder);
  }
  const remote = await sanityFetch(GROQ.faqs, z.array(faqSchema));
  return (remote && remote.length > 0 ? remote : demoFaqs).sort(byOrder);
}

export async function getBusiness(): Promise<BusinessInfo> {
  "use cache";
  cacheTag("cms", "business");
  cacheLife("hours");
  const [overrides, remote] = await Promise.all([
    readSiteOverrides(),
    sanityFetch(GROQ.business, businessSchema.partial().nullable()),
  ]);
  const merged = { ...envBusiness };
  for (const src of [remote, overrides.business]) {
    if (!src) continue;
    for (const [k, v] of Object.entries(src)) {
      if (v !== undefined && v !== null && v !== "" && !(Array.isArray(v) && v.length === 0)) {
        (merged as Record<string, unknown>)[k] = v;
      }
    }
  }
  return merged;
}

export async function getHomeContent(): Promise<HomeContent> {
  "use cache";
  cacheTag("cms", "home");
  cacheLife("hours");
  const [overrides, remote] = await Promise.all([
    readSiteOverrides(),
    sanityFetch(GROQ.home, z.record(z.string(), z.unknown()).nullable()),
  ]);
  const base: HomeContent = {
    ...demoHome,
    ...(remote ? (remote as Partial<HomeContent>) : {}),
    ...(overrides.home ?? {}),
  };
  return {
    heroEyebrow: base.heroEyebrow || demoHome.heroEyebrow,
    heroTitle: base.heroTitle?.length ? base.heroTitle : demoHome.heroTitle,
    heroBody: base.heroBody || demoHome.heroBody,
    heroNote: base.heroNote ?? demoHome.heroNote,
    steps: base.steps?.length ? base.steps : demoHome.steps,
    capabilities: base.capabilities?.length ? base.capabilities : demoHome.capabilities,
    industries: base.industries?.length ? base.industries : demoHome.industries,
    production: base.production ?? demoHome.production,
    testimonials: base.testimonials ?? demoHome.testimonials,
  };
}
