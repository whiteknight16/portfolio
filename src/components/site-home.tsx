import type { ReactNode } from "react";
import { getEnabledSections, getExperiences, getProfile, getPublishedPosts, getPublishedProjects } from "@/lib/content";
import { brand, siteUrl } from "@/lib/config";
import { buildInBrief } from "@/lib/facts";
import { fillYears, formatExperienceYears, stripEmphasis } from "@/lib/format";
import type { Project, SiteSection } from "@/lib/types";
import { notesVisible, splitProjects } from "@/lib/work-view";
import { Clients } from "@/components/sections/clients";
import { Contact } from "@/components/sections/contact";
import { Hero } from "@/components/sections/hero";
import { Hire } from "@/components/sections/hire";
import { Newsletter } from "@/components/sections/newsletter";
import { NotesPreview } from "@/components/sections/notes-preview";
import { OwnProjects, type OwnProject } from "@/components/sections/own-projects";
import { ShortAnswers } from "@/components/sections/short-answers";
import { Work } from "@/components/sections/work";

const MAX_OWN = 4;
const MAX_NOTES = 3;

/**
 * The homepage. Reads everything in one parallel round, then renders the
 * hero, the sections switched on in the admin (in their order), and the parts
 * that are always there: ways to work together, short answers and contact.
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

  const renderSection = (section: SiteSection): ReactNode => {
    switch (section.key) {
      case "projects":
        return (
          <div key={section.id} className="contents">
            <Clients projects={client} id={workTarget === "clients" ? "work" : undefined} />
            <OwnProjects projects={own.map(ownProject)} id={workTarget === "own" ? "work" : undefined} />
          </div>
        );
      case "experience":
        return <Work key={section.id} experiences={experiences} variant="home" id={workTarget === "jobs" ? "work" : undefined} />;
      case "blog":
        return showNotes ? (
          <NotesPreview key={section.id} posts={posts.slice(0, MAX_NOTES)} withForm={!keys.includes("newsletter")} />
        ) : null;
      case "newsletter":
        return <Newsletter key={section.id} hasNotes={posts.length > 0} />;
      default:
        return null;
    }
  };

  const years = formatExperienceYears(profile?.career_start_date ?? null);
  const place = profile?.location?.split(",")[0]?.trim();
  const title = stripEmphasis(fillYears(profile?.title?.trim() || brand.headline, years)).replace(/\.+$/, "");
  const handle = profile?.handle || brand.handle;

  return (
    <>
      <Hero
        name={profile?.full_name || brand.name}
        aka={`${title}${place ? ` in ${place}` : ""}, known online as ${handle}`}
        intro={stripEmphasis(fillYears(profile?.headline?.trim() || brand.subline, years))}
      />
      {sections.map(renderSection)}
      <Hire />
      <ShortAnswers
        qas={buildInBrief({ siteUrl, profile, projects, experiences, noteCount: showNotes ? posts.length : 0 })}
      />
      <Contact email={profile?.email || null} />
    </>
  );
}

/** Only what the panels show, so case-study HTML isn't sent to the browser. */
function ownProject(p: Project): OwnProject {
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
