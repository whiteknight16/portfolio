import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProfile, getProjectBySlug } from "@/lib/content";
import { Container } from "@/components/public/container";
import { ProjectLinks } from "@/components/public/project-links";
import { ProjectMedia } from "@/components/public/project-media";
import { Prose } from "@/components/public/prose";
import { Tilt } from "@/components/public/tilt";
import { TagChip } from "@/components/public/tag-chip";
import { JsonLd } from "@/components/seo/json-ld";
import { brand, rssAlternateTypes, defaultOgImages, openGraphBase, siteUrl } from "@/lib/config";
import { buildBreadcrumbJsonLd, buildProjectJsonLd } from "@/lib/seo";
import { projectKind } from "@/lib/work-view";

// Reads the live project row on every request — never prerender it.
export const dynamic = "force-dynamic";

type ProjectPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const [project, profile] = await Promise.all([getProjectBySlug(slug), getProfile()]);
  if (!project) return {};

  const name = profile?.full_name || brand.name;
  const title = `${project.title} — ${name}`;
  const path = `/projects/${project.slug}`;
  const images = project.cover_image_url ? [project.cover_image_url] : defaultOgImages;
  return {
    title,
    description: project.summary,
    alternates: { canonical: path, types: rssAlternateTypes },
    openGraph: {
      ...openGraphBase,
      title,
      description: project.summary,
      type: "article",
      url: path,
      images,
    },
    twitter: { card: "summary_large_image", title, description: project.summary, images },
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) notFound();

  const tags = project.tags.filter((tag) => tag.trim());
  const label = project.label?.trim();
  const builtFor = projectKind(project) === "client" ? "Built for a client" : "Our own product";

  const path = `/projects/${project.slug}`;
  const imageUrl = new URL(project.cover_image_url || defaultOgImages[0], siteUrl).href;

  return (
    <Container as="article" className="pt-[clamp(24px,4vw,56px)]">
      <JsonLd data={buildProjectJsonLd({ siteUrl, project, imageUrl })} />
      <JsonLd
        data={buildBreadcrumbJsonLd(siteUrl, [
          { name: "Projects", path: "/projects" },
          { name: project.title, path },
        ])}
      />
      <div className="mx-auto max-w-190">
        <Link href="/projects" className="focus-ring rounded-sm font-semibold underline underline-offset-4">
          All projects
        </Link>
        <h1 className="type-page mt-7 text-balance">{project.title}</h1>
        <p className="mt-5 text-[clamp(18px,1.5vw,21px)] text-muted-foreground">
          {label ? `${label}. ` : ""}
          {builtFor}.
        </p>
        {project.summary ? (
          <p className="mt-5 text-[clamp(20px,1.7vw,25px)] leading-[1.45] text-pretty">{project.summary}</p>
        ) : null}
        <ProjectLinks project={project} external className="mt-6 text-lg" />
      </div>

      <Tilt degrees={4} className="mx-auto mt-10 max-w-260">
        <ProjectMedia
          title={project.title}
          recording={project.recording_url ?? null}
          cover={project.cover_image_url}
          sizes="(min-width: 1100px) 1040px, 100vw"
          className="rounded-panel border-[10px] border-ink bg-ink"
        />
      </Tilt>

      <div className="mx-auto max-w-190">
        <Prose html={project.content} className="mt-10" />
        {tags.length > 0 ? (
          <ul className="mt-10 flex flex-wrap gap-2" aria-label="Tags">
            {tags.map((tag) => (
              <li key={tag}>
                <TagChip>{tag}</TagChip>
              </li>
            ))}
          </ul>
        ) : null}
        <p className="mt-12 rounded-panel bg-tint p-[clamp(24px,3vw,38px)] text-xl leading-snug font-semibold tracking-[-0.015em]">
          Planning something similar?{" "}
          <Link href="/#contact" className="focus-ring rounded-sm underline underline-offset-4">
            Get in touch
          </Link>
        </p>
      </div>
    </Container>
  );
}
