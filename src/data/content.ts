import type { Faq, HomeContent } from "@/types/content";

/**
 * Editable website copy (demo defaults). All of this is managed in the CMS
 * when connected. Answers deliberately avoid commitments that SK Tapes has not
 * confirmed (MOQ, lead times, delivery areas, pricing) and direct visitors to ask.
 */
export const demoFaqs: Faq[] = [
  { id: "logo", question: "Can you print my company logo?", answer: "Yes. Custom logo printing is what we do. Send your logo on WhatsApp and we'll confirm how it will print on tape and suggest the best colours.", order: 1 },
  { id: "colours", question: "What tape colours are available?", answer: "Common options include white, brown, transparent and several solid colours. You can preview them in our designer. Ask us for the current list or a specific shade.", order: 2 },
  { id: "moq", question: "What is the minimum order quantity?", answer: "Minimum quantities depend on the tape type and the number of print colours. Share your requirement on WhatsApp and we'll confirm the minimum for your order.", order: 3 },
  { id: "sizes", question: "What sizes do you offer?", answer: "Popular widths include 48 mm and 72 mm, with different roll lengths. Confirm the exact width and length for your cartons with us before ordering.", order: 4 },
  { id: "multi", question: "Can I print multiple colours?", answer: "Multicolour printing is possible for many designs. The number of colours affects price, so we'll recommend the most practical option for your artwork.", order: 5 },
  { id: "format", question: "Which logo format should I provide?", answer: "A vector file (AI, EPS, PDF or SVG) gives the sharpest result. A clear, high-resolution PNG or JPG also works for discussion – we'll tell you if anything needs improving.", order: 6 },
  { id: "proof", question: "Can I see a design before printing?", answer: "Yes. Use our online designer for a quick preview. Before printing, the artwork is shared with you for review and approval.", order: 7 },
  { id: "samples", question: "Can I order samples?", answer: "Ask us on WhatsApp about samples of existing printed tapes and what is possible for your design.", order: 8 },
  { id: "time", question: "How long does production take?", answer: "Timing depends on quantity, artwork and the current schedule. We'll share an expected timeline with your quotation.", order: 9 },
  { id: "delivery", question: "Do you deliver to my location?", answer: "Tell us your city and pincode on WhatsApp and we'll confirm delivery options and charges.", order: 10 },
  { id: "repeat", question: "How do I place a repeat order?", answer: "Message us your previous design reference (for example SK-001) or the order details and the quantity you need.", order: 11 },
  { id: "pricing", question: "How is pricing calculated?", answer: "Price depends on tape width, roll length, material, number of print colours and quantity. Share these details – or simply send your logo – and we'll prepare a quotation.", order: 12 },
];

export const demoHome: HomeContent = {
  heroEyebrow: "Custom printed packaging tape",
  heroTitle: ["Your Brand.", "On Every Box."],
  heroBody: "Custom-printed packaging tapes that put your business on every delivery.",
  heroNote: "Your logo · Your colours · Bulk enquiries welcome",
  steps: [
    { title: "Share your logo and requirements", body: "Send your logo, business name or message on WhatsApp – or create a preview in our designer." },
    { title: "Choose tape size and colours", body: "We help you pick the tape colour, print colour, width and roll length that suit your cartons." },
    { title: "Receive your quotation", body: "Get a clear quotation based on your quantity and print requirements." },
    { title: "Review and approve the artwork", body: "We share the artwork layout. Nothing is printed until you approve it." },
    { title: "Printing and delivery", body: "Your tape is printed, quality-checked, packed and dispatched." },
  ],
  capabilities: [
    { title: "Printed with your branding", body: "Logos, business names, websites, messages and handling instructions.", icon: "stamp" },
    { title: "Many tape colours", body: "White, brown, transparent and solid colours to match your packaging.", icon: "palette" },
    { title: "Help with artwork", body: "Not sure your logo will print well? We'll advise before anything is printed.", icon: "pen" },
    { title: "Approval before printing", body: "You review the artwork layout first. No surprises on delivery.", icon: "check" },
    { title: "Bulk requirements", body: "Supply for growing brands, warehouses and distributors.", icon: "boxes" },
    { title: "Direct WhatsApp support", body: "Talk directly with SK Tapes – no forms, no call centres.", icon: "chat" },
  ],
  industries: [
    { title: "E-commerce", body: "Make the unboxing moment start at the doorstep.", image: { src: "/images/industries/ecommerce.jpg", alt: "Parcels sealed with white printed tape at a doorstep", illustrative: true } },
    { title: "Apparel", body: "Premium tape for fashion parcels and boutique orders.", image: { src: "/images/industries/apparel.jpg", alt: "Apparel shipping box sealed with black printed tape", illustrative: true } },
    { title: "Electronics", body: "Clear branded tape that also signals tamper evidence.", image: { src: "/images/work/voltcart-2.jpg", alt: "Transparent printed tape on an electronics carton", illustrative: true } },
    { title: "Pharma & healthcare", body: "Clean, clinical branding with handling instructions.", image: { src: "/images/work/mediq.jpg", alt: "White printed tape on a pharma carton", illustrative: true } },
    { title: "Food brands", body: "Paper tape and natural tones for food packaging.", image: { src: "/images/work/greenbowl.jpg", alt: "Kraft paper tape on a food carton", illustrative: true } },
    { title: "Manufacturing & wholesale", body: "Identify your cartons across the supply chain.", image: { src: "/images/work/orbit.jpg", alt: "Orange printed tape on a wholesale carton", illustrative: true } },
  ],
  /** Hidden until genuine SK Tapes production photos/videos are supplied. */
  production: [],
  /** Hidden until verified testimonials are supplied. Never add fictional reviews. */
  testimonials: [],
};
