import Link from "next/link";
import { safeHttpUrl } from "@/lib/note-view";
import type { Project } from "@/lib/types";
import { cn } from "@/lib/utils";

const LINK = "focus-ring rounded-sm font-semibold underline underline-offset-4";

/** Text links for a project: its page here (unless `external`), its live site and its code. */
export function ProjectLinks({
  project,
  external = false,
  className,
}: {
  project: Pick<Project, "slug" | "title" | "links">;
  external?: boolean;
  className?: string;
}) {
  const live = safeHttpUrl(project.links?.live ?? null);
  const repo = safeHttpUrl(project.links?.repo ?? null);
  if (external && !live && !repo) return null;

  return (
    <div className={cn("flex flex-wrap gap-x-5.5 gap-y-2.5", className)}>
      {external ? null : (
        <Link href={`/projects/${project.slug}`} aria-label={`Read about ${project.title}`} className={LINK}>
          Read more
        </Link>
      )}
      {live ? (
        <a href={live} target="_blank" rel="noopener noreferrer" aria-label={`Visit ${project.title} (new tab)`} className={LINK}>
          Visit site
        </a>
      ) : null}
      {repo ? (
        <a href={repo} target="_blank" rel="noopener noreferrer" aria-label={`Code for ${project.title} (new tab)`} className={LINK}>
          View code
        </a>
      ) : null}
    </div>
  );
}
