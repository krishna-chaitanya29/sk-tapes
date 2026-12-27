/**
 * Content repository.
 *
 * - When NEXT_PUBLIC_SANITY_PROJECT_ID is set, content is read from Sanity via
 *   the public GROQ HTTP API (read token stays server-side).
 * - When the CMS is not configured or a request fails, bundled demo content is
 *   used so the website keeps working (graceful CMS outage handling).
 *
 * Results are cached with `use cache` and tagged "cms" so the Sanity webhook
 * (/api/revalidate) can refresh them on demand.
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
    if (!parsed.success) {
      console.error("[cms] content failed validation", parsed.error.issues.slice(0, 3));
      return null;
    }
    return parsed.data;
  } catch (err) {
    console.error("[cms] request failed – using bundled content", (err as Error).message);
    return null;
  }
}

function byOrder<T extends { order?: number }>(a: T, b: T) {
  return (a.order ?? 100) - (b.order ?? 100);
}

export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheTag("cms", "products");
  cacheLife("hours");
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
  const [remote, uploaded] = await Promise.all([
    sanityFetch(GROQ.work, z.array(workSchema)),
    readUploadedWork(),
  ]);
  const base = remote && remote.length > 0 ? remote : demoWork;
  const uploadedSlugs = new Set(uploaded.map((u) => u.slug));
  const merged = [...uploaded, ...base.filter((b) => !uploadedSlugs.has(b.slug))];
  // Real orders are only published with the customer's permission.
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
  const remote = await sanityFetch(GROQ.faqs, z.array(faqSchema));
  return (remote && remote.length > 0 ? remote : demoFaqs).sort(byOrder);
}

export async function getBusiness(): Promise<BusinessInfo> {
  "use cache";
  cacheTag("cms", "business");
  cacheLife("hours");
  const remote = await sanityFetch(GROQ.business, businessSchema.partial().nullable());
  if (!remote) return envBusiness;
  // CMS values override env values field-by-field; empty CMS fields fall back.
  const merged = { ...envBusiness };
  for (const [k, v] of Object.entries(remote)) {
    if (v !== undefined && v !== null && v !== "" && !(Array.isArray(v) && v.length === 0)) {
      (merged as Record<string, unknown>)[k] = v;
    }
  }
  return merged;
}

export async function getHomeContent(): Promise<HomeContent> {
  "use cache";
  cacheTag("cms", "home");
  cacheLife("hours");
  const remote = await sanityFetch(GROQ.home, z.record(z.string(), z.unknown()).nullable());
  if (!remote) return demoHome;
  const pick = <K extends keyof HomeContent>(key: K): HomeContent[K] => {
    const v = remote[key as string];
    if (v === undefined || v === null || (Array.isArray(v) && v.length === 0 && key !== "testimonials" && key !== "production")) {
      return demoHome[key];
    }
    return v as HomeContent[K];
  };
  return {
    heroEyebrow: pick("heroEyebrow"),
    heroTitle: pick("heroTitle"),
    heroBody: pick("heroBody"),
    heroNote: pick("heroNote"),
    steps: pick("steps"),
    capabilities: pick("capabilities"),
    industries: pick("industries"),
    production: pick("production"),
    testimonials: pick("testimonials"),
  };
}
