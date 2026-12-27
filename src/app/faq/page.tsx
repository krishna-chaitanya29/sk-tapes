import type { Metadata } from "next";
import { getBusiness, getFaqs } from "@/lib/cms";
import { messages } from "@/lib/whatsapp";
import { FaqAccordion } from "@/components/shared/FaqAccordion";
import { WhatsAppButton } from "@/components/whatsapp/WhatsAppAction";

export const metadata: Metadata = {
  title: "Frequently Asked Questions",
  description:
    "Answers to common questions about SK Tapes custom printed packaging tapes, logo formats, tape colours, sizes, artwork approval and ordering.",
};

export default async function FaqPage() {
  const [faqs, business] = await Promise.all([getFaqs(), getBusiness()]);

  return (
    <section className="py-10 sm:py-16">
      <div className="container-x max-w-3xl">
        <p className="eyebrow">Support</p>
        <h1 className="h-section mt-2">Frequently Asked Questions</h1>
        <p className="lead mt-2">
          Answers to the most common questions about custom printed packaging tapes.
        </p>

        <div className="mt-8">
          <FaqAccordion items={faqs} />
        </div>

        <div className="card mt-10 flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-lg font-extrabold text-navy-deep">
              Still have a question?
            </h2>
            <p className="mt-1 text-sm text-muted">
              Message SK Tapes directly on WhatsApp for quick answers.
            </p>
          </div>
          <WhatsAppButton
            business={business}
            message={messages.general()}
            label="Ask on WhatsApp"
            className="btn btn-whatsapp"
            placement="faq_page"
          />
        </div>
      </div>
    </section>
  );
}
