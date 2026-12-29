import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";

export const alt = "CirklX — Social Media & Creative Agency";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const logo = await readFile(path.join(process.cwd(), "public/brand-icon.png"));
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: "70px 80px", background: "#15140f", color: "#f4f2ed", fontFamily: "sans-serif" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
        {/* ImageResponse renders this image directly, without browser image optimization. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`data:image/png;base64,${logo.toString("base64")}`} width={110} height={110} alt="" />
        <span style={{ fontSize: 90, fontWeight: 700, letterSpacing: -4 }}>CirklX</span>
      </div>
      <div style={{ display: "flex", fontSize: 58, marginTop: 48, lineHeight: 1.15, maxWidth: 1000 }}>Content that makes your brand impossible to scroll past.</div>
      <div style={{ display: "flex", color: "#d6ff01", fontSize: 25, marginTop: 32 }}>Social Media · Video · Branding · Design</div>
    </div>,
    size,
  );
}
