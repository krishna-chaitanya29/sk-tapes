import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  CheckCircle2,
  MessageCircle,
  Package,
  Palette,
  PenTool,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { getBusiness, getFaqs, getHomeContent, getProducts, getSiteImages, getWork } from "@/lib/cms";
import { tapeColourById } from "@/config/tape";
import { messages } from "@/lib/whatsapp";
import { BeforeAfterSlider } from "@/components/homepage/BeforeAfterSlider";
import { InlineDesignerPreview } from "@/components/homepage/InlineDesignerPreview";
import { ColourExplorer } from "@/components/homepage/ColourExplorer";
import { FaqAccordion } from "@/components/shared/FaqAccordion";
import { TapeVarietiesGrid } from "@/components/shared/TapeVarietiesGrid";
import { CallButton, WhatsAppButton } from "@/components/whatsapp/WhatsAppAction";

const CAPABILITY_ICONS = {
  stamp: Sparkles,
  palette: Palette,
  pen: PenTool,
  check: ShieldCheck,
  boxes: Package,
  chat: MessageCircle,
} as const;

export default async function HomePage() {
  const [business, home, images, products, work, faqs] = await Promise.all([
    getBusiness(),
    getHomeContent(),
    getSiteImages(),
    getProducts(),
    getWork(),
    getFaqs(),
  ]);
  const heroSrc = images.heroImage || "/images/hero/hero-roll.jpg";
  const ctaSrc = images.finalCtaImage || heroSrc;

  const featuredWork = work.filter((w) => w.featured).slice(0, 6);
  const featuredProducts = products.filter((p) => p.featured).slice(0, 6);

  return (
    <div>
      {/* SECTION 2: HERO */}
      <section className="relative overflow-hidden bg-warm pb-12 pt-6 sm:pb-16 sm:pt-10 lg:pb-20 lg:pt-12">
        <div className="container-x">
          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Editorial Copy */}
            <div className="lg:col-span-6">
              <p className="eyebrow">{home.heroEyebrow}</p>
              <h1 className="h-display mt-3 text-navy-deep">
                {home.heroTitle.map((line, i) => (
                  <span key={i} className="block">
                    {line}
                  </span>
                ))}
              </h1>
              <p className="lead mt-4 max-w-lg">{home.heroBody}</p>

              {/* Mobile-first hero visual placed right after short intro on small screens */}
              <div className="relative mt-6 aspect-[4/3] w-full overflow-hidden rounded-xl border border-line bg-paper shadow-soft lg:hidden">
                <Image
                  src={heroSrc}
                  alt="Custom printed packaging tape roll and sealed kraft shipping carton by SK Tapezu"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover object-center"
                />
                <span className="demo-badge absolute bottom-3 left-3">
                  Illustrative studio visual
                </span>
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <Link href="/design" className="btn btn-primary btn-lg">
                  <span>See Your Logo on Tape</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link href="/work" className="btn btn-outline btn-lg">
                  Explore Our Work
                </Link>
                <CallButton
                  business={business}
                  label={business.phoneNumber ? `Call ${business.phoneNumber}` : "Call Now"}
                  className="btn btn-dark btn-lg"
                  placement="hero"
                />
              </div>

              {home.heroNote && (
                <p className="mt-4 text-xs font-semibold tracking-wide text-muted sm:text-sm">
                  {home.heroNote}
                </p>
              )}

              {/* Confirmed commercial highlights strip (clean, editorial, high-conversion) */}
              <div className="mt-6 grid grid-cols-3 gap-2.5 border-t border-line pt-5 sm:gap-4">
                <div className="rounded-lg border border-accent/35 bg-accent-soft/55 px-3 py-2.5">
                  <p className="font-display text-sm font-extrabold text-navy-deep sm:text-base">
                    FREE
                  </p>
                  <p className="mt-0.5 text-[11px] font-semibold leading-tight text-accent-ink sm:text-xs">
                    Cylinder Charges
                  </p>
                </div>
                <div className="rounded-lg border border-line bg-white px-3 py-2.5">
                  <p className="font-display text-sm font-extrabold text-navy-deep sm:text-base">
                    2 Boxes
                  </p>
                  <p className="mt-0.5 text-[11px] font-semibold leading-tight text-muted sm:text-xs">
                    Minimum Order
                  </p>
                </div>
                <div className="rounded-lg border border-line bg-white px-3 py-2.5">
                  <p className="font-display text-sm font-extrabold text-navy-deep sm:text-base">
                    45 Micron
                  </p>
                  <p className="mt-0.5 text-[11px] font-semibold leading-tight text-muted sm:text-xs">
                    Premium Quality
                  </p>
                </div>
              </div>
            </div>

            {/* Desktop Hero Visual */}
            <div className="hidden lg:col-span-6 lg:block">
              <div className="relative aspect-[4/4.6] w-full overflow-hidden rounded-2xl border border-line bg-paper shadow-lift">
                <Image
                  src={heroSrc}
                  alt="Custom printed packaging tape roll and sealed kraft shipping carton by SK Tapezu"
                  fill
                  priority
                  sizes="50vw"
                  className="object-cover object-center"
                />
                <span className="demo-badge absolute bottom-4 left-4">
                  Illustrative studio visual
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SELECTIVE UNWINDING TAPE MOTIF */}
      <div
        className="tape-motif border-y border-navy-deep/10 bg-navy-deep py-2.5 text-accent"
        aria-hidden="true"
      >
        <div className="flex items-center justify-center gap-7 overflow-hidden whitespace-nowrap font-display text-xs font-extrabold uppercase tracking-[0.18em]">
          <span>SK TAPEZU · TAPES WORLD</span>
          <span className="opacity-40">•</span>
          <span className="text-white">FREE CYLINDER CHARGES</span>
          <span className="opacity-40">•</span>
          <span>MOQ: 2 BOXES</span>
          <span className="hidden opacity-40 sm:inline">•</span>
          <span className="hidden text-white sm:inline">45 MICRON QUALITY</span>
          <span className="hidden opacity-40 md:inline">•</span>
          <span className="hidden md:inline">50M · 100M · 150M · 200M · 300M</span>
        </div>
      </div>

      {/* SECTION 3: FEATURED PREVIOUS WORK */}
      <section className="py-14 sm:py-20">
        <div className="container-x">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow">Printed samples</p>
              <h2 className="h-section mt-2">See What We&apos;ve Printed</h2>
              <p className="lead mt-2 max-w-xl">
                Explore different colours, designs and branding styles on real shipping cartons.
              </p>
            </div>
            <Link href="/work" className="link-arrow text-sm">
              <span>Explore All Designs</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="snap-row -mx-5 mt-8 gap-4 px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-6 sm:overflow-visible sm:px-0 lg:grid-cols-3">
            {featuredWork.map((item) => (
              <Link
                key={item.ref}
                href={`/work/${item.slug}`}
                className="group w-[80vw] max-w-[320px] shrink-0 overflow-hidden rounded-xl border border-line bg-white transition-shadow hover:shadow-soft sm:w-auto sm:max-w-none"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-paper">
                  <Image
                    src={item.images[0].src}
                    alt={item.images[0].alt}
                    fill
                    sizes="(max-width: 640px) 80vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <span className="ref-code absolute left-3 top-3 rounded bg-navy-deep/90 px-2 py-1 text-white backdrop-blur-xs">
                    {item.ref}
                  </span>
                  {item.isDemo && (
                    <span className="demo-badge absolute bottom-3 left-3">Sample design</span>
                  )}
                </div>
                <div className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="h-card text-navy-deep group-hover:text-accent-ink">
                      {item.title}
                    </h3>
                    <ArrowRight className="h-4 w-4 shrink-0 text-muted transition-transform group-hover:translate-x-1 group-hover:text-navy-deep" />
                  </div>
                  <p className="mt-1 text-xs font-medium text-muted">
                    {item.material} · {item.printConfig}
                    {item.widthMm ? ` · ${item.widthMm} mm` : ""}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 4: BEFORE AND AFTER */}
      <section className="border-y border-line bg-white py-14 sm:py-20">
        <div className="container-x">
          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-5">
              <p className="eyebrow">Visual contrast</p>
              <h2 className="h-section mt-2">Same Box. Your Brand.</h2>
              <p className="lead mt-3">
                Drag the slider to compare ordinary plain packing tape with custom printed tape on the exact same shipping carton.
              </p>
              <ul className="mt-6 space-y-2.5 text-sm text-navy-deep">
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-accent-ink" />
                  <span>Instant brand recognition at your customer&apos;s doorstep</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-accent-ink" />
                  <span>Visible tamper-evidence during transit</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-accent-ink" />
                  <span>No custom printed cartons needed — works on standard boxes</span>
                </li>
              </ul>
            </div>
            <div className="lg:col-span-7">
              <BeforeAfterSlider />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: INTERACTIVE TAPE DESIGNER PREVIEW */}
      <section className="py-14 sm:py-20">
        <div className="container-x">
          <div className="max-w-2xl">
            <p className="eyebrow">Interactive preview</p>
            <h2 className="h-section mt-2">Make It Yours.</h2>
            <p className="lead mt-2">
              Type your business name or upload your logo to preview how your packaging could look on a tape strip, a 3D roll, and a shipping box.
            </p>
          </div>
          <div className="mt-8">
            <InlineDesignerPreview />
          </div>
        </div>
      </section>

      {/* SECTION 6: PRODUCT COLLECTION */}
      <section className="border-t border-line bg-white py-14 sm:py-20">
        <div className="container-x">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow">Product catalogue</p>
              <h2 className="h-section mt-2">Find Your Tape</h2>
              <p className="lead mt-2 max-w-xl">
                Printed BOPP, clear, coloured, kraft paper and handling tapes tailored to your cartons.
              </p>
            </div>
            <Link href="/products" className="link-arrow text-sm">
              <span>View All Products</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredProducts.map((product) => (
              <article
                key={product.id}
                className="flex flex-col overflow-hidden rounded-xl border border-line bg-warm transition-shadow hover:shadow-soft"
              >
                <Link href={`/products/${product.slug}`} className="relative aspect-[4/3] w-full overflow-hidden bg-paper">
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
                  <h3 className="h-card mt-1">
                    <Link href={`/products/${product.slug}`} className="hover:underline">
                      {product.name}
                    </Link>
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">
                    {product.shortDescription}
                  </p>

                  {/* Available colour dots */}
                  {product.tapeColours.length > 0 && (
                    <div className="mt-4 flex items-center gap-1.5">
                      {product.tapeColours.slice(0, 6).map((cid) => {
                        const c = tapeColourById(cid);
                        if (!c) return null;
                        return (
                          <span
                            key={cid}
                            title={c.name}
                            className={`h-4 w-4 rounded-full border border-black/20 ${c.transparent ? "checker" : ""}`}
                            style={c.transparent ? undefined : { backgroundColor: c.hex }}
                          />
                        );
                      })}
                      {product.tapeColours.length > 6 && (
                        <span className="text-xs font-semibold text-muted">
                          +{product.tapeColours.length - 6}
                        </span>
                      )}
                    </div>
                  )}

                  <div className="mt-5 flex items-center gap-2">
                    <Link href={`/products/${product.slug}`} className="btn btn-outline btn-sm flex-1">
                      View Details
                    </Link>
                    <WhatsAppButton
                      business={business}
                      message={messages.product({ name: product.name })}
                      label="Enquire"
                      className="btn btn-whatsapp btn-sm flex-1"
                      placement="home_product_card"
                      productId={product.id}
                    />
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ALL 20 TAPE VARIETIES */}
      <section className="border-t border-line bg-warm py-14 sm:py-20">
        <div className="container-x">
          <div className="max-w-2xl">
            <p className="eyebrow">Complete range</p>
            <h2 className="h-section mt-2">20 Types of Tapes Available</h2>
            <p className="lead mt-2">
              Beyond custom printed packaging tapes, SK Tapezu supplies 20 commercial, industrial, safety and specialty tape varieties. Tap any tape to request a quote on WhatsApp.
            </p>
          </div>
          <div className="mt-8">
            <TapeVarietiesGrid business={business} />
          </div>
        </div>
      </section>

      {/* SECTION 7: COLOUR EXPLORER */}
      <section className="border-t border-line py-14 sm:py-20">
        <div className="container-x">
          <div className="max-w-2xl">
            <p className="eyebrow">Tape &amp; ink combinations</p>
            <h2 className="h-section mt-2">Find Your Brand Colour</h2>
            <p className="lead mt-2">
              Tap a tape shade to preview how it looks with recommended print inks — including transparent tape over kraft cardboard.
            </p>
          </div>
          <div className="mt-8">
            <ColourExplorer />
          </div>
        </div>
      </section>

      {/* SECTION 8: APPLICATIONS & INDUSTRIES */}
      <section className="border-t border-line bg-white py-14 sm:py-20">
        <div className="container-x">
          <div className="max-w-2xl">
            <p className="eyebrow">Built for every parcel</p>
            <h2 className="h-section mt-2">Made for Businesses That Ship.</h2>
            <p className="lead mt-2">
              From D2C e-commerce brands to warehouses and wholesale distributors across India.
            </p>
          </div>

          <div className="snap-row -mx-5 mt-8 gap-4 px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 lg:grid-cols-3">
            {home.industries.map((ind) => (
              <div
                key={ind.title}
                className="w-[75vw] max-w-[300px] shrink-0 overflow-hidden rounded-xl border border-line bg-warm sm:w-auto sm:max-w-none"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-paper">
                  <Image
                    src={ind.image.src}
                    alt={ind.image.alt}
                    fill
                    sizes="(max-width: 640px) 75vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover"
                  />
                </div>
                <div className="p-4">
                  <h3 className="h-card text-navy-deep">{ind.title}</h3>
                  <p className="mt-1 text-sm text-muted">{ind.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 10: HOW IT WORKS */}
      <section className="border-t border-line py-14 sm:py-20">
        <div className="container-x">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="eyebrow">Simple ordering</p>
              <h2 className="h-section mt-2">From Your Logo to Your Packaging.</h2>
            </div>
            <Link href="/how-it-works" className="link-arrow text-sm">
              <span>Full Ordering Guide</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {home.steps.map((step, i) => (
              <li key={step.title} className="card flex flex-col p-5">
                <span className="font-display text-2xl font-extrabold text-accent-ink">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-3 font-display text-base font-bold text-navy-deep">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* SECTION 11: WHY SK TAPES */}
      <section className="border-t border-line bg-white py-14 sm:py-20">
        <div className="container-x">
          <div className="max-w-2xl">
            <p className="eyebrow">Why SK Tapezu</p>
            <h2 className="h-section mt-2">Free Cylinder Charges. Low MOQ. 45 Micron Quality.</h2>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {home.capabilities.map((cap) => {
              const Icon =
                CAPABILITY_ICONS[(cap.icon as keyof typeof CAPABILITY_ICONS) ?? "check"] ??
                CheckCircle2;
              return (
                <div key={cap.title} className="rounded-xl border border-line bg-warm p-5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-navy-deep text-accent">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="h-card mt-4 text-navy-deep">{cap.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">{cap.body}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 12: TESTIMONIALS (only rendered when genuine verified testimonials exist) */}
      {home.testimonials.length > 0 && (
        <section className="border-t border-line py-14 sm:py-20">
          <div className="container-x">
            <p className="eyebrow">Customer feedback</p>
            <h2 className="h-section mt-2">Trusted by Businesses</h2>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {home.testimonials.map((t) => (
                <blockquote key={t.name + t.business} className="card p-6">
                  <p className="text-sm leading-relaxed text-graphite">&ldquo;{t.quote}&rdquo;</p>
                  <footer className="mt-4 text-xs font-bold text-navy-deep">
                    {t.name} · <span className="font-normal text-muted">{t.business}</span>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* SECTION 13: FAQ */}
      <section className="border-t border-line py-14 sm:py-20">
        <div className="container-x">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="eyebrow">Questions</p>
              <h2 className="h-section mt-2">Frequently Asked Questions</h2>
              <p className="lead mt-3">
                Everything you need to know about logo formats, tape sizes, artwork approval and ordering.
              </p>
              <Link href="/faq" className="link-arrow mt-4 text-sm">
                <span>View all {faqs.length} questions</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="lg:col-span-8">
              <FaqAccordion items={faqs.slice(0, 6)} />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 14: FINAL CONVERSION */}
      <section className="on-dark bg-navy py-16 text-white sm:py-20">
        <div className="container-x">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="eyebrow">Start your order</p>
              <h2 className="h-section mt-2 text-white">
                Ready to Put Your Brand on Every Box?
              </h2>
              <p className="lead mt-3 max-w-xl">
                Start from just 2 boxes with FREE cylinder charges and 45-micron quality (50m–300m rolls). Share your logo with SK Tapezu on WhatsApp or call {business.phoneNumber}.
              </p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <WhatsAppButton
                  business={business}
                  message={messages.general()}
                  label="Get Quote on WhatsApp"
                  className="btn btn-whatsapp btn-lg"
                  placement="home_final_cta"
                />
                <CallButton
                  business={business}
                  label={business.phoneNumber ? `Call ${business.phoneNumber}` : "Call SK Tapezu"}
                  className="btn btn-outline-light btn-lg"
                  placement="home_final_cta"
                />
              </div>
            </div>
            <div className="lg:col-span-5">
              <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-white/15 bg-navy-deep shadow-lift">
                <Image
                  src={ctaSrc}
                  alt="Custom printed packaging tape roll and sealed kraft shipping box by SK Tapezu"
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
