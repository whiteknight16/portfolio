import { readFile } from "node:fs/promises";
import { join } from "node:path";

export type OgFont = { name: string; data: Buffer; weight: 400 | 600 | 800; style: "normal" };

const ASSETS = join(process.cwd(), "src/assets");

/**
 * Mona Sans (Latin: regular, semibold, and the wide extra bold of the site's
 * headings) for `ImageResponse` cards. WOFF,
 * not WOFF2: Satori can't read WOFF2. Read from disk at request time
 * (`process.cwd()` is the project root), so the fonts never count towards
 * the route bundle.
 */
export async function loadOgFonts(): Promise<OgFont[]> {
  const load = (cut: string) => readFile(join(ASSETS, `fonts/mona-sans-latin-${cut}.woff`));
  const [regular, semibold, heading] = await Promise.all([load("400-normal"), load("600-normal"), load("800-expanded")]);
  return [
    { name: "Mona Sans", data: regular, weight: 400, style: "normal" },
    { name: "Mona Sans", data: semibold, weight: 600, style: "normal" },
    { name: "Mona Sans", data: heading, weight: 800, style: "normal" },
  ];
}

/** A picture for the cards, as a JPEG data URL (Satori can't read WebP): Harsh's face, or the 3D website in its room. */
export async function loadOgPicture(which: "face" | "website"): Promise<string> {
  const picture = await readFile(join(ASSETS, which === "face" ? "og/harsh-pandey-face.jpg" : "og/website.jpg"));
  return `data:image/jpeg;base64,${picture.toString("base64")}`;
}
