# SK Tapes — Setup, Operations & Handover Guide

This guide covers everything needed to configure, manage, test, and deploy the SK Tapes digital showroom.

---

## 1. Quick Start (Local Development)

**Prerequisites:** Node.js 20+ and npm 10+.

```bash
# Install dependencies
npm install --legacy-peer-deps

# Copy environment template
cp .env.example .env.local

# Start local development server
npm run dev
```

Open `http://localhost:3000`. The site runs with bundled demonstration data when Sanity CMS credentials are not configured.

### Available Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start local development server with Turbopack |
| `npm run build` | Create production build |
| `npm run start` | Run the production build locally |
| `npm run typecheck` | Run strict TypeScript checks |
| `npm run lint` | Run ESLint |
| `npm run test` | Run Vitest unit tests |

---

## 2. WhatsApp & Business Contact Configuration

Contact information follows a single-source-of-truth precedence:
1. **Sanity CMS `Business Settings` document** (when Sanity is connected)
2. **Environment variables** in `.env.local` / hosting provider settings
3. **Omitted** — the website never fabricates or redirects to fake phone numbers.

To enable direct WhatsApp Click-to-Chat without CMS:
```env
NEXT_PUBLIC_WHATSAPP_NUMBER=919876543210   # International digits only (no + or spaces)
NEXT_PUBLIC_PHONE_NUMBER=+91 98765 43210
NEXT_PUBLIC_BUSINESS_EMAIL=sales@sktapes.in
NEXT_PUBLIC_BUSINESS_ADDRESS=Your verified business address
NEXT_PUBLIC_BUSINESS_HOURS=Mon–Sat, 9:30 AM – 6:30 PM
NEXT_PUBLIC_GOOGLE_MAPS_URL=https://maps.google.com/?q=...
```

**How WhatsApp enquiries work:**
- Uses standard `https://wa.me/{number}?text={encodedMessage}` links. No WhatsApp Business API subscription is required.
- Messages are never sent automatically; the customer always reviews and taps Send in WhatsApp.
- When a customer uploads a logo in `/design`, the site guides them to download their PNG preview and attach it manually in WhatsApp (standard Click-to-Chat URLs cannot attach files).

---

## 3. Content Management (Sanity CMS)

Schemas are provided in `cms/schemas/index.ts`.

### Connecting Sanity CMS
1. Create a Sanity project at [sanity.io](https://www.sanity.io/) and import `schemaTypes` from `cms/schemas/index.ts` into your Sanity Studio `sanity.config.ts`.
2. Add the Sanity variables to your hosting environment:
   - `NEXT_PUBLIC_SANITY_PROJECT_ID`
   - `NEXT_PUBLIC_SANITY_DATASET=production`
   - `SANITY_API_READ_TOKEN` (server-side only, optional for public datasets)
   - `SANITY_REVALIDATION_SECRET` (random secret string)
3. Configure a Sanity Webhook pointing to `https://yourdomain.com/api/revalidate` with header `x-revalidation-secret: <your-secret>` so changes appear on the live website immediately.

### Owner Routine Workflow
- **Adding a new completed order:** Open Sanity Studio → **Previous Work** → Create new → upload photos → enter a unique reference code (e.g. `SK-024`) → confirm **Customer Approved Publishing** is checked → Publish → share `https://yourdomain.com/work/sk-024` on WhatsApp.
- **Updating products:** Open **Products** → add/edit product name, photos, widths, tape colours, and print colours → toggle Published/Featured.
- **Updating contact details or logo:** Open **Business Settings** → update WhatsApp number, phone, address, hours, Google Maps URL, or upload the official SK Tapes logo.
- **Editing FAQs or homepage copy:** Open **FAQs** or **Homepage Content**.

---

## 4. Asset Replacement Workflow

Current imagery in `public/images/` consists of studio demonstration visuals with fictional sample brands (`Northleaf`, `Voltcart`, `Urban Thread`, `MedIQ Pharma`, `Greenbowl`, `Orbit Electronics`).

Before public launch:
1. Photograph real SK Tapes rolls and authorised customer cartons with consistent neutral lighting and warm off-white seamless backdrop.
2. Upload them via Sanity CMS (recommended) or replace the files under `public/images/`.
3. Set `isDemo: false` on published records and set `NEXT_PUBLIC_DEMO_MODE=false` in production so `robots.txt` allows search indexing and sample badges are removed.

---

## 5. Production Deployment (Vercel)

1. Push this repository to GitHub/GitLab/Bitbucket.
2. Import the repository in Vercel (Next.js App Router is detected automatically).
3. Configure environment variables (`NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_WHATSAPP_NUMBER`, `NEXT_PUBLIC_DEMO_MODE=false`, and optional Sanity keys).
4. Add your custom domain (e.g. `sktapes.in`) in Vercel → Domains and update DNS records (`A` / `CNAME`). Vercel provisions HTTPS automatically.
5. Verify `/sitemap.xml`, `/robots.txt`, `/opengraph-image`, and a WhatsApp link preview test after DNS propagates.

---

## 6. Analytics & Business Insights

Event tracking in `src/lib/analytics/index.ts` is provider-independent and privacy-first:
- Tracks outbound intent (`whatsapp_clicked`, `call_clicked`), showroom engagement (`product_view`, `portfolio_view`, `product_filter_used`), designer usage (`designer_started`, `logo_selected`, `tape_colour_changed`, `preview_mode_changed`, `design_downloaded`), and sharing (`product_shared`, `product_link_copied`).
- **Never collects** uploaded logos, typed company names, phone numbers, or WhatsApp message text.
- Note: `whatsapp_clicked` measures outbound intent, not confirmed orders.

---

## 7. Known Limitations

- Standard WhatsApp Click-to-Chat URLs cannot auto-attach a customer's uploaded logo image; customers download the generated PNG preview and attach it in WhatsApp.
- 3D Roll and 3D Box previews require WebGL; devices without WebGL automatically fall back to the 2D HTML Canvas strip preview.
- Legal pages (`/privacy`, `/terms`) reflect actual client-side data handling and should be reviewed by the business owner before launch.
