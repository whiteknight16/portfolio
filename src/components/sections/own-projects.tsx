"use client";

import { useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { Container } from "@/components/public/container";
import { ProjectLinks } from "@/components/public/project-links";
import { ProjectMedia } from "@/components/public/project-media";
import { SectionHeading } from "@/components/sections/section-heading";
import type { Project } from "@/lib/types";
import { cn } from "@/lib/utils";

export type OwnProject = Pick<Project, "id" | "slug" | "title" | "summary" | "links" | "cover_image_url" | "recording_url">;

/** The panels' transition time (`.bar` in globals.css), plus a little. */
const SETTLE_MS = 650;

const noSubscription = () => () => {};

/**
 * "Built on my own time": one project open, the others as bars; choosing a
 * bar opens it and closes the rest (styles: `.bars` in globals.css). Every
 * project's text is in the HTML whether it is open or not.
 */
export function OwnProjects({ projects, id }: { projects: OwnProject[]; id?: string }) {
  const [open, setOpen] = useState(0);
  // Closed panels are only locked once JavaScript can open them again.
  const ready = useSyncExternalStore(noSubscription, () => true, () => false);
  const panels = useRef<(HTMLDivElement | null)[]>([]);
  if (projects.length === 0) return null;

  const show = (index: number) => {
    setOpen(index);
    // The pressed bar turns into the panel, so focus follows it there.
    requestAnimationFrame(() => panels.current[index]?.focus({ preventScroll: true }));
    // On a phone the panel closing above can pull this one off the top.
    window.setTimeout(() => {
      const article = panels.current[index]?.parentElement;
      if (article && article.getBoundingClientRect().top < 0) article.scrollIntoView({ block: "start" });
    }, SETTLE_MS);
  };

  return (
    <section id={id} className="scroll-mt-6 pt-[clamp(72px,9vw,140px)]">
      <Container>
        <SectionHeading title="Built on my own time" href="/projects" linkLabel="All projects" />
        <div className="bars" style={{ "--n": projects.length } as CSSProperties}>
          <div className="bars-row">
            {projects.map((project, i) => {
              const isOpen = i === open;
              const hasMedia = Boolean(project.recording_url || project.cover_image_url);
              return (
                <article key={project.id} className="bar" data-open={isOpen}>
                  <button
                    type="button"
                    className="bar-label"
                    aria-expanded={isOpen}
                    aria-controls={`own-${project.id}`}
                    inert={isOpen}
                    onClick={() => show(i)}
                  >
                    <span>{project.title}</span>
                  </button>
                  <div
                    id={`own-${project.id}`}
                    ref={(node) => {
                      panels.current[i] = node;
                    }}
                    tabIndex={-1}
                    inert={ready && !isOpen}
                    className="bar-panel outline-none"
                  >
                    <div
                      className={cn(
                        "grid h-full gap-7 p-[clamp(26px,3.6vw,56px)]",
                        hasMedia && "lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] lg:gap-10",
                      )}
                    >
                      <div className="flex flex-col items-start">
                        <h3 className="text-[clamp(28px,2.9vw,46px)] leading-[1.04] font-semibold tracking-[-0.03em] text-balance">
                          {project.title}
                        </h3>
                        {project.summary ? (
                          <p className="type-body mt-4 max-w-[54ch] text-pretty min-[821px]:line-clamp-6">{project.summary}</p>
                        ) : null}
                        <ProjectLinks project={project} className="mt-6 [&_a]:focus-visible:outline-voice" />
                      </div>
                      {hasMedia ? (
                        <ProjectMedia
                          title={project.title}
                          recording={project.recording_url ?? null}
                          cover={project.cover_image_url}
                          sizes="(min-width: 1024px) 40vw, 90vw"
                          eager
                          className="min-h-44 lg:aspect-[16/10] lg:min-h-0 lg:self-center"
                        />
                      ) : null}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </Container>
    </section>
  );
}
