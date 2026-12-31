import { getProfile, getPublishedPosts } from "@/lib/content";
import { brand, rssFeed, siteUrl } from "@/lib/config";
import { buildRssXml } from "@/lib/seo";

// Built from the live notes on every request; an unreachable database still
// yields a valid, empty feed (the fetchers degrade to [] / null).
export const dynamic = "force-dynamic";

export async function GET() {
  const [posts, profile] = await Promise.all([getPublishedPosts(), getProfile()]);
  const description = `Technical notes by ${profile?.full_name || brand.name}, founder of ${profile?.handle || brand.handle}.`;

  const xml = buildRssXml({ siteUrl, title: rssFeed.title, description, posts });
  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
