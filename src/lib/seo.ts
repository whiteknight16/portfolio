/**
 * Pure SEO builders: JSON-LD, RSS, llms.txt and llms-full.txt. Every function takes the site
 * origin as a parameter so it stays framework-free and unit-testable.
 */

import { agencyDescription, type QA, type QuickFact } from "./facts.ts";
import {
  dateRange,
  fillYears,
  formatExperienceYears,
  formatNoteDate,
  handleSlug,
  stripEmphasis,
} from "./format.ts";
import { htmlToMarkdown } from "./html-text.ts";
import { noteUpdatedDate, safeHttpUrl, sourceCard, tldrLines } from "./note-view.ts";
import type { Experience, Post, Profile, Project } from "./types.ts";
import { brand, sitePortrait } from "./config.ts";
import { agencyProfiles } from "./socials.ts";
import { jobs, projectKind } from "./work-view.ts";

const SOCIAL_ORDER = ["linkedin", "github", "youtube", "instagram", "twitter", "website"] as const;

const clean = (text: string, years: string | null) => stripEmphasis(fillYears(text, years));
const absolute = (siteUrl: string, url: string) =>
  url.startsWith("/") ? `${siteUrl}${url}` : url;
const noteUrl = (siteUrl: string, slug: string) => `${siteUrl}/notes/${slug}`;

function socialUrls(profile: Profile | null): string[] {
  if (!profile) return [];
  return SOCIAL_ORDER.map((k) => profile.socials[k]).filter((v): v is string => !!v);
}

/**
 * The business the site belongs to. Kept apart from its founder (`#person`),
 * so search engines read "Knight Developer" as a company and not as another
 * name for Harsh.
 */
export function buildOrganizationJsonLd(siteUrl: string, profile: Profile | null): Record<string, unknown> {
  const handle = profile?.handle || brand.handle;
  const ld: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${siteUrl}/#organization`,
    name: handle,
    alternateName: handleSlug(handle),
    url: siteUrl,
    logo: `${siteUrl}/icons/icon-512.png`,
    description: agencyDescription(profile),
    founder: { "@id": `${siteUrl}/#person` },
  };
  const profiles = agencyProfiles(profile).map(({ href }) => href);
  if (profiles.length) ld.sameAs = profiles;
  return ld;
}

export function buildPersonJsonLd(args: {
  siteUrl: string;
  profile: Profile | null;
  skills: string[];
  currentCompany: string | null;
  school: string | null;
}): Record<string, unknown> {
  const { siteUrl, profile, skills, currentCompany, school } = args;
  const years = profile ? formatExperienceYears(profile.career_start_date) : null;
  const ld: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${siteUrl}/#person`,
    name: profile?.full_name || brand.name,
    url: `${siteUrl}/about`,
  };
  if (profile) {
    if (profile.title) ld.jobTitle = clean(profile.title, years);
    if (profile.tagline) ld.description = clean(profile.tagline, years);
  }
  ld.image = absolute(siteUrl, sitePortrait.src);
  const agency = new Set(agencyProfiles(profile).map(({ href }) => href));
  ld.sameAs = socialUrls(profile).filter((url) => !agency.has(url));
  ld.knowsAbout = skills;
  ld.worksFor = [
    { "@id": `${siteUrl}/#organization` },
    ...(currentCompany ? [{ "@type": "Organization", name: currentCompany }] : []),
  ];
  if (school) ld.alumniOf = { "@type": "CollegeOrUniversity", name: school };
  return ld;
}

export function buildWebsiteJsonLd(siteUrl: string, name: string): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteUrl}/#website`,
    url: siteUrl,
    name,
    alternateName: [handleSlug(name), new URL(siteUrl).hostname.replace(/^www\./, "")],
    publisher: { "@id": `${siteUrl}/#organization` },
  };
}

export function buildProfilePageJsonLd(siteUrl: string): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${siteUrl}/about#profilepage`,
    url: `${siteUrl}/about`,
    mainEntity: { "@id": `${siteUrl}/#person` },
  };
}

export function buildBlogPostingJsonLd(args: {
  siteUrl: string;
  post: Post;
  imageUrl: string;
}): Record<string, unknown> {
  const { siteUrl, post, imageUrl } = args;
  const url = noteUrl(siteUrl, post.slug);
  const ld: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
  };
  if (post.excerpt) ld.description = post.excerpt;
  ld.datePublished = post.published_at ?? post.created_at;
  ld.dateModified = post.updated_at;
  ld.author = { "@id": `${siteUrl}/#person` };
  ld.publisher = { "@id": `${siteUrl}/#organization` };
  ld.image = imageUrl;
  if (post.tags.length) ld.keywords = post.tags.join(", ");
  ld.mainEntityOfPage = url;
  if (post.source_url) ld.isBasedOn = post.source_url;
  return ld;
}

