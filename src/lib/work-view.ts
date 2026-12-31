/** Pure rules for what counts as client work, job order and whether Notes shows. */

import type { Experience, Project, ProjectKind, SiteSection } from "./types.ts";

/** Client work by slug, for a database that hasn't run migration 0008 (no `kind` column). */
const CLIENT_SLUGS = new Set(["ivf-assistant", "quisper-ai", "dreamora-trail"]);

export function projectKind(project: Pick<Project, "slug" | "kind">): ProjectKind {
  return project.kind ?? (CLIENT_SLUGS.has(project.slug) ? "client" : "personal");
}

export function splitProjects<T extends Pick<Project, "slug" | "kind">>(projects: T[]): { client: T[]; personal: T[] } {
  return {
    client: projects.filter((p) => projectKind(p) === "client"),
    personal: projects.filter((p) => projectKind(p) === "personal"),
  };
}

/** Jobs with the current one first, then by latest start date (ISO dates sort as text). */
export function newestFirst<T extends Pick<Experience, "start_date" | "is_current">>(experiences: T[]): T[] {
  return [...experiences].sort(
    (a, b) => Number(b.is_current) - Number(a.is_current) || b.start_date.localeCompare(a.start_date),
  );
}

/** Longest gap between two roles that still counts as staying at the company. */
const SAME_JOB_GAP_DAYS = 45;

/**
 * Jobs, newest first, one per stay at a company. Roles held there one after the
 * other are shown as the latest role, over the whole stay, with everything done
 * in it. Coming back after a gap is a new job.
 */
export function jobs<T extends Pick<Experience, "company" | "start_date" | "end_date" | "is_current" | "highlights">>(
  experiences: T[],
): T[] {
  const merged: T[] = [];
  for (const role of newestFirst(experiences)) {
    const later = merged.at(-1);
    const stayed =
      later !== undefined &&
      later.company.trim().toLowerCase() === role.company.trim().toLowerCase() &&
      (role.end_date === null || Date.parse(later.start_date) - Date.parse(role.end_date) <= SAME_JOB_GAP_DAYS * 86_400_000);
    if (stayed) {
      merged[merged.length - 1] = {
        ...later,
        start_date: role.start_date,
        highlights: [...later.highlights, ...role.highlights],
      };
    } else merged.push(role);
  }
  return merged;
}

/** Notes is linked and listed only when its section is on and a note is published. */
export function notesVisible(enabledKeys: readonly SiteSection["key"][], noteCount: number): boolean {
  return enabledKeys.includes("blog") && noteCount > 0;
}

/** One thing a project does, from its case study. */
export type BuiltPoint = { title: string; text: string };

const plain = (html: string) =>
  html
    .replace(/<[^>]+>/g, "")
    .replace(/&#0?39;|&#x27;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();

/**
 * The list under a case study's "What we built" heading, where every line
 * starts with a bold name. Empty when a case study is written another way.
 */
export function builtPoints(content: string): BuiltPoint[] {
  const part = /<h2[^>]*>\s*What (?:we|I)\b[\s\S]*?<\/h2>([\s\S]*?)(?=<h2|$)/i.exec(content)?.[1] ?? "";
  return [...part.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)].flatMap(([, line]) => {
    const [, name, rest] = /<strong[^>]*>([\s\S]*?)<\/strong>([\s\S]*)/i.exec(line) ?? [];
    if (!name || !rest) return [];
    const title = plain(name).replace(/:$/, "");
    const text = plain(rest).replace(/^:\s*/, "");
    return title && text ? [{ title, text: text[0].toUpperCase() + text.slice(1) }] : [];
  });
}
