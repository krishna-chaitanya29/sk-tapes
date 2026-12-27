import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#071525",
          borderRadius: "36px",
        }}
      >
        <svg width="136" height="136" viewBox="0 0 32 32" fill="none">
          <circle cx="13.5" cy="15.5" r="9.5" fill="#FF611A" />
          <circle cx="13.5" cy="15.5" r="4.6" fill="#071525" />
          <circle cx="13.5" cy="15.5" r="3.2" stroke="#C69C6D" strokeWidth="1.5" />
          <path d="M13.5 25H27.5V20.5H20" fill="#FF611A" />
        </svg>
      </div>
    ),
    { ...size },
  );
}
