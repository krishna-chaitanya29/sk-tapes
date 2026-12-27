import type { Metadata } from "next";
import { getBusiness, getProducts } from "@/lib/cms";
import { ProductCatalogueClient } from "@/components/products/ProductCatalogueClient";
import { TapeVarietiesGrid } from "@/components/shared/TapeVarietiesGrid";

export const metadata: Metadata = {
  title: "Packaging Tape Products",
  description:
    "Browse SK Tapes custom printed BOPP tapes, transparent printed tapes, white printed tapes, kraft paper tapes, and handling tapes. Request a quote on WhatsApp.",
};

export default async function ProductsPage() {
  const [products, business] = await Promise.all([getProducts(), getBusiness()]);

  return (
    <section className="py-10 sm:py-14">
      <div className="container-x">
        <div className="max-w-2xl">
          <p className="eyebrow">Catalogue</p>
          <h1 className="h-section mt-2">Packaging Tape Products</h1>
          <p className="lead mt-2">
            Explore our range of custom printed and plain packaging tapes. Pricing depends on quantity, width and print colours — request a quote directly on WhatsApp.
          </p>
        </div>

        <div className="mt-8">
          <ProductCatalogueClient products={products} business={business} />
        </div>

        <div className="mt-16 border-t border-line pt-12">
          <div className="max-w-2xl">
            <p className="eyebrow">Complete tape range</p>
            <h2 className="h-section mt-2">20 Types of Tapes Available</h2>
            <p className="lead mt-2">
              Need masking, filament, duct, electrical, aluminum, PTFE, hazard or specialty tapes? Tap any variety below to enquire directly on WhatsApp.
            </p>
          </div>
          <div className="mt-7">
            <TapeVarietiesGrid business={business} />
          </div>
        </div>
      </div>
    </section>
  );
}
