import type { Metadata } from "next";
import { getBusiness, getProducts } from "@/lib/cms";
import { ProductCatalogueClient } from "@/components/products/ProductCatalogueClient";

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
      </div>
    </section>
  );
}
