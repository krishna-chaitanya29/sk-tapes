"use client";

import React, { useState } from "react";
import { Check, Copy, Share2 } from "lucide-react";
import { track } from "@/lib/analytics";

interface ShareButtonProps {
  title: string;
  text?: string;
  url?: string;
  label?: string;
  className?: string;
  productId?: string;
  portfolioRef?: string;
}

export function ShareButton({
  title,
  text,
  url,
  label = "Share",
  className = "btn btn-outline btn-sm",
  productId,
  portfolioRef,
}: ShareButtonProps) {
  const [status, setStatus] = useState<"idle" | "copied" | "shared" | "error">("idle");

  const handleShare = async () => {
    const shareUrl = url || (typeof window !== "undefined" ? window.location.href : "");
    const meta = {
      ...(productId ? { product_id: productId } : {}),
      ...(portfolioRef ? { portfolio_ref: portfolioRef } : {}),
    };

    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({ title, text, url: shareUrl });
        setStatus("shared");
        track("product_shared", { ...meta, method: "native" });
        setTimeout(() => setStatus("idle"), 2000);
        return;
      } catch (err) {
        if ((err as Error)?.name === "AbortError") return; // User cancelled cleanly
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      setStatus("copied");
      track("product_link_copied", { ...meta, method: "clipboard" });
      setTimeout(() => setStatus("idle"), 2400);
    } catch {
      setStatus("error");
      setTimeout(() => setStatus("idle"), 2600);
    }
  };

  return (
    <button type="button" onClick={handleShare} className={className} aria-live="polite">
      {status === "copied" || status === "shared" ? (
        <Check className="h-4 w-4 text-success" aria-hidden="true" />
      ) : status === "error" ? (
        <Copy className="h-4 w-4" aria-hidden="true" />
      ) : (
        <Share2 className="h-4 w-4" aria-hidden="true" />
      )}
      <span>
        {status === "copied"
          ? "Link copied"
          : status === "shared"
            ? "Shared"
            : status === "error"
              ? "Copy URL from bar"
              : label}
      </span>
    </button>
  );
}
