import Link from "next/link";
import type { ProjectCardData } from "@/lib/profile-view";

const MAX_TAGS = 4;

/** A project in the /projects list. The whole card links to its page. */
export function ProjectCard({ project }: { project: ProjectCardData }) {
  const tags = project.tags.filter((tag) => tag.trim()).slice(0, MAX_TAGS);

  return (
    <article className="relative flex h-full flex-col rounded-panel bg-card p-[clamp(24px,2.4vw,36px)] transition-colors has-[a:hover]:bg-tint">
      <h3 className="type-item text-balance">
        <Link
          href={`/projects/${project.slug}`}
          className="outline-none after:absolute after:inset-0 after:rounded-panel focus-visible:after:outline-3 focus-visible:after:outline-talk"
        >
          {project.title}
        </Link>
      </h3>
      {project.summary ? <p className="mt-3 text-[17px] leading-[1.55] text-pretty">{project.summary}</p> : null}
      {tags.length > 0 ? <p className="mt-auto pt-5 text-[15px] text-muted-foreground">{tags.join(", ")}</p> : null}
    </article>
  );
}
