import { describe, it, expect } from "vitest";
import { buildMessage, messages, whatsappUrl, telUrl } from "@/lib/whatsapp";
import { detectFormat, sanitizeSvg } from "@/lib/image-processing/logo";
import {
  DEFAULT_CONFIG,
  configFromSearchParams,
  configToSearchParams,
} from "@/features/tape-designer/config";
import { inkById, printContrast, tapeColourById } from "@/config/tape";
import { sanitiseProps } from "@/lib/analytics";

describe("WhatsApp enquiry builder", () => {
  it("omits empty and undefined fields cleanly", () => {
    const msg = buildMessage({
      intro: "Interested in tape.",
      fields: [
        { label: "Product", value: "White Printed BOPP Tape" },
        { label: "Width", value: undefined },
        { label: "Quantity", value: "   " },
        { label: "Print colour", value: "Blue" },
      ],
    });
    expect(msg).toContain("Product: White Printed BOPP Tape");
    expect(msg).toContain("Print colour: Blue");
    expect(msg).not.toContain("Width:");
    expect(msg).not.toContain("Quantity:");
    expect(msg).not.toContain("undefined");
  });

  it("generates valid wa.me URLs only for real digit numbers", () => {
    expect(whatsappUrl(undefined, "Hi")).toBeNull();
    expect(whatsappUrl("123", "Hi")).toBeNull();
    const url = whatsappUrl("919876543210", "Hello SK Tapes");
    expect(url).toBe("https://wa.me/919876543210?text=Hello%20SK%20Tapes");
  });

  it("formats tel URLs safely", () => {
    expect(telUrl("+91 98765 43210")).toBe("tel:+919876543210");
    expect(telUrl("")).toBeNull();
  });

  it("includes reference code in work enquiry", () => {
    const msg = messages.work({ ref: "SK-001", url: "https://sktapes.in/work/sk-001" });
    expect(msg).toContain("SK-001");
    expect(msg).toContain("Reference: https://sktapes.in/work/sk-001");
  });
});

describe("Logo format detection & SVG sanitisation", () => {
  it("detects PNG, JPEG, WebP and SVG from magic bytes", () => {
    expect(detectFormat(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))).toBe("png");
    expect(detectFormat(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))).toBe("jpeg");
    expect(
      detectFormat(new Uint8Array([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50])),
    ).toBe("webp");
    expect(detectFormat(new TextEncoder().encode('<svg viewBox="0 0 10 10"></svg>'))).toBe("svg");
    expect(detectFormat(new TextEncoder().encode("not an image"))).toBeNull();
  });

  it("strips scripts, event handlers, foreignObject and external URLs from SVGs", () => {
    const dirty =
      '<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)" viewBox="0 0 100 100"><script>alert(2)</script><foreignObject><div>hi</div></foreignObject><image href="https://evil.example/x.png"/><rect width="50" height="50" onclick="steal()" fill="#0B1F3A"/></svg>';
    const clean = sanitizeSvg(dirty);
    expect(clean).not.toContain("<script");
    expect(clean).not.toContain("onload");
    expect(clean).not.toContain("onclick");
    expect(clean).not.toContain("foreignObject");
    expect(clean).not.toContain("evil.example");
    expect(clean).toContain("<rect");
  });
});

describe("Designer configuration URL sharing", () => {
  it("round-trips safe configuration without leaking customer text by default", () => {
    const cfg = {
      ...DEFAULT_CONFIG,
      text: "PRIVATE COMPANY NAME",
      tapeColour: "navy",
      printColour: "orange",
      widthMm: 72,
    };
    const sp = configToSearchParams(cfg);
    expect(sp.get("t")).toBeNull();
    const restored = configFromSearchParams(sp);
    expect(restored?.tapeColour).toBe("navy");
    expect(restored?.printColour).toBe("orange");
    expect(restored?.widthMm).toBe(72);
    expect(restored?.text).toBe("");
  });
});

describe("Print contrast & analytics privacy", () => {
  it("flags white ink on white tape as poor contrast and navy on white as good", () => {
    const whiteTape = tapeColourById("white")!;
    expect(printContrast(whiteTape, inkById("white")!).level).toBe("poor");
    expect(printContrast(whiteTape, inkById("navy")!).level).toBe("good");
  });

  it("drops non-whitelisted analytics fields (never leaks logos or brand names)", () => {
    const safe = sanitiseProps({
      product_id: "white-printed-bopp",
      company_name: "Secret Corp",
      logo_data: "data:image/png;base64,...",
      phone: "9876543210",
    });
    expect(safe).toEqual({ product_id: "white-printed-bopp" });
  });
});
