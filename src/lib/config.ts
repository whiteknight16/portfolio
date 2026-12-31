/**
 * Single source of truth for site-wide constants.
 * Changing the brand copy should only ever touch this file.
 */

/**
 * The site is Knight Developer's: `handle` is its name everywhere (nav, page
 * titles, search data). `name` is its founder, who appears on About, as the
 * author of notes and in the footer.
 */
export const brand = {
  name: "Harsh Pandey",
  handle: "Knight Developer",
  /** The founder's job title. */
  headline: "Full-stack and AI engineer",
  /** What the business makes, for the homepage title. */
  offer: "websites, web apps and AI products",
  subline:
    "We design and build websites, web applications and AI products for businesses, from requirements to production.",
  email: "harshp6421@gmail.com",
} as const;

/** The main photo: Harsh explaining something to another person, so it always shows both of them. */
export const sitePhoto = {
  src: "/harsh-pandey-at-event.webp",
  width: 1600,
  height: 1229,
  alt: "Harsh Pandey, laptop in hand, explaining something to a person at an event",
} as const;

/** Harsh's face alone, for small author pictures and structured data. */
export const sitePortrait = { src: "/harsh-pandey.webp" } as const;

// Public site origin — used for `metadataBase`, absolute OG image URLs, and
// the sitemap/robots file conventions. Prefers the env var; falls back to the
// real production origin so absolute URLs stay correct even if the var is ever
// missing in prod (and so localhost never leaks into a deployed sitemap).
// Trailing slashes are stripped because callers build paths as `${siteUrl}/x`.
const rawSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.knightdeveloper.com";

export const siteUrl = rawSiteUrl.replace(/\/+$/, "");

/**
 * The notes RSS feed. A page that sets `alternates` (e.g. a canonical) replaces
 * the root layout's, so such pages set `types: rssAlternateTypes` to keep
 * the feed advertised.
 */
export const rssFeed = { url: "/notes/rss.xml", title: `Notes by ${brand.handle}` };
export const rssAlternateTypes = { "application/rss+xml": [rssFeed] };

/**
 * The site default card (src/app/opengraph-image.tsx). A page that sets its
 * own `openGraph`/`twitter` metadata loses the root file-based image, so such
 * pages pass this explicitly. Resolved against `metadataBase`.
 */
export const defaultOgImages = ["/opengraph-image"];

/**
 * Open Graph fields every public page shares. A page-level `openGraph`
 * replaces the root layout's wholesale, so every page spreads this in
 * (like `rssAlternateTypes` / `defaultOgImages`).
 */
export const openGraphBase = { siteName: brand.handle, locale: "en_US" } as const;

/**
 * IndexNow key (src/lib/indexnow.ts). Public by design: search engines verify
 * it against `public/<key>.txt`, which must contain exactly this value.
 */
export const indexNowKey = "2ab8636b0194bc01d27bb1d8f2ea113f";
