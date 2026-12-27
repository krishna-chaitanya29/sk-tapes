"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Phone, X } from "lucide-react";
import { NAV_LINKS } from "@/config/site";
import { messages, telUrl } from "@/lib/whatsapp";
import { track } from "@/lib/analytics";
import { BrandMark } from "@/components/ui/BrandMark";
import { WhatsAppButton, CallButton } from "@/components/whatsapp/WhatsAppAction";
import type { BusinessInfo } from "@/types/content";

export function SiteHeader({ business }: { business: BusinessInfo }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  return (
    <>
      <header
        className={`sticky top-0 z-40 w-full border-b transition-[background-color,box-shadow,height] duration-200 ${
          scrolled
            ? "h-14 border-line bg-white/95 shadow-xs backdrop-blur-md"
            : "h-16 border-transparent bg-warm/90 backdrop-blur-sm"
        }`}
      >
        <div className="container-x flex h-full items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center rounded-sm focus-visible:outline-offset-4"
            aria-label={`${business.name} — Home`}
          >
            <BrandMark name={business.name} logoUrl={business.logoUrl} />
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
            {NAV_LINKS.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-md px-3.5 py-2 text-sm font-semibold transition-colors ${
                    active
                      ? "bg-navy-deep text-white"
                      : "text-navy-deep/80 hover:bg-soft hover:text-navy-deep"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            {telUrl(business.phoneNumber) && (
              <a
                href={telUrl(business.phoneNumber)!}
                onClick={() => track("call_clicked", { placement: "header" })}
                className="btn btn-outline btn-sm hidden md:inline-flex"
                aria-label={`Call ${business.phoneNumber}`}
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                <span>Call</span>
              </a>
            )}
            <div className="hidden sm:block">
              <WhatsAppButton
                business={business}
                message={messages.general()}
                label="Get a Quote"
                className="btn btn-primary btn-sm"
                placement="header"
              />
            </div>

            {telUrl(business.phoneNumber) && (
              <a
                href={telUrl(business.phoneNumber)!}
                onClick={() => track("call_clicked", { placement: "header_mobile" })}
                className="flex h-10 w-10 items-center justify-center rounded-md border border-line bg-white text-navy-deep sm:hidden"
                aria-label={`Call ${business.phoneNumber}`}
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
              </a>
            )}

            <Link
              href="/design"
              className="btn btn-primary btn-sm sm:hidden"
            >
              Design
            </Link>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="flex h-11 w-11 items-center justify-center rounded-md border border-line bg-white text-navy-deep lg:hidden"
              aria-label="Open menu"
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-drawer"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {menuOpen && (
        <div
          id="mobile-nav-drawer"
          className="fixed inset-0 z-50 flex justify-end bg-navy-deep/55 backdrop-blur-xs lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMenuOpen(false);
          }}
        >
          <div className="flex h-full w-full max-w-xs flex-col bg-white p-5 shadow-lift">
            <div className="flex items-center justify-between border-b border-line pb-4">
              <BrandMark name={business.name} logoUrl={business.logoUrl} />
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="flex h-11 w-11 items-center justify-center rounded-md text-navy-deep hover:bg-soft"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="mt-4 flex flex-1 flex-col gap-1" aria-label="Mobile navigation">
              {[
                { href: "/", label: "Home" },
                ...NAV_LINKS,
                { href: "/faq", label: "FAQ" },
                { href: "/contact", label: "Contact" },
              ].map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className={`flex min-h-[48px] items-center rounded-md px-3.5 font-display text-base font-bold ${
                      active ? "bg-navy-deep text-white" : "text-navy-deep hover:bg-soft"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="mt-4 flex flex-col gap-2.5 border-t border-line pt-4">
              <WhatsAppButton
                business={business}
                message={messages.general()}
                label="Get Quote on WhatsApp"
                className="btn btn-whatsapp w-full"
                placement="mobile_drawer"
              />
              <CallButton business={business} className="btn btn-outline w-full" placement="mobile_drawer" />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
