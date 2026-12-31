import { test } from "node:test";
import assert from "node:assert/strict";
import {
  buildBlogPostingJsonLd,
  buildBreadcrumbJsonLd,
  buildFaqPageJsonLd,
  buildLlmsFullTxt,
  buildLlmsTxt,
  buildOrganizationJsonLd,
  buildPersonJsonLd,
  buildProfilePageJsonLd,
  buildProjectJsonLd,
  buildRssXml,
  buildWebsiteJsonLd,
} from "./seo.ts";
import type { Experience, Post, Profile, Project } from "./types.ts";

const S = "https://k.dev";
const I = S + "/og.png";
const L = "https://linkedin.com/in/harsh";
const Y = "https://youtube.com/@harsh";

const p: Profile = {
  id: "1",
  full_name: "Harsh Pandey",
  title: "AI engineer",
  headline: "I build *AI* that works, {years} years in",
  bio: "Bio with {years} years.",
  avatar_url: "/me.png",
  resume_url: null,
  location: null,
  email: null,
  phone: null,
  socials: { github: "https://github.com/h" },
  handle: "Knight Developer",
  tagline: "t",
  career_start_date: "2025-01-01",
  now: {},
  now_updated_at: null,
  highlights: [],
  singleton: true,
  updated_at: "2026-01-01T00:00:00Z",
};

const post: Post = {
  id: "p1",
  title: "Hello",
  slug: "hello",
  excerpt: "An excerpt",
  content: "<p>hi</p>",
  cover_image_url: "https://k.dev/c.png",
  tags: ["ai", "voice"],
  source_title: "Src",
  source_url: null,
  source_kind: null,
  tldr: ["a"],
  status: "published",
  reading_minutes: 1,
  published_at: "2026-02-01T00:00:00Z",
  created_at: "2026-02-01T00:00:00Z",
  updated_at: "2026-02-02T00:00:00Z",
};
const bare: Post = {
  ...post,
  excerpt: "",
  tags: [],
  source_title: null,
  source_url: null,
  source_kind: null,
  tldr: [],
  cover_image_url: null,
};

