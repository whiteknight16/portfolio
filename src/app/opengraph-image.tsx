import { ImageResponse } from "next/og";
import { OG, OG_SIZE, OgWave } from "@/components/og/og-parts";
import { brand, siteUrl } from "@/lib/config";
import { urlHost } from "@/lib/note-view";
import { loadOgFonts, loadOgPhoto } from "@/lib/og-fonts";

/**
 * The site's default share image: name, what Harsh does, the wave and the
 * photo. Pages that set their own `openGraph` metadata reference it explicitly
 * (`defaultOgImages`). Static: rendered once at build time.
 */
export const alt = `${brand.name}, ${brand.headline}, known online as ${brand.handle}`;
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image() {
  const [fonts, photo] = await Promise.all([loadOgFonts(), loadOgPhoto()]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: OG.ground,
          color: OG.ink,
          fontFamily: "Mona Sans",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: 560,
            padding: "56px 0 56px 56px",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", flexDirection: "column", fontSize: 128, fontWeight: 600, lineHeight: 0.94, letterSpacing: "-0.045em" }}>
              {brand.name.split(" ").map((word) => (
                <div key={word}>{word}</div>
              ))}
            </div>
            <div style={{ display: "flex", flexDirection: "column", marginTop: 26, fontSize: 29, lineHeight: 1.3, color: OG.muted }}>
              <div>{brand.headline}</div>
              <div>{`Known online as ${brand.handle}`}</div>
            </div>
          </div>
          <OgWave width={460} height={110} seed={2} />
          <div style={{ display: "flex", fontSize: 28, fontWeight: 600 }}>{urlHost(siteUrl) ?? siteUrl}</div>
        </div>
        <div style={{ display: "flex", width: 640, height: 630, background: OG.tint }}>
          <img src={photo} alt="" width={640} height={630} />
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts },
  );
}
