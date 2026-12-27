"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Search, X } from "lucide-react";
import { tapeColourById } from "@/config/tape";
import type { WorkProject } from "@/types/content";

export function WorkGalleryClient({ items }: { items: WorkProject[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [colour, setColour] = useState("all");

  const categories = useMemo(() => Array.from(new Set(items.map((w) => w.category))), [items]);
  const colours = useMemo(() => Array.from(new Set(items.map((w) => w.tapeColour))), [items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((w) => {
      if (category !== "all" && w.category !== category) return false;
      if (colour !== "all" && w.tapeColour !== colour) return false;
      if (q) {
        const hay = `${w.ref} ${w.title} ${w.brand} ${w.category} ${w.material} ${w.industry ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, query, category, colour]);

  const hasFilters = query.trim() !== "" || category !== "all" || colour !== "all";

  return (
    <div>
      {/* Search by reference code + filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by reference (e.g. SK-001) or style…"
            aria-label="Search previous work"
            className="field pl-10"
          />
        </div>
        <div className="flex items-center gap-3 text-sm text-muted">
          <span>
            {filtered.length} {filtered.length === 1 ? "design" : "designs"}
          </span>
          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setCategory("all");
                setColour("all");
              }}
              className="inline-flex items-center gap-1 text-xs font-bold text-accent-ink hover:underline"
            >
              <X className="h-3.5 w-3.5" /> Clear
            </button>
          )}
        </div>
      </div>

      {/* Filter chips */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          aria-pressed={category === "all"}
          onClick={() => setCategory("all")}
          className="chip min-h-[38px] text-xs"
        >
          All types
        </button>
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={category === c}
            onClick={() => setCategory(c)}
            className="chip min-h-[38px] text-xs"
          >
            {c}
          </button>
        ))}
        <span className="mx-1 h-4 w-px bg-line" aria-hidden="true" />
        {colours.map((cid) => {
          const c = tapeColourById(cid);
          if (!c) return null;
          return (
            <button
              key={cid}
              type="button"
              aria-pressed={colour === cid}
              onClick={() => setColour(colour === cid ? "all" : cid)}
              className="chip min-h-[38px] text-xs"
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

      {/* Responsive 2-column mobile grid -> 3-column desktop grid */}
      {filtered.length === 0 ? (
        <div className="mt-10 rounded-xl border border-line bg-white p-10 text-center">
          <p className="font-display text-lg font-bold text-navy-deep">No designs match your search</p>
          <p className="mt-1 text-sm text-muted">Try clearing the filter or search another reference code.</p>
        </div>
      ) : (
        <div className="mt-7 grid grid-cols-2 gap-3.5 sm:gap-6 lg:grid-cols-3">
          {filtered.map((item) => (
            <Link
              key={item.ref}
              href={`/work/${item.slug}`}
              className="group overflow-hidden rounded-xl border border-line bg-white transition-shadow hover:shadow-soft"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-paper">
                <Image
                  src={item.images[0].src}
                  alt={item.images[0].alt}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <span className="ref-code absolute left-2 top-2 rounded bg-navy-deep/90 px-2 py-0.5 text-white sm:left-3 sm:top-3">
                  {item.ref}
                </span>
                {item.isDemo && (
                  <span className="demo-badge absolute bottom-2 left-2 hidden sm:inline-flex">
                    Sample
                  </span>
                )}
              </div>
              <div className="p-3 sm:p-4">
                <h2 className="font-display text-sm font-bold text-navy-deep group-hover:text-accent-ink sm:text-base">
                  {item.title}
                </h2>
                <p className="mt-0.5 text-xs text-muted">
                  {item.material} · {item.printConfig}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
