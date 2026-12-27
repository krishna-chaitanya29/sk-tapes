"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check, Copy, ExternalLink, Upload } from "lucide-react";
import { INK_COLOURS, TAPE_COLOURS, WIDTHS_MM } from "@/config/tape";

interface UploadResult {
  ref: string;
  title: string;
  shareUrl: string;
}

export function WorkUploadForm() {
  const [uploadKey, setUploadKey] = useState("");
  const [title, setTitle] = useState("");
  const [brand, setBrand] = useState("");
  const [ref, setRef] = useState("");
  const [tapeColour, setTapeColour] = useState("white");
  const [printColour, setPrintColour] = useState("navy");
  const [widthMm, setWidthMm] = useState("48");
  const [printConfig, setPrintConfig] = useState("1 colour");
  const [summary, setSummary] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<UploadResult | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResult(null);

    if (files.length === 0) {
      setError("Please select at least one photo of your completed tape order.");
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.set("uploadKey", uploadKey);
      fd.set("title", title);
      fd.set("brand", brand);
      if (ref.trim()) fd.set("ref", ref.trim());
      fd.set("tapeColour", tapeColour);
      fd.set("printColour", printColour);
      fd.set("widthMm", widthMm);
      fd.set("printConfig", printConfig);
      fd.set("summary", summary);
      for (const f of files) fd.append("photos", f);

      const res = await fetch("/api/work", { method: "POST", body: fd });
      const json = (await res.json()) as {
        ok?: boolean;
        error?: string;
        project?: { ref: string; title: string };
        shareUrl?: string;
      };

      if (!res.ok || !json.ok || !json.project || !json.shareUrl) {
        setError(json.error || "Upload failed. Please check your upload key and try again.");
        return;
      }

      setResult({
        ref: json.project.ref,
        title: json.project.title,
        shareUrl: json.shareUrl,
      });
      setTitle("");
      setBrand("");
      setRef("");
      setSummary("");
      setFiles([]);
    } catch {
      setError("Network error while uploading. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const copyLink = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* ignore */
    }
  };

  return (
    <form onSubmit={handleSubmit} className="card space-y-5 p-5 sm:p-7">
      <div>
        <label htmlFor="upload-key" className="field-label">
          Owner Upload Key
        </label>
        <input
          id="upload-key"
          type="password"
          required
          value={uploadKey}
          onChange={(e) => setUploadKey(e.target.value)}
          placeholder="Enter ADMIN_UPLOAD_KEY"
          className="field"
        />
      </div>

      <div>
        <label htmlFor="work-photos" className="field-label">
          Order Photos (1–6 images, PNG / JPG / WebP)
        </label>
        <input
          id="work-photos"
          type="file"
          accept="image/png,image/jpeg,image/webp"
          multiple
          onChange={(e) => setFiles(Array.from(e.target.files ?? []))}
          className="field py-2.5"
        />
        {files.length > 0 && (
          <p className="mt-1.5 text-xs font-semibold text-navy-deep">
            {files.length} {files.length === 1 ? "photo" : "photos"} selected:{" "}
            {files.map((f) => f.name).join(", ")}
          </p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="work-title" className="field-label">
            Design Title
          </label>
          <input
            id="work-title"
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. White tape, red logo"
            className="field"
          />
        </div>
        <div>
          <label htmlFor="work-ref" className="field-label">
            Reference Code <span className="font-normal text-muted">(auto if blank)</span>
          </label>
          <input
            id="work-ref"
            type="text"
            value={ref}
            onChange={(e) => setRef(e.target.value)}
            placeholder="e.g. SK-007"
            className="field"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="work-brand" className="field-label">
            Customer / Brand Name <span className="font-normal text-muted">(optional)</span>
          </label>
          <input
            id="work-brand"
            type="text"
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            placeholder="Only if customer approved"
            className="field"
          />
        </div>
        <div>
          <label htmlFor="work-print" className="field-label">
            Print Setup
          </label>
          <select
            id="work-print"
            value={printConfig}
            onChange={(e) => setPrintConfig(e.target.value)}
            className="field"
          >
            <option value="1 colour">1 colour</option>
            <option value="2 colours">2 colours</option>
            <option value="Multicolour">Multicolour</option>
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="work-tape-colour" className="field-label">
            Tape Colour
          </label>
          <select
            id="work-tape-colour"
            value={tapeColour}
            onChange={(e) => setTapeColour(e.target.value)}
            className="field"
          >
            {TAPE_COLOURS.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="work-ink-colour" className="field-label">
            Print Colour
          </label>
          <select
            id="work-ink-colour"
            value={printColour}
            onChange={(e) => setPrintColour(e.target.value)}
            className="field"
          >
            {INK_COLOURS.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="work-width" className="field-label">
            Width (mm)
          </label>
          <select
            id="work-width"
            value={widthMm}
            onChange={(e) => setWidthMm(e.target.value)}
            className="field"
          >
            {WIDTHS_MM.map((w) => (
              <option key={w} value={w}>
                {w} mm
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="work-summary" className="field-label">
          Short Description <span className="font-normal text-muted">(optional)</span>
        </label>
        <textarea
          id="work-summary"
          rows={2}
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          placeholder="e.g. 45-micron white BOPP tape printed in 2 colours for e-commerce cartons."
          className="field py-2.5"
        />
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-danger/30 bg-danger/5 p-3.5 text-sm font-medium text-danger"
        >
          {error}
        </div>
      )}

      {result && (
        <div
          role="status"
          className="rounded-lg border border-success/35 bg-success/10 p-4 text-sm text-navy-deep"
        >
          <p className="font-bold text-success">
            Published {result.ref} — {result.title}
          </p>
          <p className="mt-1 break-all text-xs text-muted">{result.shareUrl}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={copyLink} className="btn btn-outline btn-sm">
              {copied ? <Check className="h-4 w-4 text-success" /> : <Copy className="h-4 w-4" />}
              {copied ? "Link copied" : "Copy WhatsApp share link"}
            </button>
            <Link href={`/work/${result.ref.toLowerCase()}`} className="btn btn-dark btn-sm">
              View live page <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}

      <button type="submit" disabled={submitting} className="btn btn-primary btn-lg w-full">
        <Upload className="h-4 w-4" aria-hidden="true" />
        <span>{submitting ? "Uploading & Publishing…" : "Upload & Publish to Gallery"}</span>
      </button>
    </form>
  );
}
