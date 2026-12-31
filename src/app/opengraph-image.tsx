import { ImageResponse } from "next/og";
import { OG, OG_SIZE } from "@/components/og/og-parts";
import { brand, siteUrl } from "@/lib/config";
import { urlHost } from "@/lib/note-view";
import { loadOgFonts, loadOgPicture } from "@/lib/og-fonts";

/**
 * The site's default share image: what Knight Developer builds, beside the 3D
 * website from the homepage. Pages that set their own `openGraph` metadata
 * reference it explicitly (`defaultOgImages`). Static: rendered once at build
 * time. The picture is a 1200×630 photo of the homepage without its words, so
 * take it again when the 3D website changes.
 */
export const alt = `Websites, apps and AI products by ${brand.handle}, led by ${brand.name}`;
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image() {
  const [fonts, picture] = await Promise.all([loadOgFonts(), loadOgPicture("website")]);

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: OG.room, color: OG.ground, fontFamily: "Mona Sans" }}>
        <img src={picture} alt="" width={1200} height={630} style={{ position: "absolute", top: 0, left: 0 }} />
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 660, padding: "58px 0 56px 60px" }}>
          <div style={{ display: "flex", fontSize: 34, fontWeight: 600, letterSpacing: "-0.02em" }}>{brand.handle}</div>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 84, fontWeight: 800, lineHeight: 0.98, letterSpacing: "-0.035em" }}>
            {["Websites,", "apps and AI", "products"].map((line) => (
              <div key={line}>{line}</div>
            ))}
          </div>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 28, lineHeight: 1.35 }}>
            <div style={{ color: OG.soft }}>{`Led by ${brand.name}`}</div>
            <div style={{ fontWeight: 600 }}>{urlHost(siteUrl) ?? siteUrl}</div>
          </div>
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts },
  );
}