test("person JSON-LD carries socials and both workplaces, and never the agency's name as his own", () => {
  const ld = buildPersonJsonLd({ siteUrl: "https://k.dev", profile: { ...p, socials: { linkedin: L, youtube: Y } }, skills: ["LiveKit"], currentCompany: "BerriBot", school: "REC Sonbhadra" });
  assert.equal(ld.name, "Harsh Pandey");
  assert.equal(ld.url, "https://k.dev/about");
  assert.equal("alternateName" in ld, false);
  assert.ok((ld.sameAs as string[]).includes(Y));
  assert.deepEqual(ld.worksFor, [{ "@id": "https://k.dev/#organization" }, { "@type": "Organization", name: "BerriBot" }]);
  assert.deepEqual(ld.knowsAbout, ["LiveKit"]);
});
test("person JSON-LD without a job or school names only the agency", () => {
  const ld = buildPersonJsonLd({ siteUrl: "https://k.dev", profile: p, skills: [], currentCompany: null, school: null });
  assert.deepEqual(ld.worksFor, [{ "@id": "https://k.dev/#organization" }]); assert.equal("alumniOf" in ld, false);
});
test("organization JSON-LD is Knight Developer, founded by the person, with only its own profiles", () => {
  const own = "https://www.instagram.com/knightdeveloper19/";
  const profile = { ...p, headline: "We build software.", location: "Delhi, India", socials: { linkedin: L, instagram: own } };
  const ld = buildOrganizationJsonLd(S, profile);
  assert.equal(ld["@type"], "Organization");
  assert.equal(ld.name, "Knight Developer");
  assert.equal(ld.description, "Knight Developer is a software agency in Delhi, India. We build software.");
  assert.deepEqual(ld.founder, { "@id": "https://k.dev/#person" });
  assert.deepEqual(ld.sameAs, [own]);
  const person = buildPersonJsonLd({ siteUrl: S, profile, skills: [], currentCompany: null, school: null });
  assert.deepEqual(person.sameAs, [L]);
});
test("organization JSON-LD still names the agency without a profile", () => {
  const ld = buildOrganizationJsonLd(S, null);
  assert.equal(ld.name, "Knight Developer");
  assert.equal("sameAs" in ld, false);
});
test("website JSON-LD gives Google the site name, published by the agency", () => {
  const ld = buildWebsiteJsonLd("https://www.k.dev", "Knight Developer");
  assert.equal(ld.name, "Knight Developer");
  assert.deepEqual(ld.alternateName, ["knightdeveloper", "k.dev"]);
  assert.deepEqual(ld.publisher, { "@id": "https://www.k.dev/#organization" });
});
test("blog posting is written by the person and published by the agency", () => {
  const ld = buildBlogPostingJsonLd({ siteUrl: S, post, imageUrl: I });
  assert.deepEqual(ld.author, { "@id": "https://k.dev/#person" });
  assert.deepEqual(ld.publisher, { "@id": "https://k.dev/#organization" });
});
test("blog posting links its source only when set", () => {
  assert.equal(buildBlogPostingJsonLd({ siteUrl: S, post: { ...post, source_url: "https://youtu.be/x" }, imageUrl: I }).isBasedOn, "https://youtu.be/x");
  assert.equal("isBasedOn" in buildBlogPostingJsonLd({ siteUrl: S, post: bare, imageUrl: I }), false);
});
test("rss escapes titles and wraps content safely", () => {
  const xml = buildRssXml({ siteUrl: S, title: "Notes", description: "d", posts: [{ ...post, title: "A & B", content: "<p>x]]>y</p>" }] });
  assert.match(xml, /<title>A &amp; B<\/title>/);
  assert.match(xml, /<link>https:\/\/k\.dev\/notes\/hello<\/link>/);
  assert.ok(!xml.includes("x]]>y"));
});
test("rss with no posts is still a valid channel", () => {
  assert.match(buildRssXml({ siteUrl: S, title: "Notes", description: "d", posts: [] }), /<channel>[\s\S]*<\/channel>/);
});
test("llms.txt leads with the agency, then its founder, and lists notes", () => {
  const txt = buildLlmsTxt({ siteUrl: S, profile: p, years: "1.5+", posts: [post], projects: [] });
  assert.ok(txt.startsWith("# Knight Developer\n\n> Knight Developer is a software agency."));
  assert.ok(txt.includes("## Founder: Harsh Pandey\n"));
  assert.ok(txt.includes(`- [${post.title}](https://k.dev/notes/${post.slug})`));
  assert.ok(!txt.includes("{years}"));
});
test("llms.txt leaves out what goes out of date", () => {
  const txt = buildLlmsTxt({ siteUrl: S, profile: { ...p, now: { building: "an AI tutor" } }, years: null, posts: [], projects: [] });
  assert.ok(!txt.includes("an AI tutor"));
});
test("profile page JSON-LD lives on /about and points at the person", () => {
  const ld = buildProfilePageJsonLd(S);
  assert.equal(ld.url, "https://k.dev/about");
  assert.equal(ld["@id"], "https://k.dev/about#profilepage");
  assert.deepEqual(ld.mainEntity, { "@id": "https://k.dev/#person" });
});
test("profile text never leaks emphasis markers or {years}", () => {
  const ld = buildPersonJsonLd({ siteUrl: S, profile: { ...p, title: "*AI* engineer {years}" }, skills: [], currentCompany: null, school: null });
  for (const v of [ld.description, ld.jobTitle]) {
    assert.ok(!String(v).includes("*") && !String(v).includes("{years}"));
  }
  const txt = buildLlmsTxt({ siteUrl: S, profile: { ...p, now: { building: "*x* {years}" } }, years: null, posts: [], projects: [] });
  assert.ok(!txt.includes("*") && !txt.includes("{years}"));
});

test("breadcrumbs start at Home and use absolute URLs", () => {
  assert.deepEqual(
    buildBreadcrumbJsonLd(S, [
      { name: "Notes", path: "/notes" },
      { name: "Hello", path: "/notes/hello" },
    ]),
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://k.dev/" },
        { "@type": "ListItem", position: 2, name: "Notes", item: "https://k.dev/notes" },
        { "@type": "ListItem", position: 3, name: "Hello", item: "https://k.dev/notes/hello" },
      ],
    },
  );
});
test("breadcrumbs for a top-level page are Home › page", () => {
  const ld = buildBreadcrumbJsonLd(S, [{ name: "About", path: "/about" }]);
  assert.deepEqual(
    (ld.itemListElement as { name: string }[]).map((i) => i.name),
    ["Home", "About"],
  );
});

const project: Project = {
  id: "pr1",
  kind: "personal",
  title: "IVF Assistant",
  slug: "ivf-assistant",
  summary: "A live copilot.",
  content: "<p>x</p>",
  cover_image_url: null,
  tags: ["voice", "ai"],
  links: { live: "https://ivf.example", repo: "https://github.com/h/ivf" },
  label: null,
  featured: true,
  status: "published",
  sort_order: 1,
  published_at: "2026-01-01T00:00:00Z",
  created_at: "2026-01-01T00:00:00Z",
  updated_at: "2026-03-01T00:00:00Z",
};

