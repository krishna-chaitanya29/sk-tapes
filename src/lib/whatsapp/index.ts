/**
 * WhatsApp Click-to-Chat helpers for SK Tapezu (Tapes World).
 * - Never sends anything automatically: links open WhatsApp with a pre-filled
 *   draft that the customer reviews and sends themselves.
 * - Only includes fields that have values (no "undefined" lines).
 * - Never puts uploaded artwork or private data in URLs.
 */

export type EnquiryField = { label: string; value: string | number | undefined | null };

export interface EnquiryInput {
  intro: string;
  fields?: EnquiryField[];
  closing?: string;
  link?: string;
  linkLabel?: string;
}

export function buildMessage({ intro, fields = [], closing, link, linkLabel = "Link" }: EnquiryInput): string {
  const lines: string[] = ["Hello SK Tapezu,", "", intro];
  const filled = fields.filter((f) => f.value !== undefined && f.value !== null && String(f.value).trim() !== "");
  if (filled.length) {
    lines.push("");
    for (const f of filled) lines.push(`${f.label}: ${String(f.value).trim()}`);
  }
  if (closing) lines.push("", closing);
  if (link) lines.push("", `${linkLabel}: ${link}`);
  return lines.join("\n");
}

export function whatsappUrl(number: string | undefined, message: string): string | null {
  if (!number || !/^\d{10,15}$/.test(number)) return null;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export function telUrl(phone: string | undefined): string | null {
  if (!phone) return null;
  const cleaned = phone.replace(/[^\d+]/g, "");
  return cleaned.replace(/\D/g, "").length >= 6 ? `tel:${cleaned}` : null;
}

export const messages = {
  general(): string {
    return "Hello SK Tapezu, I visited your website and would like a quotation for custom printed packaging tapes (45 micron, MOQ 2 boxes, free cylinder charges).";
  },

  product(p: { name: string; width?: string; length?: string; tapeColour?: string; printColour?: string; quantity?: string; url?: string }): string {
    return buildMessage({
      intro: "I'm interested in the following product.",
      fields: [
        { label: "Product", value: p.name },
        { label: "Tape colour", value: p.tapeColour },
        { label: "Width", value: p.width },
        { label: "Roll length", value: p.length },
        { label: "Print colour", value: p.printColour },
        { label: "Quantity", value: p.quantity },
      ],
      closing: "Please share the quotation and delivery details.",
      link: p.url,
      linkLabel: "Product link",
    });
  },

  work(w: { ref: string; url?: string }): string {
    return buildMessage({
      intro: `I liked design ${w.ref} on your website.\n\nI would like a similar tape with my company's branding.`,
      closing: "Please share the quotation and available options.",
      link: w.url,
      linkLabel: "Reference",
    });
  },

  design(d: {
    tapeType?: string;
    tapeColour?: string;
    printColour?: string;
    width?: string;
    length?: string;
    quantity?: string;
    hasLogo?: boolean;
    url?: string;
  }): string {
    return buildMessage({
      intro: "I created a customised tape preview on your website.",
      fields: [
        { label: "Tape type", value: d.tapeType },
        { label: "Tape colour", value: d.tapeColour },
        { label: "Print colour", value: d.printColour },
        { label: "Width", value: d.width },
        { label: "Roll length", value: d.length },
        { label: "Quantity", value: d.quantity },
      ],
      closing: `${d.hasLogo ? "I'll attach my design preview in this chat.\n\n" : ""}Please share the quotation and artwork approval process.`,
      link: d.url,
      linkLabel: "Design settings",
    });
  },
};
