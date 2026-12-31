import { test } from "node:test";
import assert from "node:assert/strict";
import { agencyDescription, buildInBrief, buildQuickFacts } from "./facts.ts";
import type { Experience, Profile, Project } from "./types.ts";

const S = "https://www.k.dev";
const NOW = new Date(2026, 9, 29);
const LI = "https://linkedin.com/in/h";
const GH = "https://github.com/h";

const profile: Profile = {
  id: "1",
  full_name: "Harsh Pandey",
  title: "AI engineer & builder",
  headline: "",
  bio: "",
  avatar_url: null,
  resume_url: null,
  location: "New Delhi, India",
  email: null,
  phone: null,
  socials: { github: GH, linkedin: LI },
  handle: "Knight Developer",
  tagline: "",
  career_start_date: "2025-03-01",
  now: { building: "an AI tutor that teaches *live*" },
  now_updated_at: null,
  highlights: [],
  singleton: true,
  updated_at: "2026-01-01T00:00:00Z",
};

const project = (n: number): Project => ({
  id: `p${n}`,
  title: `Project ${n}`,
  slug: `project-${n}`,
  summary: "",
  content: "",
  cover_image_url: null,
  tags: [],
  links: {},
  label: null,
  featured: false,
  status: "published",
  sort_order: n,
  published_at: null,
  created_at: "2026-01-01T00:00:00Z",
  updated_at: "2026-01-01T00:00:00Z",
});
const projects = [1, 2, 3, 4, 5].map(project);

const job: Experience = {
  id: "e1",
  role: "AI Engineer",
  company: "BerriBot",
  location: null,
  start_date: "2025-03-01",
  end_date: null,
  is_current: true,
  highlights: [],
  tags: [],
  sort_order: 1,
};
const pastJob: Experience = { ...job, id: "e0", company: "EY", is_current: false, end_date: "2024-12-01" };

test("quick facts: every row derived from the data, in order", () => {
  const facts = buildQuickFacts({ profile, projects, noteCount: 3, now: NOW });
  assert.deepEqual(facts, [
    { label: "Name", items: [{ text: "Harsh Pandey" }] },
    { label: "Founder of", items: [{ text: "Knight Developer" }] },
    { label: "Based in", items: [{ text: "New Delhi, India" }] },
    { label: "What I do", items: [{ text: "AI engineer & builder" }] },
    {
      label: "Built",
      items: [1, 2, 3, 4].map((n) => ({ text: `Project ${n}`, href: `/projects/project-${n}` })),
    },
    { label: "Writing", items: [{ text: "Technical notes", href: "/notes" }] },
    {
      label: "Find me",
      items: [
        { text: "GitHub", href: GH },
        { text: "LinkedIn", href: LI },
      ],
    },
  ]);
});

test("quick facts omit rows without data and handle zero or one note", () => {
  const bare = {
    ...profile,
    location: null,
    title: " ",
    career_start_date: null,
    now: {},
    socials: {},
  };
  const facts = buildQuickFacts({ profile: bare, projects: [], noteCount: 0, now: NOW });
  assert.deepEqual(
    facts.map((f) => f.label),
    ["Name", "Founder of"],
  );
});

test("quick facts fall back to the brand name and handle without a profile", () => {
  const facts = buildQuickFacts({ profile: null, projects: [], noteCount: 0, now: NOW });
  assert.deepEqual(
    facts.map((f) => [f.label, f.items[0]?.text]),
    [
      ["Name", "Harsh Pandey"],
      ["Founder of", "Knight Developer"],
    ],
  );
});

/** What search and AI assistants read. */
const plain = (qas: ReturnType<typeof buildInBrief>) => qas.map(({ question, answer }) => ({ question, answer }));

const args = {
  siteUrl: S,
  profile,
  projects,
  experiences: [pastJob, job],
  noteCount: 3,
  now: NOW,
};

test("in brief: the questions and answers, templated from the data", () => {
  assert.deepEqual(plain(buildInBrief(args)), [
    {
      question: "Who is Harsh Pandey?",
      answer:
        "Harsh Pandey is an AI engineer & builder based in New Delhi, India, and the founder of Knight Developer, which builds websites, web applications and AI products for businesses.",
    },
    {
      question: "What is Knight Developer?",
      answer:
        "Knight Developer is a software agency in New Delhi, India. It designs, builds and launches websites, web applications and AI products for businesses. Find it on k.dev.",
    },
    { question: "Who runs Knight Developer?", answer: "Knight Developer was founded and is led by Harsh Pandey." },
    {
      question: "What has Knight Developer built?",
      answer:
        "Its own products include Project 1, Project 2, Project 3 and Project 4. See all projects at https://www.k.dev/projects.",
    },
    {
      question: "Where does Harsh Pandey work?",
      answer: "Alongside Knight Developer, Harsh Pandey works as AI Engineer at BerriBot (since Mar 2025).",
    },
    {
      question: "Can I hire Knight Developer?",
      answer:
        "Yes. Knight Developer takes on contract projects for businesses. It starts with a message at https://www.k.dev/#contact.",
    },
    {
      question: "Is Harsh Pandey open to engineering roles?",
      answer: "Yes. Harsh Pandey is open to engineering roles. Send a message at https://www.k.dev/about#contact with the details.",
    },
    {
      question: "Where does Harsh Pandey write?",
      answer:
        "Harsh Pandey writes notes at https://www.k.dev/notes and shares them on LinkedIn. New notes can be received by email.",
    },
  ]);
});

