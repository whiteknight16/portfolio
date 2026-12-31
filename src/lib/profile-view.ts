/** What a project card needs, picked from a project. */

import type { Project } from "./types.ts";

/** The fields a `ProjectCard` renders: what the card needs instead of the whole row. */
export type ProjectCardData = Pick<Project, "id" | "slug" | "title" | "summary" | "tags" | "cover_image_url">;

/** A project trimmed to `ProjectCardData` (no case-study HTML). */
export function projectCardData(project: Project): ProjectCardData {
  return {
    id: project.id,
    slug: project.slug,
    title: project.title,
    summary: project.summary,
    tags: project.tags,
    cover_image_url: project.cover_image_url,
  };
}
