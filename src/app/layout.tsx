import type { Metadata, Viewport } from "next";
import { Inter, Manrope } from "next/font/google";
import { DEMO_MODE, SITE_URL } from "@/config/site";
import { getBusiness } from "@/lib/cms";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { MobileBarProvider } from "@/components/layout/MobileBarContext";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-manrope",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0B1F3A",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "SK Tapezu (Tapes World) — Custom Printed Packaging Tape",
    template: "%s | SK Tapezu",
  },
  description:
    "45-micron custom printed BOPP packaging tapes by SK Tapezu (Tapes World). FREE cylinder charges, MOQ just 2 boxes, standard 50m–300m rolls. Preview your logo on tape & box.",
  keywords: [
    "custom printed tape",
    "logo printed packing tape",
    "custom BOPP tape",
    "printed packaging tape",
    "branded adhesive tape",
    "custom packing tape India",
    "company logo printed tape",
    "bulk printed packaging tape",
  ],
  robots: DEMO_MODE ? { index: false, follow: false } : { index: true, follow: true },
  openGraph: {
    type: "website",
    siteName: "SK Tapezu — Tapes World",
    locale: "en_IN",
    title: "SK Tapezu — Your Brand. On Every Box.",
    description:
      "Custom printed 45-micron packaging tapes with FREE cylinder charges & MOQ of 2 boxes (50m–300m). Preview your logo on a 3D tape roll & box.",
  },
  twitter: {
    card: "summary_large_image",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const business = await getBusiness();

  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: business.name,
    url: SITE_URL,
    description: business.description,
    ...(business.phoneNumber ? { telephone: business.phoneNumber } : {}),
    ...(business.email ? { email: business.email } : {}),
  };

  return (
    <html lang="en" className={`${manrope.variable} ${inter.variable}`}>
      <body className="flex min-h-dvh flex-col bg-warm text-graphite">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-navy-deep focus:px-4 focus:py-2.5 focus:text-sm focus:font-bold focus:text-white"
        >
          Skip to main content
        </a>

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />

        <MobileBarProvider business={business}>
          <SiteHeader business={business} />
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <SiteFooter business={business} />
        </MobileBarProvider>
      </body>
    </html>
  );
}
