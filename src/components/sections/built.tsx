import Link from "next/link";
import { Container } from "@/components/public/container";
import { ContentImage } from "@/components/public/content-image";
import { Tilt } from "@/components/public/tilt";
import { SectionHeading } from "@/components/sections/section-heading";
import type { Project } from "@/lib/types";
import { builtPoints, splitProjects } from "@/lib/work-view";

const MAX_POINTS = 4;

/**
 * About-page "What we have built": client work with what each project includes,
 * then the team's own products. All of it comes from the published projects.
 */
export function Built({ projects }: { projects: Project[] }) {
  const { client, personal } = splitProjects(projects);
  if (projects.length === 0) return null;

  return (
    <section id="built" className="scroll-mt-6 pt-[clamp(64px,8vw,120px)]">
      <Container>
        <SectionHeading title="What we have built" href="/projects" linkLabel="All projects" />

        {client.length > 0 ? (
          <>
            <h3 className="type-item">For clients</h3>
            <div className="mt-6 grid gap-[clamp(16px,2vw,28px)]">
              {client.map((project) => (
                <ClientProject key={project.id} project={project} />
              ))}
            </div>
          </>
        ) : null}

        {personal.length > 0 ? (
          <>
            <h3 className="type-item mt-[clamp(48px,6vw,88px)]">Our own products</h3>
            <ul className="mt-6 grid gap-x-[clamp(20px,3vw,44px)] gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
              {personal.map((project) => (
                <li key={project.id} className="group relative">
                  {project.cover_image_url ? (
                    <Cover src={project.cover_image_url} sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 92vw" />
                  ) : null}
                  <h4 className="mt-5 text-xl font-bold tracking-[-0.015em] [font-stretch:112%]">
                    <ProjectLink project={project} />
                  </h4>
                  <p className="type-body mt-1.5 text-pretty">{project.summary}</p>
                </li>
              ))}
            </ul>
          </>
        ) : null}
      </Container>
    </section>
  );
}

function ClientProject({ project }: { project: Project }) {
  const points = builtPoints(project.content).slice(0, MAX_POINTS);

  return (
    <Tilt degrees={2}>
      <article className="group relative grid items-center gap-x-[clamp(28px,4vw,64px)] gap-y-7 rounded-panel bg-(--room-sage) p-[clamp(20px,2.6vw,40px)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        {project.cover_image_url ? <Cover src={project.cover_image_url} sizes="(min-width: 1024px) 40vw, 92vw" /> : null}
        <div>
          <h4 className="text-[clamp(24px,2.3vw,36px)] leading-[1.08] font-extrabold tracking-[-0.03em] [font-stretch:118%]">
            <ProjectLink project={project} />
          </h4>
          <p className="type-body mt-3 max-w-[56ch] text-pretty">{project.summary}</p>
          {points.length > 0 ? (
            <dl className="mt-6 grid gap-x-8 gap-y-5 sm:grid-cols-2">
              {points.map(({ title, text }) => (
                <div key={title}>
                  <dt className="text-[17px] font-bold">{title}</dt>
                  <dd className="mt-0.5 text-[16px] leading-[1.5] text-pretty">{text}</dd>
                </div>
              ))}
            </dl>
          ) : null}
        </div>
      </article>
    </Tilt>
  );
}

function Cover({ src, sizes }: { src: string; sizes: string }) {
  return (
    <div className="aspect-[16/10] overflow-hidden rounded-xl bg-tint">
      <ContentImage
        src={src}
        alt=""
        width={1200}
        height={750}
        sizes={sizes}
        className="size-full object-cover transition-transform duration-500 ease-(--ease) group-has-[a:hover]:scale-[1.025]"
      />
    </div>
  );
}

/** The link covers the whole card. */
function ProjectLink({ project }: { project: Project }) {
  return (
    <Link
      href={`/projects/${project.slug}`}
      className="outline-none after:absolute after:inset-0 after:rounded-panel focus-visible:after:outline-3 focus-visible:after:outline-talk"
    >
      {project.title}
    </Link>
  );
}
