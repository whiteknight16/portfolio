import type { Metadata } from "next";
import Image from "next/image";
import { Container } from "@/components/public/container";
import { Emphasis } from "@/components/public/emphasis";
import { SocialLinks } from "@/components/public/social-icons";
import { Tilt } from "@/components/public/tilt";
import { Achievements } from "@/components/sections/achievements";
import { Built } from "@/components/sections/built";
import { Contact } from "@/components/sections/contact";
import { EducationSection } from "@/components/sections/education";
import { QuickFacts } from "@/components/sections/quick-facts";
import { Roles } from "@/components/sections/roles";
import { ShortAnswers } from "@/components/sections/short-answers";
import { Work } from "@/components/sections/work";
import { JsonLd } from "@/components/seo/json-ld";
import { getExperiences, getNotesVisible, getProfile, getPublishedPosts, getPublishedProjects } from "@/lib/content";
import { brand, rssAlternateTypes, defaultOgImages, openGraphBase, sitePhoto, siteUrl } from "@/lib/config";
import { buildInBrief, buildQuickFacts } from "@/lib/facts";
import { fillYears, firstSentence, formatExperienceYears } from "@/lib/format";
import { buildBreadcrumbJsonLd, buildFaqPageJsonLd, buildProfilePageJsonLd } from "@/lib/seo";

// Reads the profile and every About block straight from the database per request.
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const profile = await getProfile();
  const name = profile?.full_name || brand.name;
  const years = formatExperienceYears(profile?.career_start_date ?? null);
  const description = firstSentence(fillYears(profile?.bio ?? "", years)) || brand.subline;
  const title = `${name}, founder of ${profile?.handle || brand.handle}`;

  return {
    title,
    description,
    alternates: { canonical: "/about", types: rssAlternateTypes },
    openGraph: { ...openGraphBase, title, description, type: "profile", url: "/about", images: defaultOgImages },
    twitter: { card: "summary_large_image", title, description, images: defaultOgImages },
  };
}

export default async function AboutPage() {
  const [profile, experiences, projects, posts, showNotes] = await Promise.all([
    getProfile(),
    getExperiences(),
    getPublishedProjects(),
    getPublishedPosts(),
    getNotesVisible(),
  ]);

  const name = profile?.full_name || brand.name;
  const handle = profile?.handle || brand.handle;
  const years = formatExperienceYears(profile?.career_start_date ?? null);
  const bio = fillYears(profile?.bio ?? "", years).trim();
  const paragraphs = bio ? bio.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean) : [];
  const tagline = fillYears(profile?.tagline ?? "", years).trim();
  const title = fillYears(profile?.title || brand.headline, years).trim().replace(/\.+$/, "");
  const resume = profile?.resume_url?.trim() || null;
  const noteCount = showNotes ? posts.length : 0;
  const facts = buildQuickFacts({ profile, projects, noteCount });
  const inBrief = buildInBrief({ siteUrl, profile, projects, experiences, noteCount });

  return (
    <>
      <JsonLd data={buildProfilePageJsonLd(siteUrl)} />
      <JsonLd data={buildBreadcrumbJsonLd(siteUrl, [{ name: "About", path: "/about" }])} />
      {inBrief.length > 0 ? <JsonLd data={buildFaqPageJsonLd(inBrief)} /> : null}

      <div data-band className="on-dark relative overflow-hidden rounded-b-[28px] bg-(--room-green)">
        <div aria-hidden="true" className="room-light absolute inset-0" />
        <Container className="relative pt-[calc(var(--nav)+clamp(44px,4vw,56px))] pb-[clamp(48px,6vw,88px)]">
          <div className="grid items-start gap-x-[clamp(28px,5vw,90px)] gap-y-8 md:grid-cols-[minmax(0,1fr)_clamp(320px,42vw,640px)]">
            <div>
              <h1 className="type-page text-balance">{name}</h1>
              <p className="mt-4 text-[clamp(18px,1.6vw,23px)]">Founder of {handle}. {title}.</p>
              {tagline ? (
                <p className="mt-7 text-[clamp(20px,1.8vw,27px)] leading-[1.35] font-medium tracking-[-0.012em] text-pretty">
                  <Emphasis text={tagline} />
                </p>
              ) : null}
              {paragraphs.length > 0 ? (
                <div className="type-body mt-6 max-w-[64ch] space-y-4 text-pretty">
                  {paragraphs.map((p, i) => (
                    <p key={i}>
                      <Emphasis text={p} />
                    </p>
                  ))}
                </div>
              ) : null}
              <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-4">
                {resume ? (
                  <a
                    href={resume}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="focus-ring press rounded-xl bg-voice px-5 py-3 font-semibold text-ink"
                  >
                    Résumé (PDF)
                  </a>
                ) : null}
                <SocialLinks socials={profile?.socials ?? null} className="gap-5" iconClassName="size-6" />
              </div>
            </div>
            <Tilt degrees={6} className="max-md:-order-1">
              <Image
                src={sitePhoto.src}
                alt={sitePhoto.alt}
                width={sitePhoto.width}
                height={sitePhoto.height}
                preload
                sizes="(min-width: 768px) 42vw, 92vw"
                className="w-full rounded-panel border-[10px] border-voice bg-tint"
              />
            </Tilt>
          </div>
        </Container>
      </div>

      <Built projects={projects} />
      <Work experiences={experiences} variant="full" id="work" />
      <ShortAnswers qas={inBrief} />
      <QuickFacts facts={facts} />
      {/* Side by side from lg; either one alone takes the full width. */}
      <Container className="grid grid-cols-1 lg:grid-cols-2 lg:gap-x-[clamp(48px,6vw,100px)] lg:[&>*:only-child]:col-span-2">
        <Achievements />
        <EducationSection />
      </Container>
      <Roles />
      <Contact email={profile?.email || null} />
    </>
  );
}
