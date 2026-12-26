import { Container } from "@/components/public/container";
import { ProjectLinks } from "@/components/public/project-links";
import { ProjectMedia } from "@/components/public/project-media";
import { SectionHeading } from "@/components/sections/section-heading";
import type { Project } from "@/lib/types";
import { cn } from "@/lib/utils";

/** "Built for clients": one wide panel per client project. Renders nothing without any. */
export function Clients({ projects, id }: { projects: Project[]; id?: string }) {
  if (projects.length === 0) return null;

  return (
    <section id={id} className="scroll-mt-6 pt-[clamp(72px,9vw,140px)]">
      <Container>
        <SectionHeading title="Built for clients" />
        <div className="grid gap-[clamp(16px,2vw,28px)]">
          {projects.map((project) => {
            const hasMedia = Boolean(project.recording_url || project.cover_image_url);
            return (
              <article
                key={project.id}
                className={cn(
                  "grid gap-[clamp(24px,4vw,70px)] rounded-panel bg-tint p-[clamp(26px,3.4vw,52px)]",
                  hasMedia && "md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]",
                )}
              >
                <div className="flex flex-col items-start">
                  <h3 className="text-[clamp(28px,2.9vw,46px)] leading-[1.04] font-semibold tracking-[-0.03em] text-balance">
                    {project.title}
                  </h3>
                  {project.summary ? <p className="type-body mt-4 max-w-[54ch] text-pretty">{project.summary}</p> : null}
                  <ProjectLinks project={project} className="mt-6" />
                </div>
                {hasMedia ? (
                  <ProjectMedia
                    title={project.title}
                    recording={project.recording_url ?? null}
                    cover={project.cover_image_url}
                    sizes="(min-width: 768px) 50vw, 90vw"
                    className="aspect-[16/10]"
                  />
                ) : null}
              </article>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