test("in brief drops what the data doesn't support", () => {
  const qas = buildInBrief({
    ...args,
    profile: { ...profile, location: null, career_start_date: null, socials: {} },
    projects: [],
    experiences: [pastJob],
    noteCount: 0,
  });
  assert.deepEqual(plain(qas), [
    {
      question: "Who is Harsh Pandey?",
      answer:
        "Harsh Pandey is an AI engineer & builder, and the founder of Knight Developer, which builds websites, web applications and AI products for businesses.",
    },
    {
      question: "What is Knight Developer?",
      answer: "Knight Developer is a software agency. It designs, builds and launches websites, web applications and AI products for businesses. Find it on k.dev.",
    },
    { question: "Who runs Knight Developer?", answer: "Knight Developer was founded and is led by Harsh Pandey." },
    {
      question: "Can I hire Knight Developer?",
      answer:
        "Yes. Knight Developer takes on contract projects for businesses. It starts with a message at https://www.k.dev/#contact.",
    },
    {
      question: "Is Harsh Pandey open to engineering roles?",
      answer: "Yes. Harsh Pandey is open to engineering roles. Send a message at https://www.k.dev/about#contact with the details.",
    },
  ]);
});

test("in brief: no 'Who is' without a title; LinkedIn only when set", () => {
  const qas = buildInBrief({ ...args, profile: { ...profile, title: "", socials: { github: GH } } });
  assert.equal(qas[0].question, "What is Knight Developer?");
  assert.equal(
    qas.find((qa) => qa.question.startsWith("Where does Harsh Pandey write"))?.answer,
    "Harsh Pandey writes notes at https://www.k.dev/notes. New notes can be received by email.",
  );
});

test("in brief text never leaks emphasis markers or {years}", () => {
  const qas = buildInBrief({
    ...args,
    profile: { ...profile, title: "*Shipping* engineer, {years} years in", full_name: "Harsh *Pandey*" },
  });
  for (const { question, answer } of qas) {
    for (const text of [question, answer]) {
      assert.ok(!text.includes("*") && !text.includes("{years}"), text);
    }
  }
  assert.match(qas[0].answer, /^Harsh Pandey is a shipping engineer, 1\.5\+ years in based in/);
});

test("in brief: client work is named apart from personal projects", () => {
  const answer = (list: Project[]) =>
    buildInBrief({ ...args, projects: list }).find((qa) => qa.question === "What has Knight Developer built?")?.answer;
  const client: Project = { ...project(9), title: "Quisper.ai", kind: "client" };
  assert.equal(
    answer([client, project(1)]),
    "For clients, Knight Developer has built Quisper.ai. Its own products include Project 1. See all projects at https://www.k.dev/projects.",
  );
  assert.equal(
    answer([client]),
    "For clients, Knight Developer has built Quisper.ai. See all projects at https://www.k.dev/projects.",
  );
});

test("in brief: on the page, projects, profiles, the job and the contact form are links, and no address is spelled out", () => {
  const qas = buildInBrief(args);
  const links = qas.flatMap((qa) => qa.parts.filter((part) => part.href).map((part) => [part.text, part.href]));
  assert.deepEqual(links, [
    ["Harsh Pandey", "/about"],
    ["Project 1", "/projects/project-1"],
    ["Project 2", "/projects/project-2"],
    ["Project 3", "/projects/project-3"],
    ["Project 4", "/projects/project-4"],
    ["See all projects", "/projects"],
    ["AI Engineer at BerriBot", "/about#work"],
    ["a message", "#contact"],
    ["a message", "#contact"],
    ["notes", "/notes"],
    ["LinkedIn", LI],
  ]);
  for (const { parts } of qas) assert.ok(!parts.some((part) => part.text.includes("http")));
});

test("in brief: two roles in a row at a company read as one job", () => {
  const joined = { ...job, id: "j0", role: "Full Stack Engineer", is_current: false, end_date: "2026-06-01", start_date: "2026-03-01" };
  const lead = { ...job, id: "j1", role: "Team Lead", start_date: "2026-06-01" };
  assert.equal(
    buildInBrief({ ...args, experiences: [lead, joined] }).find((qa) => qa.question.includes("work?"))?.answer,
    "Alongside Knight Developer, Harsh Pandey works as Team Lead at BerriBot (since Mar 2026).",
  );
});

test("in brief: the homepage's questions are about the agency only", () => {
  const agency = buildInBrief(args).filter((qa) => qa.about === "agency");
  assert.deepEqual(
    agency.map((qa) => qa.question),
    ["What is Knight Developer?", "Who runs Knight Developer?", "What has Knight Developer built?", "Can I hire Knight Developer?"],
  );
  for (const { answer } of agency) assert.ok(!/BerriBot|engineering roles/.test(answer), answer);
});

test("in brief names the agency's own profiles, not the founder's", () => {
  const instagram = "https://www.instagram.com/knightdeveloper19/";
  const qas = buildInBrief({ ...args, profile: { ...profile, socials: { linkedin: LI, instagram } } });
  assert.match(qas.find((qa) => qa.question === "What is Knight Developer?")?.answer ?? "", /Find it on k\.dev and Instagram\.$/);
});

test("agency description works with and without a profile", () => {
  assert.equal(
    agencyDescription({ ...profile, headline: "We build *software*." }, NOW),
    "Knight Developer is a software agency in New Delhi, India. We build software.",
  );
  assert.match(agencyDescription(null, NOW), /^Knight Developer is a software agency\. We design and build /);
});
