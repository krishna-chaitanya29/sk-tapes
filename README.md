# SK Tapes — Custom Printed Packaging Tape Digital Showroom

Mobile-first interactive digital showroom and 2D/3D custom packaging tape designer built with Next.js App Router, TypeScript, Tailwind CSS, Three.js / React Three Fiber, and Sanity CMS integration.

## Quick Start

```bash
npm install --legacy-peer-deps
cp .env.example .env.local
npm run dev
```

## Key Features
- **Interactive 2D & 3D Tape Designer (`/design`)**: Upload PNG/JPG/WebP/SVG logos (processed privately in the browser with SVG sanitisation) or enter text, customise tape/ink colours, widths and layout, preview on a **Flat Strip**, **3D Tape Roll**, or **3D Kraft Shipping Carton**, and export a high-resolution PNG.
- **Product Catalogue (`/products`, `/products/[slug]`)**: Searchable and filterable catalogue with live variation selectors that carry directly into the designer and WhatsApp enquiry draft.
- **Previous Work Gallery (`/work`, `/work/[slug]`)**: Reference-coded (`SK-001`…) portfolio with shareable links and one-tap "I Want Something Similar" WhatsApp enquiries.
- **WhatsApp-First Conversion**: Persistent mobile action bar (`Call` + `Get Quote on WhatsApp`) that adapts to the current product or design and never auto-sends messages.
- **Owner CMS Ready (`cms/schemas/index.ts`)**: Sanity CMS schemas + on-demand revalidation webhook (`/api/revalidate`) with graceful fallback to demonstration content.

See [docs/HANDOVER.md](docs/HANDOVER.md) for full setup, CMS, WhatsApp, and deployment instructions.
