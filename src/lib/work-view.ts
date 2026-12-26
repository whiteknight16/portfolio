/** Pure rules for what counts as client work, job order and whether Notes shows. */

import type { Experience, Project, ProjectKind, SiteSection } from "./types.ts";

/** Client work by slug, for a database that hasn't run migration 0008 (no `kind` column). */
const CLIENT_SLUGS = new Set(["ivf-assistant", "quisper-ai", "rec-mirzapur"]);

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

/** Notes is linked and listed only when its section is on and a note is published. */
export function notesVisible(enabledKeys: readonly SiteSection["key"][], noteCount: number): boolean {
  return enabledKeys.includes("blog") && noteCount > 0;
}
