import type { Metadata } from "next";
import { getWork } from "@/lib/cms";
import { WorkGalleryClient } from "@/components/portfolio/WorkGalleryClient";

export const metadata: Metadata = {
  title: "Previous Work & Printed Tape Gallery",
  description:
    "Explore custom printed packaging tape designs by reference code, tape colour and material. Share any design link or request a similar tape on WhatsApp.",
};

export default async function WorkPage() {
  const work = await getWork();
  const isAllDemo = work.every((w) => w.isDemo);

  return (
    <section className="py-10 sm:py-14">
      <div className="container-x">
        <div className="max-w-2xl">
          <p className="eyebrow">Portfolio</p>
          <h1 className="h-section mt-2">See What We&apos;ve Printed</h1>
          <p className="lead mt-2">
            Every design carries a reference code (like <span className="ref-code text-navy-deep">SK-001</span>) so you can share it with your team or request something similar in one tap.
          </p>
          {isAllDemo && (
            <p className="mt-3 rounded-md border border-line bg-white px-3.5 py-2 text-xs text-muted">
              Note: The gallery currently displays illustrative sample designs with fictional brands until SK Tapes uploads authorised customer order photographs via the CMS.
            </p>
          )}
        </div>

        <div className="mt-8">
          <WorkGalleryClient items={work} />
        </div>
      </div>
    </section>
  );
}
