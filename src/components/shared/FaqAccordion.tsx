"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { Faq } from "@/types/content";

export function FaqAccordion({ items }: { items: Faq[] }) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  return (
    <div className="divide-y divide-line rounded-xl border border-line bg-white">
      {items.map((item) => {
        const open = openId === item.id;
        return (
          <div key={item.id}>
            <h3>
              <button
                type="button"
                aria-expanded={open}
                aria-controls={`faq-panel-${item.id}`}
                id={`faq-btn-${item.id}`}
                onClick={() => setOpenId(open ? null : item.id)}
                className="flex min-h-[58px] w-full items-center justify-between gap-4 px-5 py-4 text-left font-display text-base font-bold text-navy-deep hover:bg-warm/70 sm:px-6"
              >
                <span>{item.question}</span>
                <ChevronDown
                  className={`h-5 w-5 shrink-0 text-muted transition-transform duration-200 ${
                    open ? "rotate-180 text-navy-deep" : ""
                  }`}
                  aria-hidden="true"
                />
              </button>
            </h3>
            <div
              id={`faq-panel-${item.id}`}
              role="region"
              aria-labelledby={`faq-btn-${item.id}`}
              hidden={!open}
              className="px-5 pb-5 text-sm leading-relaxed text-muted sm:px-6 sm:text-base"
            >
              {item.answer}
            </div>
          </div>
        );
      })}
    </div>
  );
}
