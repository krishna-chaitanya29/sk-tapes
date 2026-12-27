import type { MetadataRoute } from "next";
import { SITE_URL } from "@/config/site";
import { getProducts, getWork } from "@/lib/cms";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, work] = await Promise.all([getProducts(), getWork()]);

  const staticRoutes = [
    "",
    "/products",
    "/work",
    "/design",
    "/how-it-works",
    "/about",
    "/contact",
    "/faq",
    "/privacy",
    "/terms",
  ].map((path) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : path === "/design" ? 0.9 : 0.7,
  }));

  const productRoutes = products.map((p) => ({
    url: `${SITE_URL}/products/${p.slug}`,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  const workRoutes = work.map((w) => ({
    url: `${SITE_URL}/work/${w.slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return [...staticRoutes, ...productRoutes, ...workRoutes];
}
