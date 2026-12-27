import type { Faq, HomeContent } from "@/types/content";

/**
 * SK Tapezu (Tapes World) website copy & FAQs.
 * Confirmed commercial terms:
 *  - Minimum Order Quantity (MOQ): 2 Boxes
 *  - Cylinder Charges: FREE
 *  - Quality: 45 Micron BOPP
 *  - Standard Roll Lengths: 50m, 100m, 150m, 200m, 300m
 */
export const demoFaqs: Faq[] = [
  { id: "moq", question: "What is the minimum order quantity (MOQ)?", answer: "Our minimum order quantity is just 2 boxes — making custom logo printed tape accessible for growing businesses, D2C brands, and bulk buyers alike.", order: 1 },
  { id: "cylinder", question: "Are there any cylinder or printing plate charges?", answer: "No — cylinder charges are completely FREE at SK Tapezu. You pay only for your tape boxes with zero upfront cylinder setup cost.", order: 2 },
  { id: "quality", question: "What is the tape thickness and quality?", answer: "We supply commercial-grade 45 micron BOPP packaging tape with strong adhesive grip for secure carton sealing across shipping and warehousing.", order: 3 },
  { id: "lengths", question: "What standard roll lengths (metres) do you offer?", answer: "Our standard roll lengths are 50 mtr, 100 mtr, 150 mtr, 200 mtr, and 300 mtr — available in popular widths including 48 mm and 72 mm.", order: 4 },
  { id: "logo", question: "Can you print my company logo?", answer: "Yes. Custom logo printing is our specialty. Send your logo on WhatsApp (+91 83747 92976) or preview it right here in our online designer.", order: 5 },
  { id: "colours", question: "What tape colours are available?", answer: "Common options include white, brown, transparent and solid brand colours. You can preview them in our designer or ask us on WhatsApp for custom shades.", order: 6 },
  { id: "multi", question: "Can I print multiple colours?", answer: "Yes, single-colour and multicolour printing are available. Share your logo on WhatsApp and we'll recommend the sharpest and most economical print setup.", order: 7 },
  { id: "format", question: "Which logo format should I provide?", answer: "A vector file (AI, EPS, PDF or SVG) gives the sharpest result. A clear, high-resolution PNG or JPG also works to start — we'll help prepare the print layout.", order: 8 },
  { id: "proof", question: "Can I see a design before printing?", answer: "Yes. Use our online designer for an instant preview. Before printing begins, we share the final artwork layout for your approval.", order: 9 },
  { id: "delivery", question: "Do you deliver to my location?", answer: "Send us your city and pincode on WhatsApp (+91 83747 92976) and we'll confirm dispatch timelines and delivery options.", order: 10 },
  { id: "repeat", question: "How do I place a repeat order?", answer: "Simply message us your previous design reference (for example SK-001) or business name and the number of boxes you need.", order: 11 },
  { id: "pricing", question: "How is pricing calculated?", answer: "Pricing depends on roll length (50m–300m), width, number of print colours, and box quantity (MOQ 2 boxes). Cylinder charges are FREE. Message us for an instant quotation.", order: 12 },
];

export const demoHome: HomeContent = {
  heroEyebrow: "SK Tapezu · Tapes World · Custom Tape Printing",
  heroTitle: ["Your Brand.", "On Every Box."],
  heroBody:
    "45-micron custom printed packaging tapes with FREE cylinder charges and an easy minimum order of just 2 boxes.",
  heroNote: "Standard lengths: 50m · 100m · 150m · 200m · 300m",
  steps: [
    { title: "Share your logo and requirements", body: "Send your logo or business name on WhatsApp (+91 83747 92976) — or preview it live in our designer." },
    { title: "Choose length, width & colours", body: "Pick your tape colour, print colour, width and roll length (50m, 100m, 150m, 200m or 300m)." },
    { title: "Get your quote (Free Cylinder)", body: "Receive transparent box pricing starting from just 2 boxes — with zero cylinder charges." },
    { title: "Review and approve the artwork", body: "We share the print layout for your confirmation. Nothing is printed until you approve." },
    { title: "Printing and dispatch", body: "Your 45-micron custom printed tapes are printed, quality-checked, packed and dispatched." },
  ],
  capabilities: [
    { title: "FREE Cylinder Charges", body: "Zero upfront cylinder or plate fees — start branding your parcels without heavy setup costs.", icon: "stamp" },
    { title: "Low MOQ — Just 2 Boxes", body: "Order from as low as 2 boxes, ideal for startups, D2C brands and large distributors alike.", icon: "boxes" },
    { title: "45 Micron Quality", body: "Consistent 45-micron commercial BOPP film with strong adhesive hold for transit security.", icon: "check" },
    { title: "5 Standard Roll Lengths", body: "Available in 50 mtr, 100 mtr, 150 mtr, 200 mtr and 300 mtr rolls to match your packing line.", icon: "palette" },
    { title: "Artwork Assistance", body: "Not sure if your logo will print cleanly? We review and prepare the layout before printing.", icon: "pen" },
    { title: "Direct WhatsApp Support", body: "Talk directly with SK Tapezu on +91 83747 92976 or sktapezu@gmail.com for fast quotes.", icon: "chat" },
  ],
  industries: [
    { title: "E-commerce", body: "Make the unboxing moment start at the doorstep.", image: { src: "/images/industries/ecommerce.jpg", alt: "Parcels sealed with white printed tape at a doorstep", illustrative: true } },
    { title: "Apparel", body: "Premium tape for fashion parcels and boutique orders.", image: { src: "/images/industries/apparel.jpg", alt: "Apparel shipping box sealed with black printed tape", illustrative: true } },
    { title: "Electronics", body: "Clear branded tape that also signals tamper evidence.", image: { src: "/images/work/voltcart-2.jpg", alt: "Transparent printed tape on an electronics carton", illustrative: true } },
    { title: "Pharma & healthcare", body: "Clean, clinical branding with handling instructions.", image: { src: "/images/work/mediq.jpg", alt: "White printed tape on a pharma carton", illustrative: true } },
    { title: "Food brands", body: "Paper tape and natural tones for food packaging.", image: { src: "/images/work/greenbowl.jpg", alt: "Kraft paper tape on a food carton", illustrative: true } },
    { title: "Manufacturing & wholesale", body: "Identify your cartons across the supply chain.", image: { src: "/images/work/orbit.jpg", alt: "Orange printed tape on a wholesale carton", illustrative: true } },
  ],
  production: [],
  testimonials: [],
};
