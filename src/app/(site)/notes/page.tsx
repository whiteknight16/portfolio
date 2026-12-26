import type { Metadata } from "next";
import { Container } from "@/components/public/container";
import { NotesList } from "@/components/public/notes-list";
import { PageIntro } from "@/components/public/page-intro";
import { SubscribePanel } from "@/components/public/subscribe-form";
import { JsonLd } from "@/components/seo/json-ld";
import { getEnabledSections, getNotesVisible, getProfile, getPublishedPosts } from "@/lib/content";
import { brand, rssAlternateTypes, defaultOgImages, openGraphBase, siteUrl } from "@/lib/config";
import { noteRowData } from "@/lib/note-view";
import { buildBreadcrumbJsonLd } from "@/lib/seo";

// Reads published notes straight from the database on every request.
export const dynamic = "force-dynamic";

const DESCRIPTION = "What I'm building, what goes wrong, and what I'm learning next.";

export async function generateMetadata(): Promise<Metadata> {
  const [profile, sections, showNotes] = await Promise.all([getProfile(), getEnabledSections(), getNotesVisible()]);
  const name = profile?.full_name || brand.name;
  const title = `Notes — ${name}`;
  return {
    title,
    description: DESCRIPTION,
    // Nothing links here while Notes is off or empty, so keep it out of search too.
    // No sections at all means the database is unreachable: say nothing then.
    robots: showNotes || sections.length === 0 ? undefined : { index: false },
    alternates: { canonical: "/notes", types: rssAlternateTypes },
    openGraph: { ...openGraphBase, title, description: DESCRIPTION, type: "website", url: "/notes", images: defaultOgImages },
    twitter: { card: "summary_large_image", title, images: defaultOgImages, description: DESCRIPTION },
  };
}

export default async function NotesPage() {
  const posts = await getPublishedPosts();

  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd(siteUrl, [{ name: "Notes", path: "/notes" }])} />
      <PageIntro title="Notes" text={DESCRIPTION} />
      <Container className="pt-[clamp(32px,4vw,64px)]">
        {posts.length > 0 ? <NotesList posts={posts.map(noteRowData)} /> : null}
        <SubscribePanel
          title={posts.length > 0 ? "Get the next note" : "Get the first note"}
          source="/notes"
          className={posts.length > 0 ? "mt-12" : undefined}
        />
      </Container>
    </>
  );
}
