import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { SITE_URL } from "@/config/site";
import { getBusiness, getProduct, getProducts, getWork } from "@/lib/cms";
import { ProductDetailClient } from "@/components/products/ProductDetailClient";

export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return { title: "Product Not Found" };
  return {
    title: product.name,
    description: product.shortDescription,
    alternates: { canonical: `${SITE_URL}/products/${product.slug}` },
    openGraph: {
      title: `${product.name} — SK Tapes`,
      description: product.shortDescription,
      url: `${SITE_URL}/products/${product.slug}`,
      images: [{ url: product.images[0].src, alt: product.images[0].alt }],
    },
  };
}

async function ProductContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [product, business, allProducts, allWork] = await Promise.all([
    getProduct(slug),
    getBusiness(),
    getProducts(),
    getWork(),
  ]);
  if (!product) notFound();

  const relatedProducts = allProducts
    .filter((p) => product.relatedProducts.includes(p.id) && p.id !== product.id)
    .slice(0, 3);
  const relatedWork = allWork.filter((w) => product.relatedWork.includes(w.slug)).slice(0, 3);
  const canonicalUrl = `${SITE_URL}/products/${product.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.images.map((i) => (i.src.startsWith("http") ? i.src : `${SITE_URL}${i.src}`)),
    brand: { "@type": "Brand", name: business.name },
    material: product.material,
  };

  return (
    <section className="py-8 sm:py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="container-x">
        {/* Breadcrumbs */}
        <nav aria-label="Breadcrumb" className="mb-6 text-xs font-semibold text-muted">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li><Link href="/" className="hover:text-navy-deep">Home</Link></li>
            <li aria-hidden="true">/</li>
            <li><Link href="/products" className="hover:text-navy-deep">Products</Link></li>
            <li aria-hidden="true">/</li>
            <li className="text-navy-deep" aria-current="page">{product.name}</li>
          </ol>
        </nav>

        <ProductDetailClient
          product={product}
          business={business}
          canonicalUrl={canonicalUrl}
        />

        {/* Related Completed Work */}
        {relatedWork.length > 0 && (
          <div className="mt-14 border-t border-line pt-10">
            <h2 className="h-card text-xl text-navy-deep">Examples of this tape</h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {relatedWork.map((w) => (
                <Link
                  key={w.ref}
                  href={`/work/${w.slug}`}
                  className="group overflow-hidden rounded-xl border border-line bg-white hover:shadow-soft"
                >
                  <div className="relative aspect-[4/3] bg-paper">
                    <Image
                      src={w.images[0].src}
                      alt={w.images[0].alt}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    <span className="ref-code absolute left-3 top-3 rounded bg-navy-deep/90 px-2 py-1 text-white">
                      {w.ref}
                    </span>
                  </div>
                  <div className="p-4">
                    <h3 className="font-display text-sm font-bold text-navy-deep">{w.title}</h3>
                    <p className="mt-0.5 text-xs text-muted">{w.material} · {w.printConfig}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="mt-14 border-t border-line pt-10">
            <h2 className="h-card text-xl text-navy-deep">Related tapes</h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {relatedProducts.map((p) => (
                <Link
                  key={p.id}
                  href={`/products/${p.slug}`}
                  className="group overflow-hidden rounded-xl border border-line bg-white hover:shadow-soft"
                >
                  <div className="relative aspect-[4/3] bg-paper">
                    <Image
                      src={p.images[0].src}
                      alt={p.images[0].alt}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover"
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="font-display text-sm font-bold text-navy-deep">{p.name}</h3>
                    <p className="mt-1 text-xs text-muted">{p.shortDescription}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default function ProductPage(props: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense
      fallback={
        <div className="container-x py-16">
          <div className="skeleton h-96 rounded-xl" />
        </div>
      }
    >
      <ProductContent params={props.params} />
    </Suspense>
  );
}
