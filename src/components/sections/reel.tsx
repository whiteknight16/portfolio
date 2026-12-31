"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Pause, Play } from "lucide-react";
import { ProjectLinks } from "@/components/public/project-links";
import { ProjectMedia } from "@/components/public/project-media";
import { stage } from "@/components/stage/bus";
import { Chapter } from "@/components/stage/chapter";
import { reelScreens, reelStopAt } from "@/lib/show";
import type { Project } from "@/lib/types";

export type ReelProject = Pick<Project, "id" | "slug" | "title" | "summary" | "links" | "cover_image_url" | "recording_url">;

type ReelProps = {
  title: string;
  projects: ReelProject[];
  /** The first project's place among all the projects on the page. */
  first: number;
  room: string;
  id?: string;
  href?: string;
  linkLabel?: string;
};

/**
 * One group of projects. Scrolling brings each one's screen to the front of a
 * spiral, with its words beside it. The names below jump straight to one.
 * Every project is in the HTML; without 3D they are a plain list with pictures.
 */
export function Reel({ title, projects, first, room, id, href, linkLabel }: ReelProps) {
  const frame = useRef<HTMLDivElement>(null);
  if (projects.length === 0) return null;
  const count = projects.length;

  const goTo = (index: number) => {
    const section = frame.current?.closest("section");
    if (!section) return;
    const top = section.getBoundingClientRect().top + window.scrollY;
    const length = section.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + length * reelStopAt(index, count), behavior: "smooth" });
  };

  return (
    <Chapter stop="reel" room={room} screens={reelScreens(count)} id={id} first={first} count={count}>
      <div ref={frame} data-fade className="h-full flat:h-auto">
        <div className="absolute inset-x-0 top-0 z-10 flex items-baseline justify-between gap-6 px-4 pt-5 sm:px-6 md:px-8 lg:px-12 xl:px-16 flat:static flat:mb-12 flat:p-0 short:pt-3">
          <h2 className="text-[clamp(20px,1.8vw,28px)] font-bold tracking-[-0.02em] [font-stretch:115%]">{title}</h2>
          {href && linkLabel ? (
            <Link href={href} className="focus-ring shrink-0 rounded-sm text-[17px] font-semibold underline underline-offset-4 [--focus:var(--ink)]">
              {linkLabel}
            </Link>
          ) : null}
        </div>

        {projects.map((project) => (
          <article
            key={project.id}
            data-step
            className="step flat:grid flat:items-center flat:gap-10 flat:md:grid-cols-2 [&_a]:[--focus:var(--ink)]"
          >
            <div data-words className="words px-4 bottom-[calc(5svh+3.75rem)] side:bottom-0 sm:px-6 md:px-8 lg:px-12 xl:px-16 flat:px-0">
              <h3 className="type-show">{project.title}</h3>
              {project.summary ? (
                <p className="mt-3 max-w-[40ch] text-[clamp(17px,1.5vw,22px)] leading-[1.42] text-pretty side:mt-5 short:text-base">{project.summary}</p>
              ) : null}
              <div className="mt-4 flex flex-wrap items-center gap-x-5.5 gap-y-2 side:mt-6">
                <ProjectLinks project={project} className="text-lg" />
                {project.recording_url ? <PlayButton id={project.id} title={project.title} /> : null}
              </div>
            </div>
            <ProjectMedia
              title={project.title}
              recording={project.recording_url ?? null}
              cover={project.cover_image_url}
              sizes="(min-width: 768px) 45vw, 92vw"
              onDemand
              className="hidden aspect-[16/10] flat:block"
            />
          </article>
        ))}

        {count > 1 ? (
          <nav aria-label={title} className="absolute inset-x-0 bottom-[3.5svh] flex flex-wrap gap-x-5 gap-y-1 px-4 sm:gap-x-7 sm:px-6 md:px-8 lg:px-12 xl:px-16 flat:hidden short:bottom-1">
            {projects.map((project, i) => (
              <button
                key={project.id}
                type="button"
                data-mark
                onClick={() => goTo(i)}
                className="focus-ring min-h-11 cursor-pointer rounded-sm text-[15px] font-semibold opacity-75 transition-opacity [--focus:var(--ink)] hover:opacity-100 aria-[current]:opacity-100 aria-[current]:underline aria-[current]:decoration-2 aria-[current]:underline-offset-[6px] sm:text-[17px]"
              >
                {project.title}
              </button>
            ))}
          </nav>
        ) : null}
      </div>
    </Chapter>
  );
}

/** Pauses a recording that plays on a 3D screen. The flat layout has its own button. */
function PlayButton({ id, title }: { id: string; title: string }) {
  const [playing, setPlaying] = useState(true);
  return (
    <button
      type="button"
      onClick={() => {
        stage.play(id, !playing);
        setPlaying(!playing);
      }}
      aria-label={`${playing ? "Pause" : "Play"} the recording of ${title}`}
      className="press focus-ring grid size-11 cursor-pointer place-items-center rounded-xl bg-ink text-ground [--focus:var(--ink)] flat:hidden"
    >
      {playing ? <Pause className="size-4.5" /> : <Play className="size-4.5" />}
    </button>
  );
}
