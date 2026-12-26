/**
 * The About page's answer-shaped blocks (Quick facts and "In brief"), built
 * only from the profile, projects, experiences and note count so they never
 * drift from the rest of the site. Also feeds the FAQPage JSON-LD and
 * /llms-full.txt.
 */

import { brand } from "./config.ts";
import {
  fillYears,
  formatExperienceYears,
  indefiniteArticle,
  monthYear,
  stripEmphasis,
} from "./format.ts";
import { urlHost } from "./note-view.ts";
import { socialLinks } from "./socials.ts";
import type { Experience, Profile, Project } from "./types.ts";
import { jobs, splitProjects } from "./work-view.ts";

const MAX_BUILT = 4;

/** One value in a fact row; `href` is site-relative (`/notes`) or absolute (a social profile). */
export type FactItem = { text: string; href?: string };
export type QuickFact = { label: string; items: FactItem[] };
export type QA = { question: string; answer: string };
/** A piece of an answer. `plain` replaces `text` where a link can't be clicked, so the address is spelled out. */
export type AnswerPart = FactItem & { plain?: string };
/** An answer for the page (`parts`, with links) and as plain text for search and AI assistants (`answer`). */
export type LinkedQA = QA & { parts: AnswerPart[] };

/** "A, B and C" with every item kept linkable. */
const listParts = (items: AnswerPart[]): AnswerPart[] =>
  items.flatMap((item, i) => (i === 0 ? [item] : [{ text: i === items.length - 1 ? " and " : ", " }, item]));

/** Profile text with `{years}` filled and `*` markers removed, trimmed; `""` when blank. */
const clean = (text: string | null | undefined, years: string | null) =>
  stripEmphasis(fillYears(text ?? "", years)).trim();

/** The profile fields both blocks read, cleaned, with brand fallbacks for name and handle. */
function who(profile: Profile | null, now: Date) {
  const years = formatExperienceYears(profile?.career_start_date ?? null, now);
  return {
    years,
    name: clean(profile?.full_name, years) || brand.name,
    handle: clean(profile?.handle, years) || brand.handle,
    title: clean(profile?.title, years).replace(/\.+$/, ""),
    location: clean(profile?.location, years),
  };
}

/** Rows for the Quick facts box; a row without data is left out. */
export function buildQuickFacts(args: {
  profile: Profile | null;
  projects: Project[];
  noteCount: number;
  now?: Date;
}): QuickFact[] {
  const { profile, projects, noteCount, now = new Date() } = args;
  const { years, name, handle, title, location } = who(profile, now);
  const start = profile?.career_start_date;
  const building = clean(profile?.now?.building, years);

  const rows: [string, FactItem[]][] = [
    ["Name", [{ text: name }]],
    ["Also known as", [{ text: handle }]],
    ["Based in", location ? [{ text: location }] : []],
    ["What I do", title ? [{ text: title }] : []],
    [
      "Shipping AI since",
      start
        ? [{ text: [monthYear(start), years && `${years} years`].filter(Boolean).join(", ") }]
        : [],
    ],
    ["Currently", building ? [{ text: `Building ${building}` }] : []],
    [
      "Built",
      projects.slice(0, MAX_BUILT).map((p) => ({ text: p.title, href: `/projects/${p.slug}` })),
    ],
    [
      "Writing",
      noteCount > 0 ? [{ text: `${noteCount} ${noteCount === 1 ? "note" : "notes"}`, href: "/notes" }] : [],
    ],
    ["Find me", socialLinks(profile?.socials).map(({ label, href }) => ({ text: label, href }))],
  ];
  return rows.filter(([, items]) => items.length > 0).map(([label, items]) => ({ label, items }));
}

/**
 * The "In brief" questions and answers, written to be quoted on their own:
 * the name instead of pronouns, absolute URLs in the plain text, and a Q&A
 * left out when its data is missing.
 */
export function buildInBrief(args: {
  siteUrl: string;
  profile: Profile | null;
  projects: Project[];
  experiences: Experience[];
  noteCount: number;
  now?: Date;
}): LinkedQA[] {
  const { siteUrl, profile, projects, experiences, noteCount, now = new Date() } = args;
  const { years, name, handle, title, location } = who(profile, now);
  const host = urlHost(siteUrl) ?? siteUrl;
  const socials = socialLinks(profile?.socials).filter((s) => s.key !== "website");
  const linkedIn = socials.find((s) => s.key === "linkedin");
  const roles = jobs(experiences).find(([latest]) => latest.is_current) ?? [];
  const job = roles[0];
  const firstRole = roles.at(-1);
  const { client, personal } = splitProjects(projects);
  const titles = (list: Project[]) =>
    listParts(list.slice(0, MAX_BUILT).map((p) => ({ text: p.title, href: `/projects/${p.slug}` })));
  const qas: { question: string; parts: AnswerPart[] }[] = [];

  if (title) {
    qas.push({
      question: `Who is ${name}?`,
      parts: [
        {
          text:
            `${name} is ${indefiniteArticle(title)} ${title}${location ? ` based in ${location}` : ""}, known online as ${handle}. ` +
            (years
              ? `${name} builds AI products and has spent the last ${years} years shipping them to production.`
              : `${name} builds AI products.`),
        },
      ],
    });
  }
  qas.push({
    question: `What is ${handle}?`,
    parts: [
      { text: `${handle} is the online handle of ${name}, used on ` },
      ...listParts([{ text: host }, ...socials.map(({ label, href }) => ({ text: label, href }))]),
      { text: "." },
    ],
  });
  if (projects.length) {
    qas.push({
      question: `What has ${name} built?`,
      parts: [
        ...(client.length ? [{ text: `For clients, ${name} has built ` }, ...titles(client), { text: ". " }] : []),
        ...(personal.length ? [{ text: "Personal projects include " }, ...titles(personal), { text: ". " }] : []),
        { text: "See all projects", href: "/projects", plain: `See all projects at ${siteUrl}/projects` },
        { text: "." },
      ],
    });
  }
  if (job) {
    const since =
      firstRole && firstRole !== job
        ? `, after joining as ${firstRole.role} in ${monthYear(firstRole.start_date)} and being promoted in ${monthYear(job.start_date)}.`
        : ` (since ${monthYear(job.start_date)}).`;
    qas.push({
      question: `Where does ${name} work?`,
      parts: [
        { text: `${name} works as ` },
        { text: `${job.role} at ${job.company}`, href: "/about#work" },
        { text: since },
      ],
    });
  }
  qas.push({
    question: `Can I hire ${name}?`,
    parts: [
      { text: `Yes. ${name} takes on contract projects for businesses and is open to engineering roles. Both start with ` },
      // Every page with these answers ends with the contact form.
      { text: "a message", href: "#contact", plain: `a message at ${siteUrl}/#contact` },
      { text: "." },
    ],
  });
  if (noteCount > 0) {
    qas.push({
      question: `Where does ${name} write?`,
      parts: [
        { text: `${name} writes ` },
        { text: "notes", href: "/notes", plain: `notes at ${siteUrl}/notes` },
        { text: ` (${noteCount} so far)` },
        ...(linkedIn ? [{ text: " and shares them on " }, { text: "LinkedIn", href: linkedIn.href }] : []),
        { text: ". New notes can be received by email." },
      ],
    });
  }

  const tidy = (text: string) => stripEmphasis(fillYears(text, years));
  return qas.map(({ question, parts }) => ({
    question: tidy(question),
    answer: tidy(parts.map((part) => part.plain ?? part.text).join("")),
    parts: parts.map(({ text, href }) => (href ? { text: tidy(text), href } : { text: tidy(text) })),
  }));
}
