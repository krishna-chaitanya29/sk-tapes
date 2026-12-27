import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { getBusiness, getHomeContent } from "@/lib/cms";
import { messages } from "@/lib/whatsapp";
import { CallButton, WhatsAppButton } from "@/components/whatsapp/WhatsAppAction";

export const metadata: Metadata = {
  title: "About SK Tapes",
  description:
    "SK Tapes supplies custom printed packaging tapes and branded BOPP adhesive tapes for businesses across India.",
};

export default async function AboutPage() {
  const [business, home] = await Promise.all([getBusiness(), getHomeContent()]);

  return (
    <section className="py-10 sm:py-16">
      <div className="container-x">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="eyebrow">About us</p>
            <h1 className="h-section mt-2">
              Helping Businesses Turn Ordinary Cartons into Branded Packaging.
            </h1>
            <p className="lead mt-4">
              {business.description}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
              Whether you ship e-commerce parcels, apparel orders, electronics, pharmaceuticals or wholesale cartons, custom printed tape puts your business name and logo on every box — without the cost and storage space of custom-printed cartons.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <WhatsAppButton
                business={business}
                message={messages.general()}
                label="Message SK Tapes"
                className="btn btn-whatsapp"
                placement="about"
              />
              <CallButton business={business} className="btn btn-outline" placement="about" />
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-line bg-paper shadow-soft">
              <Image
                src="/images/hero/hero-roll.jpg"
                alt="SK Tapes custom printed packaging tape roll and sealed carton"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>

        <div className="mt-16 border-t border-line pt-12">
          <h2 className="h-card text-2xl text-navy-deep">What we focus on</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {home.capabilities.map((c) => (
              <div key={c.title} className="card p-5">
                <h3 className="h-card text-navy-deep">{c.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{c.body}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 rounded-xl border border-line bg-white p-6 text-sm text-muted">
          Want to see your logo on a tape before messaging us?{" "}
          <Link href="/design" className="font-bold text-navy-deep underline">
            Try the interactive tape designer →
          </Link>
        </div>
      </div>
    </section>
  );
}
