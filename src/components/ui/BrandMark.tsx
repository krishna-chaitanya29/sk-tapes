/**
 * SK Tapezu (Tapes World) wordmark & tape-roll emblem.
 * Replaced automatically if an official logo URL is uploaded in the CMS.
 */
import React from "react";

export function BrandMark({
  name = "SK Tapezu",
  logoUrl,
  inverted = false,
}: {
  name?: string;
  logoUrl?: string;
  inverted?: boolean;
}) {
  if (logoUrl) {
    return (
      <span className="inline-flex items-center gap-2.5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logoUrl} alt={name} className="h-8 w-auto object-contain" />
      </span>
    );
  }

  const isDefault = name.toLowerCase().includes("tapezu") || name.toLowerCase().includes("tapzu");

  return (
    <span className="inline-flex items-center gap-2.5">
      <svg
        width="30"
        height="30"
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <circle cx="13" cy="15" r="10.5" fill={inverted ? "#FF611A" : "#071525"} />
        <circle cx="13" cy="15" r="5" fill={inverted ? "#071525" : "#FAFAF7"} />
        <circle cx="13" cy="15" r="3.4" stroke="#C69C6D" strokeWidth="1.6" />
        <path d="M13 25.5H29V20.5H20.5" fill="#FF611A" />
      </svg>
      <span className="flex flex-col leading-none">
        {isDefault ? (
          <span className="font-display text-lg font-extrabold tracking-tight">
            <span className={inverted ? "text-white" : "text-navy-deep"}>SK</span>
            <span className={inverted ? "text-accent" : "text-[#B8251C]"}>Tapezu</span>
          </span>
        ) : (
          <span
            className={`font-display text-lg font-extrabold tracking-tight ${
              inverted ? "text-white" : "text-navy-deep"
            }`}
          >
            {name}
          </span>
        )}
        <span
          className={`mt-0.5 text-[9px] font-bold uppercase tracking-[0.2em] ${
            inverted ? "text-white/60" : "text-muted"
          }`}
        >
          Tapes World
        </span>
      </span>
    </span>
  );
}