/** A `BreadcrumbList` from Home through `trail` (site-relative paths, e.g. `/notes/hello`). */
export function buildBreadcrumbJsonLd(
  siteUrl: string,
  trail: { name: string; path: string }[],
): Record<string, unknown> {
  const crumbs = [{ name: "Home", path: "/" }, ...trail];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: crumb.name,
      item: `${siteUrl}${crumb.path}`,
    })),
  };
}

/** A project as a web `SoftwareApplication`: made by the agency, or contributed to when it is client work. */
export function buildProjectJsonLd(args: {
  siteUrl: string;
  project: Project;
  imageUrl: string;
}): Record<string, unknown> {
  const { siteUrl, project, imageUrl } = args;
  const agency = { "@id": `${siteUrl}/#organization` };
  const ld: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: project.title,
  };
  if (project.summary.trim()) ld.description = project.summary.trim();
  ld.url = `${siteUrl}/projects/${project.slug}`;
  ld.applicationCategory = "WebApplication";
  ld.operatingSystem = "Web";
  if (projectKind(project) === "client") {
    ld.contributor = agency;
  } else {
    ld.author = agency;
    ld.creator = agency;
  }
  if (project.tags.length) ld.keywords = project.tags.join(", ");
  ld.image = imageUrl;
  const links = [project.links?.live, project.links?.repo]
    .map((url) => safeHttpUrl(url ?? null))
    .filter((url): url is string => url !== null);
  if (links.length) ld.sameAs = links;
  ld.dateModified = project.updated_at;
  return ld;
}

function escapeXml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

const cdata = (text: string) => `<![CDATA[${text.replaceAll("]]>", "]]]]><![CDATA[>")}]]>`;

export function buildRssXml(args: {
  siteUrl: string;
  title: string;
  description: string;
  posts: Post[];
}): string {
  const { siteUrl, title, description, posts } = args;
  const items = posts.map((post) => {
    const url = noteUrl(siteUrl, post.slug);
    const date = post.published_at ?? post.created_at;
    return [
      "    <item>",
      `      <title>${escapeXml(post.title)}</title>`,
      `      <link>${url}</link>`,
      `      <guid isPermaLink="true">${url}</guid>`,
      `      <pubDate>${new Date(date).toUTCString()}</pubDate>`,
      `      <description>${escapeXml(post.excerpt)}</description>`,
      `      <content:encoded>${cdata(post.content)}</content:encoded>`,
      "    </item>",
    ].join("\n");
  });
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:atom="http://www.w3.org/2005/Atom">',
    "  <channel>",
    `    <title>${escapeXml(title)}</title>`,
    `    <link>${siteUrl}</link>`,
    `    <description>${escapeXml(description)}</description>`,
    `    <atom:link href="${siteUrl}/notes/rss.xml" rel="self" type="application/rss+xml" />`,
    ...items,
    "  </channel>",
    "</rss>",
    "",
  ].join("\n");
}

export function buildLlmsTxt(args: {
  siteUrl: string;
  profile: Profile | null;
  years: string | null;
  posts: Post[];
  projects: Project[];
  /** Whether the Notes page is linked (off while Notes is hidden). */
  showNotes?: boolean;
}): string {
  const { siteUrl, profile, years, posts, projects, showNotes = true } = args;
  const name = profile?.full_name || brand.name;
  const handle = profile?.handle || brand.handle;
  const blocks: string[] = [
    `# ${handle}`,
    `> ${agencyDescription(profile)}`,
    `${handle} was founded and is led by ${name}.`,
  ];
  if (profile?.bio) blocks.push(`## Founder: ${name}\n${clean(profile.bio, years)}`);

  blocks.push(
    [
      "## Pages",
      `- [About](${siteUrl}/about)`,
      ...(showNotes ? [`- [Notes](${siteUrl}/notes)`] : []),
      `- [Projects](${siteUrl}/projects)`,
      `- [Full text](${siteUrl}/llms-full.txt): every note and project in full, plus quick facts and Q&A`,
    ].join("\n"),
  );

  if (posts.length) {
    blocks.push(
      [
        "## Notes",
        ...posts.map((p) => {
          const line = `- [${p.title}](${noteUrl(siteUrl, p.slug)})`;
          return p.excerpt ? `${line}: ${p.excerpt}` : line;
        }),
      ].join("\n"),
    );
  }
  if (projects.length) {
    blocks.push(
      [
        "## Projects",
        ...projects.map((p) => {
          const line = `- [${p.title}](${siteUrl}/projects/${p.slug})`;
          return p.summary ? `${line}: ${p.summary}` : line;
        }),
      ].join("\n"),
    );
  }
  const socials = socialUrls(profile);
  if (socials.length) blocks.push(["## Elsewhere", ...socials.map((u) => `- ${u}`)].join("\n"));

  return blocks.join("\n\n") + "\n";
}

