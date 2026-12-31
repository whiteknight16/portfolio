import type { Metadata } from "next";
import { getProfile, getPublishedProjects } from "@/lib/content";
import { Container } from "@/components/public/container";
import { PageIntro } from "@/components/public/page-intro";
import { ProjectsGrid } from "@/components/public/projects-grid";
import { JsonLd } from "@/components/seo/json-ld";
import { brand, rssAlternateTypes, defaultOgImages, openGraphBase, siteUrl } from "@/lib/config";
import { projectCardData } from "@/lib/profile-view";
import { buildBreadcrumbJsonLd } from "@/lib/seo";
import { splitProjects } from "@/lib/work-view";

// Reads published projects straight from the database on every request —
// there's nothing here worth prerendering or caching.
export const dynamic = "force-dynamic";

const SUB = "Websites, web applications and AI products, built for clients and as our own products.";

export async function generateMetadata(): Promise<Metadata> {
  const profile = await getProfile();
  const name = profile?.full_name || brand.name;
  const title = `Projects — ${name}`;
  return {
    title,
    description: SUB,
    alternates: { canonical: "/projects", types: rssAlternateTypes },
    openGraph: { ...openGraphBase, title, description: SUB, type: "website", url: "/projects", images: defaultOgImages },
    twitter: { card: "summary_large_image", title, images: defaultOgImages, description: SUB },
  };
}

export default async function ProjectsPage() {
  const { client, personal } = splitProjects(await getPublishedProjects());

  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd(siteUrl, [{ name: "Projects", path: "/projects" }])} />
      <PageIntro title="Projects" text={SUB} />
      <Container>
        <ProjectsGrid title="Client work" projects={client.map(projectCardData)} />
        <ProjectsGrid title="Independent products" projects={personal.map(projectCardData)} />
        {client.length + personal.length === 0 ? (
          <p className="type-body mt-12">No projects are published yet.</p>
        ) : null}
      </Container>
    </>
  );
}
