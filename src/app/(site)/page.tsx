import type { Metadata, Viewport } from "next";
import { SiteHome } from "@/components/site-home";
import { getProfile } from "@/lib/content";
import { brand, rssAlternateTypes, defaultOgImages, openGraphBase } from "@/lib/config";
import { agencyDescription } from "@/lib/facts";

// Reads the profile + enabled sections straight from the database on every
// request — there's nothing here worth prerendering or caching.
export const dynamic = "force-dynamic";

export const viewport: Viewport = { themeColor: "#0d5c49", colorScheme: "light" };

export async function generateMetadata(): Promise<Metadata> {
  const profile = await getProfile();
  const title = `${profile?.handle || brand.handle}: ${brand.offer}`;
  const description = agencyDescription(profile);

  return {
    title,
    description,
    alternates: { canonical: "/", types: rssAlternateTypes },
    openGraph: { ...openGraphBase, title, description, type: "website", url: "/", images: defaultOgImages },
    twitter: { card: "summary_large_image", title, description, images: defaultOgImages },
  };
}

export default function HomePage() {
  return <SiteHome />;
}
