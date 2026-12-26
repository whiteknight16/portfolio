import { ProjectCard } from "@/components/public/project-card";
import type { ProjectCardData } from "@/lib/profile-view";

/** One titled group of project cards. Renders nothing without any. */
export function ProjectsGrid({ title, projects }: { title: string; projects: ProjectCardData[] }) {
  if (projects.length === 0) return null;
  return (
    <section className="mt-[clamp(48px,6vw,96px)]">
      <h2 className="type-section mb-[clamp(24px,3vw,44px)]">{title}</h2>
      <div className="grid gap-[clamp(14px,1.6vw,24px)] md:grid-cols-2 xl:grid-cols-3">
        {projects.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </div>
    </section>
  );
}
