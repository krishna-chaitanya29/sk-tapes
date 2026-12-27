"use client";

import React, { useState } from "react";
import { Check, Copy, MessageCircle, Phone, X } from "lucide-react";
import { whatsappUrl, telUrl } from "@/lib/whatsapp";
import { track } from "@/lib/analytics";
import type { BusinessInfo } from "@/types/content";

interface WhatsAppButtonProps {
  business: BusinessInfo;
  message: string;
  label?: string;
  className?: string;
  placement?: string;
  productId?: string;
  portfolioRef?: string;
  showPreviewModal?: boolean;
  hasLogo?: boolean;
  onDownloadPreview?: () => void;
}

export function WhatsAppButton({
  business,
  message,
  label = "Get Quote on WhatsApp",
  className = "btn btn-whatsapp",
  placement = "page",
  productId,
  portfolioRef,
  showPreviewModal = false,
  hasLogo = false,
  onDownloadPreview,
}: WhatsAppButtonProps) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const url = whatsappUrl(business.whatsappNumber, message);

  const handleClick = (e: React.MouseEvent) => {
    track("whatsapp_clicked", {
      placement,
      ...(productId ? { product_id: productId } : {}),
      ...(portfolioRef ? { portfolio_ref: portfolioRef } : {}),
    });
    if (!url || showPreviewModal) {
      e.preventDefault();
      setOpen(true);
    }
  };

  const copyMessage = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      /* clipboard denied */
    }
  };

  return (
    <>
      {url && !showPreviewModal ? (
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleClick}
          className={className}
        >
          <MessageCircle className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </a>
      ) : (
        <button type="button" onClick={handleClick} className={className}>
          <MessageCircle className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </button>
      )}

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-navy-deep/60 p-0 sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="wa-dialog-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <div className="w-full max-w-lg rounded-t-2xl bg-white p-6 shadow-lift sm:rounded-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="eyebrow">WhatsApp quotation</p>
                <h3 id="wa-dialog-title" className="mt-1 text-xl font-extrabold text-navy-deep">
                  Review your enquiry
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-md text-muted hover:bg-soft hover:text-navy-deep"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {hasLogo && (
              <div className="mt-4 rounded-lg border border-accent/30 bg-accent-soft/50 p-3.5 text-sm text-navy-deep">
                <p className="font-semibold">Attaching your design preview</p>
                <p className="mt-1 text-muted">
                  WhatsApp links cannot attach images automatically. Download your preview first, then attach it once WhatsApp opens.
                </p>
                {onDownloadPreview && (
                  <button
                    type="button"
                    onClick={onDownloadPreview}
                    className="btn btn-outline btn-sm mt-2.5"
                  >
                    Download preview PNG
                  </button>
                )}
              </div>
            )}

            <div className="mt-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                Message ready to send
              </p>
              <pre className="mt-1.5 max-h-48 overflow-y-auto whitespace-pre-wrap rounded-lg border border-line bg-warm p-3.5 font-sans text-sm leading-relaxed text-graphite">
                {message}
              </pre>
            </div>

            {!url && (
              <div className="mt-4 rounded-lg border border-line bg-soft p-3.5 text-xs leading-relaxed text-muted">
                <strong className="text-navy-deep">WhatsApp number not configured yet.</strong>{" "}
                Set <code className="rounded bg-white px-1 py-0.5 text-navy-deep">NEXT_PUBLIC_WHATSAPP_NUMBER</code> in{" "}
                <code className="rounded bg-white px-1 py-0.5 text-navy-deep">.env.local</code> or in the CMS Business Settings to enable direct Click-to-Chat. You can copy this message below.
              </div>
            )}

            <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
              {url && (
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-whatsapp flex-1"
                  onClick={() => setOpen(false)}
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Open in WhatsApp
                </a>
              )}
              <button type="button" onClick={copyMessage} className="btn btn-outline flex-1">
                {copied ? <Check className="h-4 w-4 text-success" /> : <Copy className="h-4 w-4" />}
                {copied ? "Message copied" : "Copy message"}
              </button>
            </div>

            <p className="mt-3 text-center text-xs text-muted">
              You review and send the message yourself in WhatsApp. Nothing is sent automatically.
            </p>
          </div>
        </div>
      )}
    </>
  );
}

export function CallButton({
  business,
  label = "Call SK Tapes",
  className = "btn btn-outline",
  placement = "page",
}: {
  business: BusinessInfo;
  label?: string;
  className?: string;
  placement?: string;
}) {
  const href = telUrl(business.phoneNumber);
  if (!href) return null;
  return (
    <a
      href={href}
      onClick={() => track("call_clicked", { placement })}
      className={className}
    >
      <Phone className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </a>
  );
}
