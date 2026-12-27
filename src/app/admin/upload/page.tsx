import type { Metadata } from "next";
import { WorkUploadForm } from "@/components/admin/WorkUploadForm";

export const metadata: Metadata = {
  title: "Owner Work Upload",
  robots: { index: false, follow: false },
};

export default function AdminUploadPage() {
  return (
    <section className="py-10 sm:py-14">
      <div className="container-x max-w-2xl">
        <p className="eyebrow">SK Tapezu Owner Tool</p>
        <h1 className="h-section mt-2">Upload Completed Work Photos</h1>
        <p className="lead mt-2">
          Add photos of completed customer orders straight from your phone. Need to edit homepage banners, products, contact info or FAQs too?{" "}
          <a href="/admin" className="font-bold text-navy-deep underline">
            Open Full Admin Panel →
          </a>
        </p>

        <div className="mt-6">
          <WorkUploadForm />
        </div>

        <div className="mt-8 rounded-xl border border-line bg-white p-5 text-xs leading-relaxed text-muted">
          <p className="font-bold text-navy-deep">API Endpoint (for scripts / automation):</p>
          <p className="mt-1">
            <code>POST /api/work</code> (<code>multipart/form-data</code>) with header{" "}
            <code>x-upload-key: &lt;ADMIN_UPLOAD_KEY&gt;</code>, fields <code>title</code>,{" "}
            <code>photos</code> (1–6 image files), and optional <code>ref</code>,{" "}
            <code>brand</code>, <code>tapeColour</code>, <code>printColour</code>,{" "}
            <code>widthMm</code>.
          </p>
        </div>
      </div>
    </section>
  );
}
