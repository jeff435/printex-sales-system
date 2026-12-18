import { ImageResponse } from "next/og";

// The picture shown when a link to the site is pasted into WhatsApp, Facebook, LinkedIn and the like.
export const alt = "Printex Engineers — printing press spare parts in Nairobi, Kenya";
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
          padding: 72,
          color: "white",
          background: "linear-gradient(135deg, #14151a 0%, #1d1a1a 55%, #7a1f00 120%)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center" }}>
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: 18,
              background: "#ff3d00",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 44,
              fontWeight: 800,
            }}
          >
            P
          </div>
          <div style={{ display: "flex", marginLeft: 20, fontSize: 36, fontWeight: 700 }}>Printex Engineers</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 92, fontWeight: 800, lineHeight: 1.02 }}>Keep your press</div>
          <div style={{ display: "flex", fontSize: 92, fontWeight: 800, lineHeight: 1.02, color: "#ff3d00" }}>running.</div>
          <div style={{ display: "flex", marginTop: 28, fontSize: 32, color: "rgba(255,255,255,0.75)" }}>
            Printing press spare parts · Speedmaster SM 74 · CD 74 · SM 52
          </div>
        </div>

        <div style={{ display: "flex", fontSize: 28, color: "rgba(255,255,255,0.6)" }}>Nairobi, Kenya</div>
      </div>
    ),
    { ...size },
  );
}
