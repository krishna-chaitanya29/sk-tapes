import { z } from "zod";

export const imageSchema = z.object({
  src: z.string().min(1),
  alt: z.string().default(""),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
  /** Visual is a rendering / generated demonstration, not a photograph of real stock. */
  illustrative: z.boolean().optional(),
});
export type ContentImage = z.infer<typeof imageSchema>;

export const socialSchema = z.object({ label: z.string(), url: z.string().url() });

export const businessSchema = z.object({
  name: z.string(),
  tagline: z.string().optional(),
  description: z.string().optional(),
  whatsappNumber: z.string().regex(/^\d{10,15}$/).optional(),
  phoneNumber: z.string().optional(),
  email: z.string().email().optional(),
  address: z.string().optional(),
  hours: z.string().optional(),
  mapsUrl: z.string().url().optional(),
  gstin: z.string().optional(),
  social: z.array(socialSchema).default([]),
  logoUrl: z.string().optional(),
});
export type BusinessInfo = z.infer<typeof businessSchema>;

export const productSchema = z.object({
  id: z.string(),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string(),
  category: z.string(),
  shortDescription: z.string(),
  description: z.string(),
  benefit: z.string().optional(),
  images: z.array(imageSchema).min(1),
  videoUrl: z.string().optional(),
  material: z.string(),
  printType: z.enum(["printed", "plain", "warning"]),
  widthsMm: z.array(z.number()).default([]),
  rollLengthsM: z.array(z.number()).default([]),
  tapeColours: z.array(z.string()).default([]),
  printColours: z.array(z.string()).default([]),
  maxPrintColours: z.number().optional(),
  applications: z.array(z.string()).default([]),
  customisation: z.array(z.string()).default([]),
  moq: z.string().optional(),
  leadTime: z.string().optional(),
  relatedWork: z.array(z.string()).default([]),
  relatedProducts: z.array(z.string()).default([]),
  /** Default designer configuration for this product. */
  designerPreset: z
    .object({ tapeColour: z.string().optional(), printColour: z.string().optional(), widthMm: z.number().optional() })
    .optional(),
  featured: z.boolean().default(false),
  published: z.boolean().default(true),
  isDemo: z.boolean().default(false),
  order: z.number().default(100),
});
export type Product = z.infer<typeof productSchema>;

export const workSchema = z.object({
  ref: z.string().regex(/^SK-\d{3,5}$/),
  slug: z.string(),
  title: z.string(),
  brand: z.string(),
  summary: z.string(),
  images: z.array(imageSchema).min(1),
  videoUrl: z.string().optional(),
  productId: z.string(),
  category: z.string(),
  industry: z.string().optional(),
  tapeColour: z.string(),
  printColour: z.string(),
  printConfig: z.string(),
  material: z.string(),
  widthMm: z.number().optional(),
  relatedProducts: z.array(z.string()).default([]),
  featured: z.boolean().default(false),
  published: z.boolean().default(true),
  /** Customer has approved publishing their branding. Must be true to publish real work. */
  publishingApproved: z.boolean().default(false),
  isDemo: z.boolean().default(false),
  order: z.number().default(100),
});
export type WorkProject = z.infer<typeof workSchema>;

export const faqSchema = z.object({ id: z.string(), question: z.string(), answer: z.string(), order: z.number().default(100) });
export type Faq = z.infer<typeof faqSchema>;

export const stepSchema = z.object({ title: z.string(), body: z.string() });
export type ProcessStep = z.infer<typeof stepSchema>;

export const capabilitySchema = z.object({ title: z.string(), body: z.string(), icon: z.string().optional() });
export type Capability = z.infer<typeof capabilitySchema>;

export const testimonialSchema = z.object({
  name: z.string(),
  business: z.string(),
  quote: z.string(),
  product: z.string().optional(),
  photo: imageSchema.optional(),
  rating: z.number().min(1).max(5).optional(),
  verified: z.literal(true),
});
export type Testimonial = z.infer<typeof testimonialSchema>;

export const industrySchema = z.object({ title: z.string(), body: z.string(), image: imageSchema });
export type Industry = z.infer<typeof industrySchema>;

export const productionItemSchema = z.object({ title: z.string(), body: z.string(), image: imageSchema, videoUrl: z.string().optional() });
export type ProductionItem = z.infer<typeof productionItemSchema>;

export interface HomeContent {
  heroEyebrow: string;
  heroTitle: string[];
  heroBody: string;
  heroNote?: string;
  steps: ProcessStep[];
  capabilities: Capability[];
  industries: Industry[];
  production: ProductionItem[];
  testimonials: Testimonial[];
}
