import { ImageResponse } from "next/og";

export const alt = "Mukassir Ahmed Farooqui: Building intelligent things that actually ship.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OG() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between",
          padding: 72, background: "#0a0a0a", color: "#ededed", fontFamily: "sans-serif",
          backgroundImage: "radial-gradient(circle at 80% 25%, rgba(198,244,50,.28), transparent 45%), radial-gradient(circle at 25% 95%, rgba(167,139,250,.3), transparent 40%)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", width: 72, height: 72, border: "2px solid #262626", borderRadius: 18, alignItems: "center", justifyContent: "center", fontSize: 24, color: "#c6f432" }}>MAF</div>
          <div style={{ display: "flex", fontSize: 22, color: "#a78bfa", letterSpacing: 3 }}>OPEN TO AI/ML · FULL-STACK · BACKEND · ANDROID · 2027</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 92, lineHeight: 1, letterSpacing: -3, display: "flex", flexWrap: "wrap" }}>
            Building&nbsp;<span style={{ color: "#c6f432" }}>intelligent</span>&nbsp;things that actually ship<span style={{ color: "#a78bfa" }}>.</span>
          </div>
          <div style={{ fontSize: 28, color: "#8a8a8a", marginTop: 28 }}>Mukassir Ahmed Farooqui · AIML, CBIT Hyderabad · Best Paper, ICCMM-26</div>
        </div>
      </div>
    ),
    size,
  );
}
