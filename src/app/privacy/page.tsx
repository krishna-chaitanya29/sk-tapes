import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How SK Tapes handles your browser data, uploaded logos and enquiries.",
};

export default function PrivacyPage() {
  return (
    <section className="py-10 sm:py-16">
      <div className="container-x max-w-3xl space-y-6 text-sm leading-relaxed text-graphite sm:text-base">
        <div>
          <p className="eyebrow">Legal</p>
          <h1 className="h-section mt-2">Privacy Policy</h1>
          <p className="mt-3 rounded-lg border border-accent/35 bg-accent-soft/50 p-3.5 text-xs text-navy-deep">
            <strong>Pre-launch notice:</strong> This policy accurately describes how the website processes data today. Please have the business owner or legal counsel review and confirm jurisdiction and contact details before public launch.
          </p>
        </div>

        <div>
          <h2 className="font-display text-lg font-extrabold text-navy-deep">
            1. No account or personal details required to browse
          </h2>
          <p className="mt-2 text-muted">
            You can browse products, explore previous work, and use the interactive tape designer without creating an account or entering your name, email, or phone number.
          </p>
        </div>

        <div>
          <h2 className="font-display text-lg font-extrabold text-navy-deep">
            2. Customer logos uploaded in the tape designer
          </h2>
          <p className="mt-2 text-muted">
            Any logo image you select in the tape designer is processed entirely inside your web browser. Your logo is <strong>never uploaded to SK Tapes servers</strong> and is never sent to analytics services. It is temporarily kept in your browser&apos;s session storage so your preview stays intact while you browse, and you can delete it at any time from the designer or by closing the browser tab.
          </p>
        </div>

        <div>
          <h2 className="font-display text-lg font-extrabold text-navy-deep">
            3. WhatsApp enquiries and phone calls
          </h2>
          <p className="mt-2 text-muted">
            Clicking a WhatsApp button prepares a message draft and opens WhatsApp. No message is sent automatically — you review and choose whether to send it. Once you message SK Tapes on WhatsApp, your conversation is governed by WhatsApp&apos;s privacy policy and used by SK Tapes solely to prepare your quotation and fulfil orders.
          </p>
        </div>

        <div>
          <h2 className="font-display text-lg font-extrabold text-navy-deep">
            4. Optional website analytics
          </h2>
          <p className="mt-2 text-muted">
            If analytics are enabled by the site owner, only aggregate, non-personal interaction counts (such as product views or button clicks) are recorded with consent. Uploaded logos, typed company names, phone numbers, and WhatsApp message contents are never collected.
          </p>
        </div>
      </div>
    </section>
  );
}
