import React from "react";
import Link from "next/link";
import { Clock, ExternalLink, Mail, MapPin, Phone } from "lucide-react";
import { DEMO_MODE } from "@/config/site";
import { telUrl, whatsappUrl, messages } from "@/lib/whatsapp";
import { BrandMark } from "@/components/ui/BrandMark";
import type { BusinessInfo } from "@/types/content";

export function SiteFooter({ business }: { business: BusinessInfo }) {
  const waHref = whatsappUrl(business.whatsappNumber, messages.general());
  const callHref = telUrl(business.phoneNumber);

  return (
    <footer className="on-dark bg-navy-deep text-white">
      <div className="container-x py-14 md:py-16">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Brand */}
          <div className="md:col-span-4">
            <BrandMark name={business.name} logoUrl={business.logoUrl} inverted />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/70">
              {business.description}
            </p>
            {DEMO_MODE && (
              <p className="mt-4 inline-block rounded border border-white/15 bg-white/5 px-2.5 py-1.5 text-xs text-white/70">
                Demonstration preview — sample designs and placeholder specs shown until SK Tapes confirms live details.
              </p>
            )}
          </div>

          {/* Explore */}
          <div className="grid grid-cols-2 gap-8 md:col-span-4">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-white/50">Showroom</h3>
              <ul className="mt-3.5 space-y-2.5 text-sm">
                <li><Link href="/products" className="text-white/80 hover:text-white">Products</Link></li>
                <li><Link href="/work" className="text-white/80 hover:text-white">Previous Work</Link></li>
                <li><Link href="/design" className="text-white/80 hover:text-white">Tape Design Studio</Link></li>
                <li><Link href="/how-it-works" className="text-white/80 hover:text-white">How It Works</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-white/50">Company</h3>
              <ul className="mt-3.5 space-y-2.5 text-sm">
                <li><Link href="/about" className="text-white/80 hover:text-white">About SK Tapes</Link></li>
                <li><Link href="/faq" className="text-white/80 hover:text-white">FAQ</Link></li>
                <li><Link href="/contact" className="text-white/80 hover:text-white">Contact</Link></li>
                <li><Link href="/privacy" className="text-white/80 hover:text-white">Privacy Policy</Link></li>
                <li><Link href="/terms" className="text-white/80 hover:text-white">Terms</Link></li>
              </ul>
            </div>
          </div>

          {/* Contact */}
          <div className="md:col-span-4">
            <h3 className="text-xs font-bold uppercase tracking-widest text-white/50">Direct contact</h3>
            <ul className="mt-3.5 space-y-3 text-sm text-white/80">
              {callHref && business.phoneNumber && (
                <li>
                  <a href={callHref} className="inline-flex items-center gap-2.5 hover:text-white">
                    <Phone className="h-4 w-4 text-accent" aria-hidden="true" />
                    <span>{business.phoneNumber}</span>
                  </a>
                </li>
              )}
              {waHref && (
                <li>
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2.5 text-whatsapp hover:underline"
                  >
                    <span>Message on WhatsApp</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </li>
              )}
              {business.email && (
                <li>
                  <a href={`mailto:${business.email}`} className="inline-flex items-center gap-2.5 hover:text-white">
                    <Mail className="h-4 w-4 text-accent" aria-hidden="true" />
                    <span>{business.email}</span>
                  </a>
                </li>
              )}
              {business.address && (
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                  <span>{business.address}</span>
                </li>
              )}
              {business.hours && (
                <li className="flex items-center gap-2.5">
                  <Clock className="h-4 w-4 text-accent" aria-hidden="true" />
                  <span>{business.hours}</span>
                </li>
              )}
              {business.mapsUrl && (
                <li>
                  <a
                    href={business.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline"
                  >
                    Open in Google Maps <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </li>
              )}
              {!callHref && !waHref && !business.email && !business.address && (
                <li className="text-white/60">
                  Contact details can be configured in the CMS or environment settings.{" "}
                  <Link href="/contact" className="text-accent underline">
                    View contact page
                  </Link>
                </li>
              )}
            </ul>

            {business.social.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-3">
                {business.social.map((s) => (
                  <a
                    key={s.url}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded border border-white/15 px-3 py-1.5 text-xs font-semibold text-white/80 hover:border-white/40 hover:text-white"
                  >
                    {s.label}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-white/55 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 {business.name}. Custom printed packaging tapes.</p>
          <p>
            Customer logos uploaded in the designer stay in your browser and are never sent to our servers.
          </p>
        </div>
      </div>
    </footer>
  );
}
