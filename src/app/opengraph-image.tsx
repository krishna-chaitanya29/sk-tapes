import { ImageResponse } from "next/og";

export const alt = "SK Tapes — Custom Printed Packaging Tape";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#071525",
          color: "#FFFFFF",
          padding: "64px 72px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
          <div
            style={{
              width: "52px",
              height: "52px",
              borderRadius: "10px",
              background: "#FF611A",
              color: "#071525",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "26px",
              fontWeight: 900,
            }}
          >
            SK
          </div>
          <div style={{ fontSize: "30px", fontWeight: 800, letterSpacing: "-0.02em" }}>
            SK TAPES
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px", maxWidth: "880px" }}>
          <div
            style={{
              fontSize: "20px",
              fontWeight: 700,
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              color: "#FF611A",
            }}
          >
            CUSTOM PRINTED PACKAGING TAPE
          </div>
          <div style={{ fontSize: "74px", fontWeight: 900, lineHeight: 1.02, letterSpacing: "-0.04em" }}>
            Your Brand. On Every Box.
          </div>
          <div style={{ fontSize: "28px", color: "rgba(255,255,255,0.78)", lineHeight: 1.4 }}>
            Preview your logo on a 3D tape roll &amp; shipping carton, then request a quotation on WhatsApp.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255,255,255,0.16)",
            paddingTop: "24px",
            fontSize: "20px",
            color: "rgba(255,255,255,0.68)",
          }}
        >
          <div>Explore · Personalise · Enquire</div>
          <div style={{ color: "#25D366", fontWeight: 700 }}>WhatsApp Quotations</div>
        </div>
      </div>
    ),
    { ...size },
  );
}
