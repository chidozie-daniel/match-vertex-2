import { ImageResponse } from "next/og";
import { brand } from "@/lib/brand";

export const alt = `${brand.name} — ${brand.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "linear-gradient(135deg, #0B0F0C 0%, #16241A 100%)",
          color: "#E8EDE9",
          padding: 72,
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              width: 54,
              height: 54,
              borderRadius: 999,
              border: "2px solid #3DFA7A",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#3DFA7A",
              fontSize: 26,
              fontWeight: 700,
            }}
          >
            MV
          </div>
          <div style={{ fontSize: 26, letterSpacing: "0.2em", color: "#3DFA7A" }}>
            MATCH VERTEX
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontSize: 68,
              fontWeight: 700,
              lineHeight: 1.08,
            }}
          >
            <span>Precision. Analysis.</span>
            <span>Better Football Insights.</span>
          </div>
          <div style={{ display: "flex", fontSize: 26, color: "#8A968C" }}>
            Researched selections · Verifiable settled results ledger · VIP membership
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            borderTop: "1px solid #243028",
            paddingTop: 24,
            fontSize: 20,
            color: "#8A968C",
          }}
        >
          <span>18+ · Sports analysis for entertainment</span>
          <span>matchvertex.com</span>
        </div>
      </div>
    ),
    size,
  );
}
