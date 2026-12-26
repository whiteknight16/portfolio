import { readFile } from "node:fs/promises";
import { join } from "node:path";

export type OgFont = { name: string; data: Buffer; weight: 400 | 600; style: "normal" };

const ASSETS = join(process.cwd(), "src/assets");

/**
 * Mona Sans (Latin, regular and semibold) for `ImageResponse` cards. WOFF,
 * not WOFF2: Satori can't read WOFF2. Read from disk at request time
 * (`process.cwd()` is the project root), so the fonts never count towards
 * the route bundle.
 */
export async function loadOgFonts(): Promise<OgFont[]> {
  const load = (weight: 400 | 600) => readFile(join(ASSETS, `fonts/mona-sans-latin-${weight}-normal.woff`));
  const [regular, semibold] = await Promise.all([load(400), load(600)]);
  return [
    { name: "Mona Sans", data: regular, weight: 400, style: "normal" },
    { name: "Mona Sans", data: semibold, weight: 600, style: "normal" },
  ];
}

/** The main photo, or Harsh's face alone, as a JPEG data URL (Satori can't read WebP). */
export async function loadOgPhoto(which: "photo" | "face" = "photo"): Promise<string> {
  const photo = await readFile(join(ASSETS, which === "face" ? "og/harsh-pandey-face.jpg" : "og/harsh-pandey.jpg"));
  return `data:image/jpeg;base64,${photo.toString("base64")}`;
}
