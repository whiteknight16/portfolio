import type { ReactNode } from "react";
import { getImageProps } from "next/image";
import { getEnabledSections, getExperiences, getProfile, getPublishedPosts, getPublishedProjects } from "@/lib/content";
import { brand, sitePhoto, siteUrl } from "@/lib/config";
import { buildInBrief } from "@/lib/facts";
import { isOptimizableImage } from "@/lib/images";
import { fillYears, formatExperienceYears, stripEmphasis } from "@/lib/format";
import type { Project, SiteSection } from "@/lib/types";
import { notesVisible, splitProjects } from "@/lib/work-view";
import { Contact } from "@/components/sections/contact";
import { Layers } from "@/components/sections/layers";
import { Hero } from "@/components/sections/hero";
import { Hire } from "@/components/sections/hire";
import { Newsletter } from "@/components/sections/newsletter";
import { NotesPreview } from "@/components/sections/notes-preview";
import { Reel, type ReelProject } from "@/components/sections/reel";
import { ShortAnswers } from "@/components/sections/short-answers";
import { Who } from "@/components/sections/who";
import { Work } from "@/components/sections/work";
import { Stage } from "@/components/stage/stage";

const MAX_OWN = 4;
const MAX_NOTES = 3;

/** Frame colours that stand out in each group's room. */
const ON_SAGE = ["ink", "voice", "green"] as const;
const ON_GOLD = ["ink", "green", "paper"] as const;

/**
 * The homepage. Reads everything in one parallel round, then renders the
 * opening chapters, the sections switched on in the admin (in their order), and
 * the parts that are always there: ways to work together, short answers and
 * contact. Projects are 3D chapters; everything else sits on opaque sheets
 * that slide over the 3D, so it reads like a normal page.
 * Every fetcher degrades to null/[] and every section hides itself without
 * data, so an unreachable database still yields a working page.
 */
export async function SiteHome() {
  const [profile, sections, projects, posts, experiences] = await Promise.all([
    getProfile(),
    getEnabledSections(),
    getPublishedProjects(),
    getPublishedPosts(),
    getExperiences(),
  ]);

  const keys = sections.map((s) => s.key);
  const showNotes = notesVisible(keys, posts.length);
  const { client, personal } = splitProjects(projects);
  const own = [...personal].sort((a, b) => Number(b.featured) - Number(a.featured)).slice(0, MAX_OWN);

  // The nav's "Work" link lands on the first of these that is on the page.
  const workTarget =
    keys.includes("projects") && client.length > 0
      ? "clients"
      : keys.includes("experience") && experiences.length > 0
        ? "jobs"
        : "own";

  const showProjects = keys.includes("projects");
  const shownClients = showProjects ? client : [];
  const shownOwn = showProjects ? own : [];

  const renderSection = (section: SiteSection): ReactNode => {
    switch (section.key) {
      case "experience":
        return <Work key={section.id} experiences={experiences} variant="home" id={workTarget === "jobs" ? "work" : undefined} />;
      case "blog":
        return showNotes ? (
          <NotesPreview key={section.id} posts={posts.slice(0, MAX_NOTES)} withForm={!keys.includes("newsletter")} />
        ) : null;
      case "newsletter":
        return <Newsletter key={section.id} />;
      default:
        return null;
    }
  };

  const years = formatExperienceYears(profile?.career_start_date ?? null);
  const place = profile?.location?.split(",")[0]?.trim();
  const title = stripEmphasis(fillYears(profile?.title?.trim() || brand.headline, years)).replace(/\.+$/, "");
  const handle = profile?.handle || brand.handle;

  // Sheets are the opaque stretches between chapters: neighbours share one.
  const blocks: { stage: boolean; key: string; nodes: ReactNode[] }[] = [];
  const add = (stage: boolean, key: string, node: ReactNode) => {
    const last = blocks.at(-1);
    if (!stage && last && !last.stage) last.nodes.push(node);
    else blocks.push({ stage, key, nodes: [node] });
  };
  for (const section of sections) {
    if (section.key === "projects") {
      if (shownClients.length > 0) {
        add(
          true,
          "clients",
          <Reel
            key="clients"
            title="Client work"
            projects={shownClients.map(reelProject)}
            first={0}
            room="--room-sage"
            id={workTarget === "clients" ? "work" : undefined}
          />,
        );
      }
      if (shownOwn.length > 0) {
        add(
          true,
          "own",
          <Reel
            key="own"
            title="Our own products"
            projects={shownOwn.map(reelProject)}
            first={shownClients.length}
            room="--room-gold"
            id={workTarget === "own" ? "work" : undefined}
            href="/projects"
            linkLabel="All projects"
          />,
        );
      }
      continue;
    }
    const node = renderSection(section);
    if (node) add(false, section.id, node);
  }
  add(false, "hire", <Hire key="hire" />);
  add(
    false,
    "answers",
    <ShortAnswers
      key="answers"
      qas={buildInBrief({ siteUrl, profile, projects, experiences, noteCount: showNotes ? posts.length : 0 })}
    />,
  );

  return (
    <Stage
      projects={[...shownClients, ...shownOwn].map((p, i) => ({
        id: p.id,
        title: p.title,
        cover: p.cover_image_url && isOptimizableImage(p.cover_image_url, process.env.NEXT_PUBLIC_SUPABASE_URL) ? sized(p.cover_image_url) : null,
        recording: p.recording_url ?? null,
        body: i < shownClients.length ? ON_SAGE[i % ON_SAGE.length] : ON_GOLD[(i - shownClients.length) % ON_GOLD.length],
      }))}
      photo={sized(sitePhoto.src)}
    >
      <Hero
        name={profile?.full_name || brand.name}
        aka={`${title}${place ? ` in ${place}` : ""}, leading ${handle}`}
        intro={stripEmphasis(fillYears(profile?.headline?.trim() || brand.subline, years))}
      />
      <Who />
      <Layers />
      {blocks.map(({ stage, key, nodes }) =>
        stage ? (
          nodes
        ) : (
          <div key={key} data-sheet className="relative z-10 rounded-[28px] bg-ground pb-[clamp(72px,9vw,140px)]">
            {nodes}
          </div>
        ),
      )}
      <Contact email={profile?.email || null} stage />
    </Stage>
  );
}

/** A picture's address at the size the 3D needs, from the site's own image resizer. */
const sized = (src: string) => getImageProps({ src, alt: "", width: 640, height: 400 }).props.src;

/** Only what the panels show, so case-study HTML isn't sent to the browser. */
function reelProject(p: Project): ReelProject {
  return {
    id: p.id,
    slug: p.slug,
    title: p.title,
    summary: p.summary,
    links: p.links,
    cover_image_url: p.cover_image_url,
    recording_url: p.recording_url ?? null,
  };
}
