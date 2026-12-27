import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Palette } from "lucide-react";
import { SITE_URL } from "@/config/site";
import { inkById, tapeColourById } from "@/config/tape";
import { getBusiness, getWork, getWorkProject } from "@/lib/cms";
import { messages } from "@/lib/whatsapp";
import { ProductGallery } from "@/components/shared/ImageLightbox";
import { ShareButton } from "@/components/shared/ShareButton";
import { WhatsAppButton } from "@/components/whatsapp/WhatsAppAction";
import { MobileBarSync } from "@/components/layout/MobileBarContext";

export async function generateStaticParams() {
  const work = await getWork();
  return work.map((w) => ({ slug: w.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getWorkProject(slug);
  if (!project) return { title: "Design Not Found" };
  return {
    title: `${project.ref} — ${project.title}`,
    description: project.summary,
    alternates: { canonical: `${SITE_URL}/work/${project.slug}` },
    openGraph: {
      title: `${project.ref}: ${project.title} — SK Tapes`,
      description: project.summary,
      url: `${SITE_URL}/work/${project.slug}`,
      images: [{ url: project.images[0].src, alt: project.images[0].alt }],
    },
  };
}

async function WorkProjectContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [project, business, allWork] = await Promise.all([
    getWorkProject(slug),
    getBusiness(),
    getWork(),
  ]);
  if (!project) notFound();

  const canonicalUrl = `${SITE_URL}/work/${project.slug}`;
  const waMessage = messages.work({ ref: project.ref, url: canonicalUrl });
  const tapeName = tapeColourById(project.tapeColour)?.name ?? project.tapeColour;
  const inkName = inkById(project.printColour)?.name ?? project.printColour;
  const similar = allWork.filter((w) => w.slug !== project.slug).slice(0, 3);
  const designHref = `/design?tape=${encodeURIComponent(project.tapeColour)}&ink=${encodeURIComponent(project.printColour)}${project.widthMm ? `&w=${project.widthMm}` : ""}`;

  return (
    <section className="py-8 sm:py-12">
      <MobileBarSync
        message={waMessage}
        label="I Want Something Similar"
        portfolioRef={project.ref}
      />

      <div className="container-x">
        <nav aria-label="Breadcrumb" className="mb-6 text-xs font-semibold text-muted">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li><Link href="/" className="hover:text-navy-deep">Home</Link></li>
            <li aria-hidden="true">/</li>
            <li><Link href="/work" className="hover:text-navy-deep">Our Work</Link></li>
            <li aria-hidden="true">/</li>
            <li className="text-navy-deep" aria-current="page">{project.ref}</li>
          </ol>
        </nav>

        <div className="grid gap-8 lg:grid-cols-12 lg:items-start lg:gap-12">
          <div className="lg:col-span-7">
            <ProductGallery
              images={project.images}
              badge={project.isDemo ? "Illustrative sample design" : undefined}
            />
          </div>

          <div className="lg:col-span-5">
            <span className="ref-code inline-block rounded bg-navy-deep px-2.5 py-1 text-white">
              {project.ref}
            </span>
            <h1 className="h-section mt-3">{project.title}</h1>
            <p className="mt-1 text-sm font-semibold text-muted">{project.brand}</p>
            <p className="mt-4 text-sm leading-relaxed text-graphite sm:text-base">
              {project.summary}
            </p>

            <div className="card mt-6 p-5">
              <h2 className="text-xs font-bold uppercase tracking-wider text-muted">
                Tape specifications
              </h2>
              <dl className="mt-3 space-y-2.5 text-sm">
                <div className="flex justify-between gap-2">
                  <dt className="text-muted">Reference</dt>
                  <dd className="ref-code text-navy-deep">{project.ref}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-muted">Tape colour</dt>
                  <dd className="font-semibold text-navy-deep">{tapeName}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-muted">Print colour</dt>
                  <dd className="font-semibold text-navy-deep">{inkName}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-muted">Print setup</dt>
                  <dd className="font-semibold text-navy-deep">{project.printConfig}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-muted">Material</dt>
                  <dd className="font-semibold text-navy-deep">{project.material}</dd>
                </div>
                {project.widthMm && (
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted">Width</dt>
                    <dd className="font-semibold text-navy-deep">{project.widthMm} mm</dd>
                  </div>
                )}
              </dl>
            </div>

            <div className="mt-6 flex flex-col gap-2.5">
              <WhatsAppButton
                business={business}
                message={waMessage}
                label="I Want Something Similar"
                className="btn btn-whatsapp btn-lg w-full"
                placement="work_detail"
                portfolioRef={project.ref}
              />
              <div className="grid grid-cols-2 gap-2.5">
                <Link href={designHref} className="btn btn-dark">
                  <Palette className="h-4 w-4" aria-hidden="true" />
                  <span>Customise Style</span>
                </Link>
                <ShareButton
                  title={`${project.ref}: ${project.title} — SK Tapes`}
                  text={project.summary}
                  url={canonicalUrl}
                  label="Share Design"
                  className="btn btn-outline"
                  portfolioRef={project.ref}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Similar Work */}
        {similar.length > 0 && (
          <div className="mt-14 border-t border-line pt-10">
            <h2 className="h-card text-xl text-navy-deep">More printed designs</h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-3">
              {similar.map((item) => (
                <Link
                  key={item.ref}
                  href={`/work/${item.slug}`}
                  className="group overflow-hidden rounded-xl border border-line bg-white hover:shadow-soft"
                >
                  <div className="relative aspect-[4/3] bg-paper">
                    <Image
                      src={item.images[0].src}
                      alt={item.images[0].alt}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    <span className="ref-code absolute left-3 top-3 rounded bg-navy-deep/90 px-2 py-1 text-white">
                      {item.ref}
                    </span>
                  </div>
                  <div className="p-4">
                    <h3 className="font-display text-sm font-bold text-navy-deep">{item.title}</h3>
                    <p className="mt-0.5 text-xs text-muted">{item.material} · {item.printConfig}</p>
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

export default function WorkProjectPage(props: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense
      fallback={
        <div className="container-x py-16">
          <div className="skeleton h-96 rounded-xl" />
        </div>
      }
    >
      <WorkProjectContent params={props.params} />
    </Suspense>
  );
}
