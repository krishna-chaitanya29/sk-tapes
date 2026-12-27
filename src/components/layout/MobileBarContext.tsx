"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { MessageCircle, Phone } from "lucide-react";
import { messages, telUrl } from "@/lib/whatsapp";
import { WhatsAppButton } from "@/components/whatsapp/WhatsAppAction";
import { track } from "@/lib/analytics";
import type { BusinessInfo } from "@/types/content";

export interface MobileBarState {
  message?: string;
  label?: string;
  hidden?: boolean;
  productId?: string;
  portfolioRef?: string;
}

const Ctx = createContext<{
  state: MobileBarState;
  setState: (next: MobileBarState) => void;
}>({ state: {}, setState: () => {} });

export function MobileBarProvider({
  business,
  children,
}: {
  business: BusinessInfo;
  children: React.ReactNode;
}) {
  const [state, setState] = useState<MobileBarState>({});
  const [keyboardOpen, setKeyboardOpen] = useState(false);

  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const check = () => {
      // Hide sticky bar if virtual keyboard shrinks viewport significantly
      setKeyboardOpen(window.innerHeight - vv.height > 150);
    };
    vv.addEventListener("resize", check);
    return () => vv.removeEventListener("resize", check);
  }, []);

  const callHref = telUrl(business.phoneNumber);
  const message = state.message || messages.general();
  const visible = !state.hidden && !keyboardOpen;

  return (
    <Ctx.Provider value={{ state, setState }}>
      <div className={visible ? "pb-20 md:pb-0" : ""}>{children}</div>

      {visible && (
        <div
          className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 px-3 pt-2.5 shadow-[0_-8px_24px_-12px_rgba(7,21,37,0.18)] backdrop-blur-md md:hidden"
          style={{ paddingBottom: "max(10px, env(safe-area-inset-bottom))" }}
          role="region"
          aria-label="Quick contact actions"
        >
          <div className="mx-auto flex max-w-lg items-center gap-2.5">
            {callHref ? (
              <a
                href={callHref}
                onClick={() => track("call_clicked", { placement: "mobile_sticky_bar" })}
                className="btn btn-outline shrink-0 px-4"
                aria-label="Call SK Tapes"
              >
                <Phone className="h-[18px] w-[18px]" aria-hidden="true" />
                <span>Call</span>
              </a>
            ) : (
              <a
                href="/contact"
                className="btn btn-outline shrink-0 px-4"
                aria-label="Contact SK Tapes"
              >
                <Phone className="h-[18px] w-[18px]" aria-hidden="true" />
                <span>Contact</span>
              </a>
            )}
            <div className="min-w-0 flex-1">
              <WhatsAppButton
                business={business}
                message={message}
                label={state.label || "Get Quote on WhatsApp"}
                className="btn btn-whatsapp w-full px-3 text-sm"
                placement="mobile_sticky_bar"
                productId={state.productId}
                portfolioRef={state.portfolioRef}
              />
            </div>
          </div>
        </div>
      )}
    </Ctx.Provider>
  );
}

/** Hook for individual pages to customise or hide the persistent mobile action bar. */
export function useMobileBar(config: MobileBarState) {
  const { setState } = useContext(Ctx);
  useEffect(() => {
    setState(config);
    return () => setState({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.message, config.label, config.hidden, config.productId, config.portfolioRef]);
}

export function MobileBarSync(props: MobileBarState) {
  useMobileBar(props);
  return null;
}

export { MessageCircle };
