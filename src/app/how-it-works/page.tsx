import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { getBusiness, getHomeContent } from "@/lib/cms";
import { messages } from "@/lib/whatsapp";
import { WhatsAppButton } from "@/components/whatsapp/WhatsAppAction";

export const metadata: Metadata = {
  title: "How Ordering Works",
  description:
    "Step-by-step guide to ordering custom printed packaging tape from SK Tapes — from sharing your logo to artwork approval and delivery.",
};

export default async function HowItWorksPage() {
  const [business, home] = await Promise.all([getBusiness(), getHomeContent()]);

  return (
    <section className="py-10 sm:py-16">
      <div className="container-x max-w-4xl">
        <p className="eyebrow">Ordering process</p>
        <h1 className="h-section mt-2">From Your Logo to Your Packaging.</h1>
        <p className="lead mt-3">
          Ordering custom printed tape doesn&apos;t require graphic design skills or long forms. Here is how an order works from first message to delivery.
        </p>

        <ol className="mt-10 space-y-5">
          {home.steps.map((step, i) => (
            <li key={step.title} className="card flex flex-col gap-4 p-6 sm:flex-row sm:items-start">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-navy-deep font-display text-base font-extrabold text-accent">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <h2 className="font-display text-lg font-extrabold text-navy-deep">
                  {step.title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-muted sm:text-base">
                  {step.body}
                </p>
              </div>
            </li>
          ))}
        </ol>

        <div className="card mt-10 bg-white p-6 sm:p-8">
          <h2 className="font-display text-xl font-extrabold text-navy-deep">
            Artwork &amp; logo tips
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm text-graphite">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent-ink" />
              <span>Vector files (AI, PDF, EPS, SVG) give the sharpest print edge. High-resolution PNG or JPG files also work to start a quotation.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent-ink" />
              <span>No logo file yet? Type your company name in our designer — text-only printed tape looks clean and professional.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent-ink" />
              <span>Nothing goes to print until you review and approve the final artwork layout.</span>
            </li>
          </ul>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link href="/design" className="btn btn-primary">
              <span>Preview Your Logo on Tape</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <WhatsAppButton
              business={business}
              message={messages.general()}
              label="Ask on WhatsApp"
              className="btn btn-whatsapp"
              placement="how_it_works"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
