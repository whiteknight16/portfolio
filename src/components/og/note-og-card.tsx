import { ImageResponse } from "next/og";
import { OG, OG_SIZE, OgWave } from "@/components/og/og-parts";
import { waveSeed } from "@/components/voice/still-wave";
import { ogTitleSize } from "@/lib/note-view";
import { loadOgFonts, loadOgPhoto } from "@/lib/og-fonts";

export type NoteOgValues = {
  title: string;
  /** Publish date as "Oct 9, 2026", or `null` to leave it out. */
  date: string | null;
  name: string;
  /** Site host ("knightdeveloper.com"). */
  host: string;
};

/** A note's share image: its title (at most three lines), its own sound wave, and who wrote it. */
export async function renderNoteOgCard({ title, date, name, host }: NoteOgValues) {
  const [fonts, photo] = await Promise.all([loadOgFonts(), loadOgPhoto("face")]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "68px 72px 60px",
          background: OG.ground,
          color: OG.ink,
          fontFamily: "Mona Sans",
        }}
      >
        <div
          style={{
            display: "block",
            fontSize: ogTitleSize(title) + 12,
            fontWeight: 600,
            lineHeight: 1.06,
            letterSpacing: "-0.035em",
            lineClamp: 3,
          }}
        >
          {title}
        </div>
        <OgWave width={1056} height={130} seed={waveSeed(title)} />
        <div style={{ display: "flex", alignItems: "center", fontSize: 28 }}>
          <div style={{ display: "flex", width: 80, height: 80, marginRight: 22, borderRadius: 16, overflow: "hidden", background: OG.tint }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- Satori renders plain <img>. */}
            <img src={photo} alt="" width={80} height={80} />
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontWeight: 600 }}>{name}</div>
            <div style={{ color: OG.muted }}>{date ? `${host}, ${date}` : host}</div>
          </div>
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts },
  );
}
