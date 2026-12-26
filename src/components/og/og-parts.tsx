/** Shared pieces of the 1200×630 share images. */

export const OG_SIZE = { width: 1200, height: 630 };

export const OG = {
  ground: "#f5f4f9",
  ink: "#1d1733",
  tint: "#e5e1f0",
  muted: "#5e5775",
  quiet: "#c3bbd9",
  talk: "#5a4b8c",
  voice: "#e56f35",
};

const BAR = 5;
const STEP = 16;

/** The site's sound wave, loudest towards the right (where the speaker is). */
export function OgWave({ width, height, seed = 0 }: { width: number; height: number; seed?: number }) {
  const count = Math.floor(width / STEP);
  return (
    <div style={{ display: "flex", alignItems: "center", width, height }}>
      {Array.from({ length: count }, (_, i) => {
        const near = 0.25 + (0.75 * i) / count;
        const size = near * (0.2 + 0.8 * Math.abs(Math.sin(i * 0.9 + seed) * Math.cos(i * 0.31 + seed)));
        return (
          <div
            key={i}
            style={{
              width: BAR,
              height: Math.max(BAR, Math.round(size * height)),
              marginRight: STEP - BAR,
              borderRadius: BAR,
              background: size > 0.55 ? OG.voice : size > 0.28 ? OG.talk : OG.quiet,
            }}
          />
        );
      })}
    </div>
  );
}
