"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Expand, X, ZoomIn, ZoomOut } from "lucide-react";
import type { ContentImage } from "@/types/content";

export function ProductGallery({
  images,
  badge,
}: {
  images: ContentImage[];
  badge?: string;
}) {
  const [index, setIndex] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const [zoomed, setZoomed] = useState(false);

  const current = images[index] ?? images[0];

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightbox(false);
        setZoomed(false);
      } else if (e.key === "ArrowRight") {
        setIndex((i) => (i + 1) % images.length);
        setZoomed(false);
      } else if (e.key === "ArrowLeft") {
        setIndex((i) => (i - 1 + images.length) % images.length);
        setZoomed(false);
      }
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [lightbox, images.length]);

  return (
    <div className="space-y-3">
      {/* Main image */}
      <div className="group relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-line bg-paper">
        <Image
          src={current.src}
          alt={current.alt}
          fill
          sizes="(max-width: 1024px) 100vw, 55vw"
          className="object-cover"
          priority
        />

        {badge && (
          <span className="demo-badge absolute left-3 top-3">{badge}</span>
        )}

        <button
          type="button"
          onClick={() => setLightbox(true)}
          className="absolute bottom-3 right-3 inline-flex h-10 items-center gap-1.5 rounded-md bg-white/90 px-3 text-xs font-bold text-navy-deep shadow-xs backdrop-blur-xs hover:bg-white"
          aria-label="Open full-screen image viewer"
        >
          <Expand className="h-4 w-4" aria-hidden="true" />
          <span>Enlarge</span>
        </button>

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => setIndex((i) => (i - 1 + images.length) % images.length)}
              className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-navy-deep shadow-xs hover:bg-white"
              aria-label="Previous image"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setIndex((i) => (i + 1) % images.length)}
              className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-navy-deep shadow-xs hover:bg-white"
              aria-label="Next image"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="flex gap-2.5 overflow-x-auto pb-1">
          {images.map((img, i) => (
            <button
              key={img.src + i}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`View image ${i + 1}`}
              aria-pressed={i === index}
              className={`relative h-16 w-20 shrink-0 overflow-hidden rounded-md border-2 transition-all ${
                i === index ? "border-navy-deep" : "border-transparent opacity-75 hover:opacity-100"
              }`}
            >
              <Image src={img.src} alt="" fill sizes="80px" className="object-cover" />
            </button>
          ))}
        </div>
      )}

      {/* Fullscreen Lightbox */}
      {lightbox && (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-navy-deep/95 p-4 text-white"
          role="dialog"
          aria-modal="true"
          aria-label="Full-screen product image"
        >
          <div className="flex items-center justify-between gap-4">
            <span className="text-sm font-semibold text-white/80">
              {index + 1} / {images.length}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setZoomed((z) => !z)}
                className="flex h-10 w-10 items-center justify-center rounded-md bg-white/10 text-white hover:bg-white/20"
                aria-label={zoomed ? "Zoom out" : "Zoom in"}
              >
                {zoomed ? <ZoomOut className="h-5 w-5" /> : <ZoomIn className="h-5 w-5" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  setLightbox(false);
                  setZoomed(false);
                }}
                className="flex h-10 w-10 items-center justify-center rounded-md bg-white/10 text-white hover:bg-white/20"
                aria-label="Close viewer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div className="relative flex flex-1 items-center justify-center overflow-auto py-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={current.src}
              alt={current.alt}
              onClick={() => setZoomed((z) => !z)}
              className={`max-h-full rounded-lg transition-transform duration-200 ${
                zoomed ? "scale-150 cursor-zoom-out" : "max-w-full cursor-zoom-in object-contain"
              }`}
            />
          </div>

          {images.length > 1 && (
            <div className="flex items-center justify-center gap-3 pb-2">
              <button
                type="button"
                onClick={() => {
                  setIndex((i) => (i - 1 + images.length) % images.length);
                  setZoomed(false);
                }}
                className="btn btn-outline-light btn-sm"
              >
                <ChevronLeft className="h-4 w-4" /> Previous
              </button>
              <button
                type="button"
                onClick={() => {
                  setIndex((i) => (i + 1) % images.length);
                  setZoomed(false);
                }}
                className="btn btn-outline-light btn-sm"
              >
                Next <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