/** `FAQPage` JSON-LD for the About page's "In brief" questions and answers. */
export function buildFaqPageJsonLd(qas: QA[]): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: qas.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  };
}

/** Lines for a block, skipping empty ones (`null`, `false`, `""`). */
const lines = (...items: (string | null | false | undefined)[]) => items.filter(Boolean).join("\n");

/** Content HTML as Markdown whose headings sit below an `###` item heading. */
const body = (html: string) => htmlToMarkdown(html, { headingOffset: 2 });

/**
 * /llms-full.txt: everything in llms.txt, then the About page's quick facts
 * and Q&A, the work history, and every project and note in full (bodies
 * converted from sanitized HTML to Markdown). Empty sections are left out.
 */
export function buildLlmsFullTxt(args: {
  siteUrl: string;
  profile: Profile | null;
  years: string | null;
  posts: Post[];
  projects: Project[];
  experiences: Experience[];
  facts: QuickFact[];
  inBrief: QA[];
  showNotes?: boolean;
}): string {
  const { siteUrl, profile, years, posts, projects, experiences, facts, inBrief, showNotes } = args;
  const sections = [buildLlmsTxt({ siteUrl, profile, years, posts, projects, showNotes }).trimEnd()];

  if (facts.length) {
    sections.push(
      lines(
        "## Quick facts",
        ...facts.map(({ label, items }) => {
          const values = items.map(({ text, href }) => (href ? `[${text}](${absolute(siteUrl, href)})` : text));
          return `- ${label}: ${values.join(", ")}`;
        }),
      ),
    );
  }

  if (inBrief.length) {
    sections.push(
      ["## In brief", ...inBrief.map(({ question, answer }) => `### ${question}\n${answer}`)].join("\n\n"),
    );
  }

  if (experiences.length) {
    const roles = jobs(experiences).map((exp) =>
      lines(
        `### ${exp.role} · ${exp.company}`,
        [dateRange(exp.start_date, exp.end_date, exp.is_current), exp.location?.trim()].filter(Boolean).join(" · "),
        ...exp.highlights.map((h) => `- ${clean(h, years)}`),
      ),
    );
    sections.push(["## Work", ...roles].join("\n\n"));
  }

  if (projects.length) {
    const full = projects.map((project) => {
      const live = safeHttpUrl(project.links?.live ?? null);
      const repo = safeHttpUrl(project.links?.repo ?? null);
      return [
        lines(
          `### ${project.title}`,
          `URL: ${siteUrl}/projects/${project.slug}`,
          project.tags.length > 0 && `Tags: ${project.tags.join(", ")}`,
          live && `Live site: ${live}`,
          repo && `Source code: ${repo}`,
        ),
        project.summary.trim(),
        body(project.content),
      ]
        .filter(Boolean)
        .join("\n\n");
    });
    sections.push(["## Projects in full", ...full].join("\n\n"));
  }

  if (posts.length) {
    const full = posts.map((post) => {
      const published = formatNoteDate(post.published_at);
      const updated = noteUpdatedDate(post);
      const source = sourceCard(post);
      const kind = post.source_kind && post.source_kind !== "other" ? ` (${post.source_kind})` : "";
      const tldr = tldrLines(post.tldr);
      return [
        lines(
          `### ${post.title}`,
          `URL: ${noteUrl(siteUrl, post.slug)}`,
          published && `Published: ${published}${updated ? ` · Updated: ${updated}` : ""}`,
          post.tags.length > 0 && `Tags: ${post.tags.join(", ")}`,
          source && `Source${kind}: [${source.title}](${source.url})`,
        ),
        post.excerpt.trim(),
        tldr.length > 0 && lines("The short version:", ...tldr.map((line) => `- ${line}`)),
        body(post.content),
      ]
        .filter(Boolean)
        .join("\n\n");
    });
    sections.push(["## Notes in full", ...full].join("\n\n"));
  }

  return sections.join("\n\n") + "\n";
}

/** JSON for a `<script type="application/ld+json">` tag; `<` is escaped so content can't close the tag. */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
