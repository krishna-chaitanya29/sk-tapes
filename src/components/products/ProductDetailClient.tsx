"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Palette } from "lucide-react";
import { inkById, tapeColourById, QUANTITY_PRESETS } from "@/config/tape";
import { messages } from "@/lib/whatsapp";
import { track } from "@/lib/analytics";
import { ProductGallery } from "@/components/shared/ImageLightbox";
import { ShareButton } from "@/components/shared/ShareButton";
import { CallButton, WhatsAppButton } from "@/components/whatsapp/WhatsAppAction";
import { MobileBarSync } from "@/components/layout/MobileBarContext";
import type { BusinessInfo, Product } from "@/types/content";

export function ProductDetailClient({
  product,
  business,
  canonicalUrl,
}: {
  product: Product;
  business: BusinessInfo;
  canonicalUrl: string;
}) {
  const [selectedTape, setSelectedTape] = useState(
    product.designerPreset?.tapeColour ?? product.tapeColours[0] ?? "white",
  );
  const [selectedInk, setSelectedInk] = useState(
    product.designerPreset?.printColour && product.designerPreset.printColour !== "original"
      ? product.designerPreset.printColour
      : product.printColours[0] ?? "",
  );
  const [selectedWidth, setSelectedWidth] = useState<number | undefined>(
    product.designerPreset?.widthMm ?? product.widthsMm[0],
  );
  const [selectedLength, setSelectedLength] = useState<number | undefined>(
    product.rollLengthsM[1] ?? product.rollLengthsM[0],
  );
  const [quantity, setQuantity] = useState("");

  useEffect(() => {
    track("product_view", { product_id: product.id, category: product.category });
  }, [product.id, product.category]);

  const tapeName = tapeColourById(selectedTape)?.name ?? selectedTape;
  const inkName = selectedInk ? inkById(selectedInk)?.name ?? selectedInk : undefined;

  const waMessage = messages.product({
    name: product.name,
    tapeColour: tapeName,
    width: selectedWidth ? `${selectedWidth} mm` : undefined,
    length: selectedLength ? `${selectedLength} mtr` : undefined,
    printColour: inkName,
    quantity: quantity.trim() || undefined,
    url: canonicalUrl,
  });

  const designHref = `/design?tape=${encodeURIComponent(selectedTape)}${
    selectedInk ? `&ink=${encodeURIComponent(selectedInk)}` : ""
  }${selectedWidth ? `&w=${selectedWidth}` : ""}&p=${encodeURIComponent(product.id)}`;

  return (
    <>
      <MobileBarSync
        message={waMessage}
        label="Get Quote on WhatsApp"
        productId={product.id}
      />

      <div className="grid gap-8 lg:grid-cols-12 lg:items-start lg:gap-12">
        {/* Left: Gallery */}
        <div className="lg:col-span-6">
          <ProductGallery
            images={product.images}
            badge={product.isDemo ? "Sample visual" : undefined}
          />
        </div>

        {/* Right: Configurator & Actions */}
        <div className="lg:col-span-6">
          <p className="eyebrow">{product.category}</p>
          <h1 className="h-section mt-1.5">{product.name}</h1>
          {product.benefit && (
            <p className="mt-2 font-display text-base font-bold text-navy-deep/85">
              {product.benefit}
            </p>
          )}
          <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
            {product.description}
          </p>

          {/* Variations */}
          <div className="mt-6 space-y-5 rounded-xl border border-line bg-white p-5">
            {product.tapeColours.length > 0 && (
              <div>
                <div className="flex items-center justify-between">
                  <span className="field-label mb-0">Tape colour</span>
                  <span className="text-xs font-bold text-navy-deep">{tapeName}</span>
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {product.tapeColours.map((cid) => {
                    const c = tapeColourById(cid);
                    if (!c) return null;
                    const active = selectedTape === cid;
                    return (
                      <button
                        key={cid}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setSelectedTape(cid)}
                        className="chip min-h-[40px] text-xs"
                      >
                        <span
                          className={`h-3.5 w-3.5 rounded-full border border-black/20 ${c.transparent ? "checker" : ""}`}
                          style={c.transparent ? undefined : { backgroundColor: c.hex }}
                        />
                        <span>{c.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {product.printColours.length > 0 && (
              <div>
                <div className="flex items-center justify-between">
                  <span className="field-label mb-0">Print colour</span>
                  <span className="text-xs font-bold text-navy-deep">{inkName}</span>
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {product.printColours.map((iid) => {
                    const ink = inkById(iid);
                    if (!ink) return null;
                    return (
                      <button
                        key={iid}
                        type="button"
                        aria-pressed={selectedInk === iid}
                        onClick={() => setSelectedInk(iid)}
                        className="chip min-h-[40px] text-xs"
                      >
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-black/20"
                          style={{ backgroundColor: ink.hex }}
                        />
                        <span>{ink.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {product.widthsMm.length > 0 && (
              <div>
                <span className="field-label">Width</span>
                <div className="flex flex-wrap gap-2">
                  {product.widthsMm.map((w) => (
                    <button
                      key={w}
                      type="button"
                      aria-pressed={selectedWidth === w}
                      onClick={() => setSelectedWidth(w)}
                      className="chip min-h-[40px] text-xs"
                    >
                      {w} mm
                    </button>
                  ))}
                </div>
              </div>
            )}

            {product.rollLengthsM.length > 0 && (
              <div>
                <span className="field-label">Standard roll length (mtr)</span>
                <div className="flex flex-wrap gap-2">
                  {product.rollLengthsM.map((len) => (
                    <button
                      key={len}
                      type="button"
                      aria-pressed={selectedLength === len}
                      onClick={() => setSelectedLength(len)}
                      className="chip min-h-[40px] text-xs"
                    >
                      {len} mtr
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div>
              <label htmlFor="product-qty" className="field-label">
                Estimated quantity <span className="font-normal text-muted">(optional)</span>
              </label>
              <div className="mb-2 flex flex-wrap gap-1.5">
                {QUANTITY_PRESETS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    aria-pressed={quantity === q}
                    onClick={() => setQuantity(q)}
                    className="chip min-h-[36px] text-xs"
                  >
                    {q}
                  </button>
                ))}
              </div>
              <input
                id="product-qty"
                type="text"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="e.g. 2 boxes (MOQ)"
                className="field"
              />
            </div>

            <div className="flex flex-col gap-2.5 pt-1 sm:flex-row">
              <WhatsAppButton
                business={business}
                message={waMessage}
                label="Request Quote on WhatsApp"
                className="btn btn-whatsapp btn-lg flex-1"
                placement="product_detail"
                productId={product.id}
              />
              {product.printType !== "plain" && (
                <Link href={designHref} className="btn btn-dark btn-lg">
                  <Palette className="h-4 w-4" aria-hidden="true" />
                  <span>Preview Your Logo</span>
                </Link>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 border-t border-line pt-4">
              <ShareButton
                title={`${product.name} — SK Tapes`}
                text={product.shortDescription}
                url={canonicalUrl}
                label="Share Product"
                productId={product.id}
              />
              <CallButton
                business={business}
                label="Call SK Tapes"
                className="btn btn-outline btn-sm"
                placement="product_detail"
              />
            </div>
          </div>

          {/* Specifications */}
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="card p-4">
              <h2 className="text-xs font-bold uppercase tracking-wider text-muted">
                Specifications
              </h2>
              <dl className="mt-3 space-y-2 text-sm">
                <div className="flex justify-between gap-2">
                  <dt className="text-muted">Material</dt>
                  <dd className="font-semibold text-navy-deep">{product.material}</dd>
                </div>
                {product.widthsMm.length > 0 && (
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted">Widths</dt>
                    <dd className="font-semibold text-navy-deep">
                      {product.widthsMm.join(", ")} mm
                    </dd>
                  </div>
                )}
                {product.rollLengthsM.length > 0 && (
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted">Roll lengths</dt>
                    <dd className="font-semibold text-navy-deep">
                      {product.rollLengthsM.join(", ")} m
                    </dd>
                  </div>
                )}
                <div className="flex justify-between gap-2">
                  <dt className="text-muted">Pricing</dt>
                  <dd className="font-semibold text-navy-deep">Request a quote</dd>
                </div>
                {product.moq && (
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted">MOQ</dt>
                    <dd className="font-semibold text-navy-deep">{product.moq}</dd>
                  </div>
                )}
              </dl>
            </div>

            {product.applications.length > 0 && (
              <div className="card p-4">
                <h2 className="text-xs font-bold uppercase tracking-wider text-muted">
                  Common applications
                </h2>
                <ul className="mt-3 flex flex-wrap gap-1.5">
                  {product.applications.map((a) => (
                    <li
                      key={a}
                      className="rounded bg-soft px-2.5 py-1 text-xs font-semibold text-navy-deep"
                    >
                      {a}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
