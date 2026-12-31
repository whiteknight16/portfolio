import { ImageResponse } from "next/og";
import { OG, OG_ROOM, OG_SIZE } from "@/components/og/og-parts";
import { ogTitleSize } from "@/lib/note-view";
import { loadOgFonts, loadOgPicture } from "@/lib/og-fonts";

export type NoteOgValues = {
  title: string;
  /** Publish date as "Oct 9, 2026", or `null` to leave it out. */
  date: string | null;
  name: string;
  /** Site host ("knightdeveloper.com"). */
  host: string;
};

/** Lines of text, as on the site's list of notes. */
const LINES = [250, 226, 242, 150];

/** A note's share image: its title (at most three lines) and who wrote it. */
export async function renderNoteOgCard({ title, date, name, host }: NoteOgValues) {
  const [fonts, face] = await Promise.all([loadOgFonts(), loadOgPicture("face")]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 68px 58px",
          backgroundColor: OG.room,
          backgroundImage: OG_ROOM,
          color: OG.ground,
          fontFamily: "Mona Sans",
        }}
      >
        <div
          style={{
            display: "block",
            fontSize: ogTitleSize(title) + 8,
            fontWeight: 800,
            lineHeight: 1.03,
            letterSpacing: "-0.035em",
            lineClamp: 3,
          }}
        >
          {title}
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", fontSize: 29 }}>
          <div style={{ display: "flex", alignItems: "center" }}>
            <div style={{ display: "flex", width: 88, height: 88, marginRight: 24, borderRadius: 18, overflow: "hidden", background: OG.tint }}>
              {/* eslint-disable-next-line @next/next/no-img-element -- Satori renders plain <img>. */}
              <img src={face} alt="" width={88} height={88} />
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ fontWeight: 600 }}>{name}</div>
              <div style={{ color: OG.soft }}>{date ? `${host}, ${date}` : host}</div>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", width: 250 }}>
            {LINES.map((width, i) => (
              <div key={width} style={{ width, height: 10, marginTop: i ? 14 : 0, borderRadius: 5, background: i === LINES.length - 1 ? OG.voice : OG.soft }} />
            ))}
          </div>
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts },
  );
}
