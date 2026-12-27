"use client";

import React, { useState } from "react";
import { MessageCircle } from "lucide-react";
import { TAPE_VARIETIES, type TapeVariety } from "@/data/tape-varieties";
import { buildMessage, whatsappUrl } from "@/lib/whatsapp";
import { track } from "@/lib/analytics";
import type { BusinessInfo } from "@/types/content";

const GROUPS: ("All" | TapeVariety["group"])[] = [
  "All",
  "Packaging",
  "Industrial",
  "Safety & Floor",
  "Specialty",
];

export function TapeVarietiesGrid({ business }: { business: BusinessInfo }) {
  const [group, setGroup] = useState<(typeof GROUPS)[number]>("All");
  const visible =
    group === "All" ? TAPE_VARIETIES : TAPE_VARIETIES.filter((t) => t.group === group);

  return (
    <div>
      {/* Group filter chips */}
      <div className="flex flex-wrap gap-2">
        {GROUPS.map((g) => (
          <button
            key={g}
            type="button"
            aria-pressed={group === g}
            onClick={() => setGroup(g)}
            className="chip min-h-[40px] text-xs"
          >
            {g === "All" ? `All 20 Types` : g}
          </button>
        ))}
      </div>

      {/* Responsive 20-variety grid */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {visible.map((t) => {
          const msg = buildMessage({
            intro: `I'm interested in ${t.name} from SK Tapezu (Tapes World).`,
            fields: [
              { label: "Tape variety", value: t.name },
              { label: "Category", value: t.group },
            ],
            closing: "Please share available sizes, MOQ and quotation.",
          });
          const href = whatsappUrl(business.whatsappNumber, msg);

          return (
            <div
              key={t.num}
              className="group flex flex-col justify-between rounded-xl border border-line bg-white p-3.5 transition-shadow hover:border-navy-deep/30 hover:shadow-soft sm:p-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="ref-code rounded bg-navy-deep px-1.5 py-0.5 text-[11px] text-white">
                    {t.num}
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted">
                    {t.group}
                  </span>
                </div>
                <h3 className="mt-2.5 font-display text-sm font-extrabold text-navy-deep sm:text-base">
                  {t.name}
                </h3>
                <p className="mt-1 text-xs leading-snug text-muted">{t.note}</p>
              </div>

              {href && (
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    track("whatsapp_clicked", {
                      placement: "tape_varieties_grid",
                      category: t.name,
                    })
                  }
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-whatsapp-ink hover:underline"
                >
                  <MessageCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Enquire</span>
                </a>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
