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
import { agencyProfiles, socialLinks } from "./socials.ts";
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
export type LinkedQA = QA & {
  parts: AnswerPart[];
  /** The homepage only answers questions about the agency; About answers both. */
  about: "agency" | "founder";
};

/** "A, B and C" with every item kept linkable. */
const listParts = (items: AnswerPart[]): AnswerPart[] =>
  items.flatMap((item, i) => (i === 0 ? [item] : [{ text: i === items.length - 1 ? " and " : ", " }, item]));

/** "Full-stack engineer" as it reads inside a sentence; "AI engineer" stays as it is. */
const midSentence = (text: string) => (/^[A-Z][a-z]/.test(text) ? text[0].toLowerCase() + text.slice(1) : text);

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

/** "Knight Developer is a software agency in Delhi, India. We design and build …": the business in two sentences, for search results. */
export function agencyDescription(profile: Profile | null, now: Date = new Date()): string {
  const { years, handle, location } = who(profile, now);
  const offer = clean(profile?.headline, years) || brand.subline;
  return `${handle} is a software agency${location ? ` in ${location}` : ""}. ${offer}`;
}

/** Rows for the Quick facts box; a row without data is left out. */
export function buildQuickFacts(args: {
  profile: Profile | null;
  projects: Project[];
  noteCount: number;
  now?: Date;
}): QuickFact[] {
  const { profile, projects, noteCount, now = new Date() } = args;
  const { name, handle, title, location } = who(profile, now);

  const rows: [string, FactItem[]][] = [
    ["Name", [{ text: name }]],
    ["Founder of", [{ text: handle }]],
    ["Based in", location ? [{ text: location }] : []],
    ["What I do", title ? [{ text: title }] : []],
    [
      "Built",
      projects.slice(0, MAX_BUILT).map((p) => ({ text: p.title, href: `/projects/${p.slug}` })),
    ],
    ["Writing", noteCount > 0 ? [{ text: "Technical notes", href: "/notes" }] : []],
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
  const linkedIn = socialLinks(profile?.socials).find((s) => s.key === "linkedin");
  const job = jobs(experiences).find((e) => e.is_current);
  const { client, personal } = splitProjects(projects);
  const titles = (list: Project[]) =>
    listParts(list.slice(0, MAX_BUILT).map((p) => ({ text: p.title, href: `/projects/${p.slug}` })));
  const qas: Omit<LinkedQA, "answer">[] = [];

  if (title) {
    qas.push({
      about: "founder",
      question: `Who is ${name}?`,
      parts: [
        {
          text:
            `${name} is ${indefiniteArticle(title)} ${midSentence(title)}${location ? ` based in ${location}` : ""}, and the founder of ${handle}, which builds websites, web applications and AI products for businesses.`,
        },
      ],
    });
  }
  qas.push({
    about: "agency",
    question: `What is ${handle}?`,
    parts: [
      { text: `${handle} is a software agency${location ? ` in ${location}` : ""}. It designs, builds and launches websites, web applications and AI products for businesses. Find it on ` },
      ...listParts([{ text: host }, ...agencyProfiles(profile).map(({ label, href }) => ({ text: label, href }))]),
      { text: "." },
    ],
  });
  qas.push({
    about: "agency",
    question: `Who runs ${handle}?`,
    parts: [{ text: `${handle} was founded and is led by ` }, { text: name, href: "/about" }, { text: "." }],
  });
  if (projects.length) {
    qas.push({
      about: "agency",
      question: `What has ${handle} built?`,
      parts: [
        ...(client.length ? [{ text: `For clients, ${handle} has built ` }, ...titles(client), { text: ". " }] : []),
        ...(personal.length ? [{ text: "Its own products include " }, ...titles(personal), { text: ". " }] : []),
        { text: "See all projects", href: "/projects", plain: `See all projects at ${siteUrl}/projects` },
        { text: "." },
      ],
    });
  }
  if (job) {
    qas.push({
      about: "founder",
      question: `Where does ${name} work?`,
      parts: [
        { text: `Alongside ${handle}, ${name} works as ` },
        { text: `${job.role} at ${job.company}`, href: "/about#work" },
        { text: ` (since ${monthYear(job.start_date)}).` },
      ],
    });
  }
  // Every page with these answers ends with the contact form.
  qas.push({
    about: "agency",
    question: `Can I hire ${handle}?`,
    parts: [
      { text: `Yes. ${handle} takes on contract projects for businesses. It starts with ` },
      { text: "a message", href: "#contact", plain: `a message at ${siteUrl}/#contact` },
      { text: "." },
    ],
  });
  qas.push({
    about: "founder",
    question: `Is ${name} open to engineering roles?`,
    parts: [
      { text: `Yes. ${name} is open to engineering roles. Send ` },
      { text: "a message", href: "#contact", plain: `a message at ${siteUrl}/about#contact` },
      { text: " with the details." },
    ],
  });
  if (noteCount > 0) {
    qas.push({
      about: "founder",
      question: `Where does ${name} write?`,
      parts: [
        { text: `${name} writes ` },
        { text: "notes", href: "/notes", plain: `notes at ${siteUrl}/notes` },
        ...(linkedIn ? [{ text: " and shares them on " }, { text: "LinkedIn", href: linkedIn.href }] : []),
        { text: ". New notes can be received by email." },
      ],
    });
  }

  const tidy = (text: string) => stripEmphasis(fillYears(text, years));
  return qas.map(({ about, question, parts }) => ({
    about,
    question: tidy(question),
    answer: tidy(parts.map((part) => part.plain ?? part.text).join("")),
    parts: parts.map(({ text, href }) => (href ? { text: tidy(text), href } : { text: tidy(text) })),
  }));
}
