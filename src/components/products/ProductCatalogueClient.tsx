"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { tapeColourById } from "@/config/tape";
import { messages } from "@/lib/whatsapp";
import { track } from "@/lib/analytics";
import { WhatsAppButton } from "@/components/whatsapp/WhatsAppAction";
import type { BusinessInfo, Product } from "@/types/content";

export function ProductCatalogueClient({
  products,
  business,
}: {
  products: Product[];
  business: BusinessInfo;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("all");
  const [material, setMaterial] = useState<string>("all");
  const [colour, setColour] = useState<string>("all");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const categories = useMemo(() => Array.from(new Set(products.map((p) => p.category))), [products]);
  const materials = useMemo(() => Array.from(new Set(products.map((p) => p.material))), [products]);
  const colours = useMemo(
    () => Array.from(new Set(products.flatMap((p) => p.tapeColours))),
    [products],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (category !== "all" && p.category !== category) return false;
      if (material !== "all" && p.material !== material) return false;
      if (colour !== "all" && !p.tapeColours.includes(colour)) return false;
      if (q) {
        const hay = `${p.name} ${p.shortDescription} ${p.category} ${p.material} ${p.applications.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [products, query, category, material, colour]);

  const hasFilters = category !== "all" || material !== "all" || colour !== "all" || query.trim() !== "";
  const clearFilters = () => {
    setQuery("");
    setCategory("all");
    setMaterial("all");
    setColour("all");
  };

  return (
    <div>
      {/* Search + filter controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tapes, materials, uses…"
            aria-label="Search products"
            className="field pl-10"
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFiltersOpen((v) => !v)}
            aria-expanded={filtersOpen}
            className="btn btn-outline btn-sm sm:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" />
            <span>Filters</span>
          </button>
          <span className="text-sm font-medium text-muted">
            {filtered.length} {filtered.length === 1 ? "product" : "products"}
          </span>
          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1 text-xs font-bold text-accent-ink hover:underline"
            >
              <X className="h-3.5 w-3.5" /> Clear
            </button>
          )}
        </div>
      </div>

      {/* Category & material filter chips */}
      <div className={`mt-4 space-y-3 ${filtersOpen ? "block" : "hidden sm:block"}`}>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-muted">Category:</span>
          <button
            type="button"
            aria-pressed={category === "all"}
            onClick={() => setCategory("all")}
            className="chip min-h-[38px] text-xs"
          >
            All
          </button>
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={category === c}
              onClick={() => {
                setCategory(c);
                track("product_filter_used", { category: c });
              }}
              className="chip min-h-[38px] text-xs"
            >
              {c}
            </button>
          ))}
        </div>

        {materials.length > 1 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-muted">Material:</span>
            <button
              type="button"
              aria-pressed={material === "all"}
              onClick={() => setMaterial("all")}
              className="chip min-h-[38px] text-xs"
            >
              All
            </button>
            {materials.map((m) => (
              <button
                key={m}
                type="button"
                aria-pressed={material === m}
                onClick={() => setMaterial(m)}
                className="chip min-h-[38px] text-xs"
              >
                {m}
              </button>
            ))}
          </div>
        )}

        {colours.length > 1 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs font-bold uppercase tracking-wider text-muted">
              Tape colour:
            </span>
            <button
              type="button"
              aria-pressed={colour === "all"}
              onClick={() => setColour("all")}
              className="chip min-h-[36px] text-xs"
            >
              Any
            </button>
            {colours.map((cid) => {
              const c = tapeColourById(cid);
              if (!c) return null;
              return (
                <button
                  key={cid}
                  type="button"
                  aria-pressed={colour === cid}
                  onClick={() => {
                    setColour(cid);
                    track("product_filter_used", { colour: cid });
                  }}
                  className="chip min-h-[36px] text-xs"
                >
                  <span
                    className={`h-3 w-3 rounded-full border border-black/20 ${c.transparent ? "checker" : ""}`}
                    style={c.transparent ? undefined : { backgroundColor: c.hex }}
                  />
                  <span>{c.name}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Results grid */}
      {filtered.length === 0 ? (
        <div className="mt-10 rounded-xl border border-line bg-white p-10 text-center">
          <p className="font-display text-lg font-bold text-navy-deep">
            No matching tapes found
          </p>
          <p className="mt-1 text-sm text-muted">
            Try clearing your filters or message us directly for custom requirements.
          </p>
          <button type="button" onClick={clearFilters} className="btn btn-outline btn-sm mt-4">
            Clear all filters
          </button>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((product) => (
            <article
              key={product.id}
              className="flex flex-col overflow-hidden rounded-xl border border-line bg-white transition-shadow hover:shadow-soft"
            >
              <Link
                href={`/products/${product.slug}`}
                className="relative aspect-[4/3] w-full overflow-hidden bg-paper"
              >
                <Image
                  src={product.images[0].src}
                  alt={product.images[0].alt}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition-transform duration-500 hover:scale-[1.03]"
                />
                {product.isDemo && (
                  <span className="demo-badge absolute bottom-3 left-3">Sample visual</span>
                )}
              </Link>
              <div className="flex flex-1 flex-col p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-accent-ink">
                  {product.category}
                </p>
                <h2 className="h-card mt-1">
                  <Link href={`/products/${product.slug}`} className="hover:underline">
                    {product.name}
                  </Link>
                </h2>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">
                  {product.shortDescription}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5 text-xs text-muted">
                  <span>{product.material}</span>
                  {product.widthsMm.length > 0 && (
                    <span>· {product.widthsMm.join(" / ")} mm</span>
                  )}
                </div>
                <div className="mt-5 flex items-center gap-2">
                  <Link href={`/products/${product.slug}`} className="btn btn-outline btn-sm flex-1">
                    View Details
                  </Link>
                  <WhatsAppButton
                    business={business}
                    message={messages.product({ name: product.name })}
                    label="Request Quote"
                    className="btn btn-whatsapp btn-sm flex-1"
                    placement="catalogue_card"
                    productId={product.id}
                  />
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
