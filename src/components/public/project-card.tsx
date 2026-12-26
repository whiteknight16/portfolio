import Link from "next/link";
import { ContentImage } from "@/components/public/content-image";
import { StillWave, waveSeed } from "@/components/voice/still-wave";
import type { ProjectCardData } from "@/lib/profile-view";

const MAX_TAGS = 4;

/**
 * A project in the /projects list. The whole card links to its page. Without a
 * cover it gets its own sound wave, so the cards in a row still line up.
 */
export function ProjectCard({ project }: { project: ProjectCardData }) {
  const tags = project.tags.filter((tag) => tag.trim()).slice(0, MAX_TAGS);

  return (
    <article className="relative flex h-full flex-col rounded-panel bg-card p-[clamp(18px,1.7vw,26px)] transition-colors has-[a:hover]:bg-tint">
      <div className="mb-6 aspect-[16/10] overflow-hidden rounded-xl bg-tint">
        {project.cover_image_url ? (
          <ContentImage
            src={project.cover_image_url}
            alt=""
            width={1200}
            height={750}
            sizes="(min-width: 1280px) 30vw, (min-width: 768px) 45vw, 90vw"
            className="size-full object-cover"
          />
        ) : (
          <StillWave count={26} seed={waveSeed(project.slug)} fill className="h-full px-[12%] py-[16%]" />
        )}
      </div>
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