test("project JSON-LD is a web SoftwareApplication by the agency", () => {
  assert.deepEqual(buildProjectJsonLd({ siteUrl: S, project, imageUrl: I }), {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "IVF Assistant",
    description: "A live copilot.",
    url: "https://k.dev/projects/ivf-assistant",
    applicationCategory: "WebApplication",
    operatingSystem: "Web",
    author: { "@id": "https://k.dev/#organization" },
    creator: { "@id": "https://k.dev/#organization" },
    keywords: "voice, ai",
    image: I,
    sameAs: ["https://ivf.example", "https://github.com/h/ivf"],
    dateModified: "2026-03-01T00:00:00Z",
  });
});
test("project JSON-LD lists the agency as a contributor on client work, never the author", () => {
  const ld = buildProjectJsonLd({ siteUrl: S, project: { ...project, kind: "client" }, imageUrl: I });
  assert.deepEqual(ld.contributor, { "@id": "https://k.dev/#organization" });
  assert.equal("author" in ld || "creator" in ld, false);
});
test("llms.txt drops the Notes page while Notes is hidden", () => {
  const base = { siteUrl: S, profile: p, years: null, posts: [], projects: [] };
  assert.ok(buildLlmsTxt(base).includes("](https://k.dev/notes)"));
  assert.ok(!buildLlmsTxt({ ...base, showNotes: false }).includes("](https://k.dev/notes)"));
});
test("project JSON-LD leaves out empty description, keywords and links", () => {
  const ld = buildProjectJsonLd({
    siteUrl: S,
    project: { ...project, summary: " ", tags: [], links: { live: "javascript:alert(1)" } },
    imageUrl: I,
  });
  for (const key of ["description", "keywords", "sameAs"]) assert.equal(key in ld, false, key);
});

test("llms.txt points to the full-text version", () => {
  const txt = buildLlmsTxt({ siteUrl: S, profile: p, years: null, posts: [], projects: [] });
  assert.ok(txt.includes("](https://k.dev/llms-full.txt)"));
});

test("FAQPage JSON-LD carries each question with its accepted answer", () => {
  assert.deepEqual(buildFaqPageJsonLd([{ question: "Who?", answer: "Him." }]), {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      { "@type": "Question", name: "Who?", acceptedAnswer: { "@type": "Answer", text: "Him." } },
    ],
  });
});

const job: Experience = {
  id: "e1",
  role: "AI Engineer",
  company: "BerriBot",
  location: "Remote",
  start_date: "2025-03-01",
  end_date: null,
  is_current: true,
  highlights: ["Built the *live* interviewer"],
  tags: [],
  sort_order: 1,
};

test("llms-full.txt: llms.txt plus facts, Q&A, work, full projects and full notes", () => {
  const txt = buildLlmsFullTxt({
    siteUrl: S,
    profile: p,
    years: "1.5+",
    posts: [
      {
        ...post,
        source_url: "https://youtu.be/x",
        source_kind: "video",
        updated_at: "2026-02-10T00:00:00Z",
        content: '<h2>Why</h2><p>Because <a href="https://x.dev">this</a> &amp; that.</p><ul><li><p>one</p></li></ul>',
      },
    ],
    projects: [{ ...project, content: "<h2>How</h2><p>Voice <code>LiveKit</code> agents.</p>" }],
    experiences: [job],
    facts: [
      { label: "Name", items: [{ text: "Harsh Pandey" }] },
      { label: "Built", items: [{ text: "IVF Assistant", href: "/projects/ivf-assistant" }] },
    ],
    inBrief: [{ question: "Who is Harsh Pandey?", answer: "Harsh Pandey is an AI engineer." }],
  });
  const head = buildLlmsTxt({ siteUrl: S, profile: p, years: "1.5+", posts: [post], projects: [project] });
  assert.ok(txt.startsWith(head.trimEnd() + "\n\n"));
  for (const expected of [
    "## Quick facts\n- Name: Harsh Pandey\n- Built: [IVF Assistant](https://k.dev/projects/ivf-assistant)",
    "## In brief\n\n### Who is Harsh Pandey?\nHarsh Pandey is an AI engineer.",
    "### AI Engineer · BerriBot\nMar 2025 – Present · Remote\n- Built the live interviewer",
    "### IVF Assistant\nURL: https://k.dev/projects/ivf-assistant\nTags: voice, ai\nLive site: https://ivf.example\nSource code: https://github.com/h/ivf\n\nA live copilot.\n\n#### How\n\nVoice `LiveKit` agents.",
    "### Hello\nURL: https://k.dev/notes/hello\nPublished: Feb 1, 2026 · Updated: Feb 10, 2026\nTags: ai, voice\nSource (video): [Src](https://youtu.be/x)",
    "The short version:\n- a",
    "#### Why\n\nBecause [this](https://x.dev) & that.\n\n- one",
  ]) {
    assert.ok(txt.includes(expected), `missing:\n${expected}\n---\n${txt}`);
  }
  assert.ok(!txt.includes("{years}"));
});

test("llms-full.txt leaves out empty sections", () => {
  const txt = buildLlmsFullTxt({
    siteUrl: S,
    profile: null,
    years: null,
    posts: [],
    projects: [],
    experiences: [],
    facts: [],
    inBrief: [],
  });
  for (const heading of ["## Quick facts", "## In brief", "## Work", "## Projects in full", "## Notes in full"]) {
    assert.ok(!txt.includes(heading), heading);
  }
  assert.ok(txt.endsWith("\n") && !txt.endsWith("\n\n"));
});
