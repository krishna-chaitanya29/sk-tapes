/**
 * Sanity CMS Schema Definitions for SK Tapes.
 *
 * Ready to import into a Sanity Studio v3+ project (`sanity.config.ts`).
 * Covers all owner-managed content:
 *  - Products (custom printed & plain tapes)
 *  - Previous Work (with stable SK-XXX reference codes & customer publishing consent)
 *  - Business Settings (single source of truth for logo, WhatsApp, phone, address, maps)
 *  - Homepage Content (copy, steps, capabilities, industries, production, verified testimonials)
 *  - FAQs
 */

export const productSchema = {
  name: "product",
  title: "Products",
  type: "document",
  fields: [
    { name: "name", title: "Product Name", type: "string", validation: (R: { required: () => unknown }) => R.required() },
    { name: "slug", title: "URL Slug", type: "slug", options: { source: "name" }, validation: (R: { required: () => unknown }) => R.required() },
    { name: "category", title: "Category", type: "string", options: { list: ["Printed BOPP", "Paper tape", "Warning tape", "Plain tape"] } },
    { name: "shortDescription", title: "Short Description", type: "text", rows: 2 },
    { name: "benefit", title: "One-Line Benefit", type: "string" },
    { name: "description", title: "Full Description", type: "text", rows: 5 },
    {
      name: "images",
      title: "Product Photographs",
      type: "array",
      of: [
        {
          type: "image",
          options: { hotspot: true },
          fields: [
            { name: "alt", title: "Alt Text", type: "string" },
            { name: "illustrative", title: "Illustrative / Sample Visual", type: "boolean", initialValue: false },
          ],
        },
      ],
    },
    { name: "material", title: "Material", type: "string", initialValue: "BOPP film" },
    { name: "printType", title: "Print Type", type: "string", options: { list: ["printed", "plain", "warning"] }, initialValue: "printed" },
    { name: "widthsMm", title: "Available Widths (mm)", type: "array", of: [{ type: "number" }] },
    { name: "rollLengthsM", title: "Available Roll Lengths (m)", type: "array", of: [{ type: "number" }] },
    { name: "tapeColours", title: "Supported Tape Colours", type: "array", of: [{ type: "string" }] },
    { name: "printColours", title: "Supported Print Colours", type: "array", of: [{ type: "string" }] },
    { name: "applications", title: "Applications", type: "array", of: [{ type: "string" }] },
    { name: "moq", title: "Minimum Order Quantity (only if confirmed)", type: "string" },
    { name: "leadTime", title: "Lead Time (only if confirmed)", type: "string" },
    { name: "featured", title: "Featured on Homepage", type: "boolean", initialValue: false },
    { name: "published", title: "Published", type: "boolean", initialValue: true },
    { name: "order", title: "Display Order", type: "number", initialValue: 100 },
  ],
};

export const workSchema = {
  name: "work",
  title: "Previous Work",
  type: "document",
  fields: [
    { name: "ref", title: "Reference Code (e.g. SK-024)", type: "string", validation: (R: { required: () => unknown }) => R.required() },
    { name: "title", title: "Design Title", type: "string", validation: (R: { required: () => unknown }) => R.required() },
    { name: "brand", title: "Customer / Brand Name (only with permission)", type: "string" },
    { name: "summary", title: "Short Summary", type: "text", rows: 3 },
    {
      name: "images",
      title: "Order Photographs",
      type: "array",
      of: [{ type: "image", options: { hotspot: true }, fields: [{ name: "alt", title: "Alt Text", type: "string" }] }],
    },
    { name: "category", title: "Category", type: "string" },
    { name: "tapeColour", title: "Tape Colour ID", type: "string" },
    { name: "printColour", title: "Print Colour ID", type: "string" },
    { name: "printConfig", title: "Print Configuration (e.g. 1 colour)", type: "string" },
    { name: "material", title: "Material", type: "string", initialValue: "BOPP film" },
    { name: "widthMm", title: "Width (mm)", type: "number" },
    { name: "publishingApproved", title: "Customer Approved Publishing", type: "boolean", initialValue: false },
    { name: "featured", title: "Featured on Homepage", type: "boolean", initialValue: false },
    { name: "published", title: "Published", type: "boolean", initialValue: false },
    { name: "archived", title: "Archived", type: "boolean", initialValue: false },
    { name: "order", title: "Display Order", type: "number", initialValue: 100 },
  ],
};

export const businessSettingsSchema = {
  name: "businessSettings",
  title: "Business Settings",
  type: "document",
  fields: [
    { name: "name", title: "Business Name", type: "string", initialValue: "SK Tapes" },
    { name: "logo", title: "Official Logo", type: "image" },
    { name: "tagline", title: "Tagline", type: "string" },
    { name: "description", title: "Short Business Description", type: "text", rows: 3 },
    { name: "whatsappNumber", title: "WhatsApp Number (digits only, with country code, e.g. 919876543210)", type: "string" },
    { name: "phoneNumber", title: "Display Phone Number", type: "string" },
    { name: "email", title: "Business Email", type: "string" },
    { name: "address", title: "Business Address", type: "text", rows: 3 },
    { name: "hours", title: "Business Hours", type: "string" },
    { name: "mapsUrl", title: "Google Maps URL", type: "url" },
    { name: "gstin", title: "GSTIN (optional)", type: "string" },
    {
      name: "social",
      title: "Verified Social Media Links",
      type: "array",
      of: [{ type: "object", fields: [{ name: "label", type: "string" }, { name: "url", type: "url" }] }],
    },
  ],
};

export const faqSchema = {
  name: "faq",
  title: "FAQs",
  type: "document",
  fields: [
    { name: "question", title: "Question", type: "string" },
    { name: "answer", title: "Answer", type: "text", rows: 4 },
    { name: "order", title: "Display Order", type: "number", initialValue: 100 },
  ],
};

export const homePageSchema = {
  name: "homePage",
  title: "Homepage Content",
  type: "document",
  fields: [
    { name: "heroEyebrow", title: "Hero Eyebrow", type: "string" },
    { name: "heroTitle", title: "Hero Headline Lines", type: "array", of: [{ type: "string" }] },
    { name: "heroBody", title: "Hero Supporting Copy", type: "text", rows: 2 },
    { name: "heroNote", title: "Hero Capability Line", type: "string" },
    {
      name: "testimonials",
      title: "Verified Customer Testimonials",
      type: "array",
      of: [
        {
          type: "object",
          fields: [
            { name: "name", type: "string" },
            { name: "business", type: "string" },
            { name: "quote", type: "text" },
            { name: "product", type: "string" },
            { name: "verified", type: "boolean", initialValue: false },
          ],
        },
      ],
    },
  ],
};

export const schemaTypes = [
  productSchema,
  workSchema,
  businessSettingsSchema,
  faqSchema,
  homePageSchema,
];
