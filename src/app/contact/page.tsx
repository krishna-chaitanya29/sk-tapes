import type { Metadata } from "next";
import { Clock, ExternalLink, Mail, MapPin, Phone } from "lucide-react";
import { getBusiness } from "@/lib/cms";
import { messages, telUrl } from "@/lib/whatsapp";
import { CallButton, WhatsAppButton } from "@/components/whatsapp/WhatsAppAction";

export const metadata: Metadata = {
  title: "Contact SK Tapes",
  description:
    "Contact SK Tapes via WhatsApp or phone for custom printed packaging tape quotations, samples and artwork guidance.",
};

export default async function ContactPage() {
  const business = await getBusiness();
  const callHref = telUrl(business.phoneNumber);

  return (
    <section className="py-10 sm:py-16">
      <div className="container-x max-w-4xl">
        <p className="eyebrow">Direct contact</p>
        <h1 className="h-section mt-2">Talk Directly With SK Tapes.</h1>
        <p className="lead mt-3">
          WhatsApp is the fastest way to share your logo, ask about sizes or request a quotation. No account or registration required.
        </p>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {/* Primary: WhatsApp & Call */}
          <div className="card flex flex-col justify-between p-6">
            <div>
              <h2 className="font-display text-xl font-extrabold text-navy-deep">
                Request a Quotation
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Tell us your tape width, colour preference, approximate quantity — or simply send your logo and we&apos;ll guide you.
              </p>
            </div>
            <div className="mt-6 flex flex-col gap-2.5">
              <WhatsAppButton
                business={business}
                message={messages.general()}
                label="Message on WhatsApp"
                className="btn btn-whatsapp btn-lg w-full"
                placement="contact_page"
                showPreviewModal={!business.whatsappNumber}
              />
              <CallButton
                business={business}
                label={business.phoneNumber ? `Call ${business.phoneNumber}` : "Call SK Tapes"}
                className="btn btn-outline w-full"
                placement="contact_page"
              />
            </div>
          </div>

          {/* Business Details */}
          <div className="card p-6">
            <h2 className="font-display text-xl font-extrabold text-navy-deep">
              Business Details
            </h2>
            <ul className="mt-4 space-y-3.5 text-sm text-graphite">
              {callHref && business.phoneNumber && (
                <li className="flex items-center gap-3">
                  <Phone className="h-4 w-4 shrink-0 text-accent-ink" />
                  <a href={callHref} className="font-semibold text-navy-deep hover:underline">
                    {business.phoneNumber}
                  </a>
                </li>
              )}
              {business.email && (
                <li className="flex items-center gap-3">
                  <Mail className="h-4 w-4 shrink-0 text-accent-ink" />
                  <a href={`mailto:${business.email}`} className="font-semibold text-navy-deep hover:underline">
                    {business.email}
                  </a>
                </li>
              )}
              {business.address && (
                <li className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent-ink" />
                  <span>{business.address}</span>
                </li>
              )}
              {business.hours && (
                <li className="flex items-center gap-3">
                  <Clock className="h-4 w-4 shrink-0 text-accent-ink" />
                  <span>{business.hours}</span>
                </li>
              )}
              {business.mapsUrl && (
                <li className="pt-1">
                  <a
                    href={business.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-outline btn-sm"
                  >
                    <span>Open in Google Maps</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </li>
              )}
              {!business.phoneNumber && !business.email && !business.address && (
                <li className="rounded-lg border border-line bg-warm p-4 text-xs leading-relaxed text-muted">
                  Business phone number, email, address and Google Maps link are not configured yet. Add them in <code className="text-navy-deep">.env.local</code> or the Sanity CMS Business Settings document — this page updates automatically.
                </li>
              )}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
