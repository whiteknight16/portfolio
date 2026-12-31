/**
 * The social profiles the site links to, in display order: icons in
 * `SocialLinks`, text links in the About page's Quick facts.
 */

import { brand } from "./config.ts";
import { handleSlug } from "./format.ts";
import type { Profile } from "./types.ts";

export const SOCIALS = [
  { key: "github", label: "GitHub" },
  { key: "linkedin", label: "LinkedIn" },
  { key: "instagram", label: "Instagram" },
  { key: "youtube", label: "YouTube" },
  { key: "twitter", label: "X" },
  { key: "website", label: "Website" },
] as const;

export type SocialKey = (typeof SOCIALS)[number]["key"];

/** The profile's set social links, in `SOCIALS` order. */
export function socialLinks(
  socials: Profile["socials"] | null | undefined,
): { key: SocialKey; label: string; href: string }[] {
  return SOCIALS.flatMap(({ key, label }) => {
    const href = socials?.[key];
    return href ? [{ key, label, href }] : [];
  });
}

/** The profiles under the business's own name (instagram.com/knightdeveloper19); the rest are the founder's. */
export function agencyProfiles(profile: Pick<Profile, "handle" | "socials"> | null) {
  const slug = handleSlug(profile?.handle || brand.handle);
  return socialLinks(profile?.socials).filter(({ key, href }) => key !== "website" && href.toLowerCase().includes(slug));
}
