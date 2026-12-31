import { test } from "node:test";
import assert from "node:assert/strict";
import { builtPoints, jobs, newestFirst, notesVisible, projectKind, splitProjects } from "./work-view.ts";

const p = (slug: string, extra: object = {}) => ({ slug, featured: false, sort_order: 0, ...extra });

test("projectKind: the stored kind wins", () => {
  assert.equal(projectKind(p("dreamora-trail", { kind: "personal" })), "personal");
  assert.equal(projectKind(p("x", { kind: "client" })), "client");
});

test("projectKind: before migration 0008 the known client slugs are client work", () => {
  for (const slug of ["ivf-assistant", "quisper-ai", "dreamora-trail"]) assert.equal(projectKind(p(slug)), "client");
  assert.equal(projectKind(p("notes-nest")), "personal");
});

test("splitProjects keeps the order inside each group", () => {
  const { client, personal } = splitProjects([p("a"), p("dreamora-trail"), p("b"), p("ivf-assistant")]);
  assert.deepEqual(client.map((x) => x.slug), ["dreamora-trail", "ivf-assistant"]);
  assert.deepEqual(personal.map((x) => x.slug), ["a", "b"]);
});

test("newestFirst: current job first, then latest start, input untouched", () => {
  const jobs = [
    { company: "Ransh", start_date: "2023-11-01", is_current: false },
    { company: "BerriBot", start_date: "2026-03-01", is_current: true },
    { company: "EY", start_date: "2024-07-01", is_current: false },
    { company: "SkillSync", start_date: "2025-03-01", is_current: false },
  ];
  assert.deepEqual(newestFirst(jobs).map((j) => j.company), ["BerriBot", "SkillSync", "EY", "Ransh"]);
  assert.equal(jobs[0].company, "Ransh");
});

test("notesVisible needs the section on and at least one published note", () => {
  assert.equal(notesVisible(["projects", "blog"], 1), true);
  assert.equal(notesVisible(["projects", "blog"], 0), false);
  assert.equal(notesVisible(["projects"], 5), false);
});

test("jobs: roles in a row at one company are one job; coming back after a gap is another", () => {
  const role = (role: string, company: string, start_date: string, end_date: string | null) => ({
    role,
    company,
    start_date,
    end_date,
    is_current: end_date === null,
    highlights: [`${role} work`],
  });
  const lead = role("lead", "Berribot ", "2026-06-01", null);
  const senior = role("senior", "Acme", "2022-01-01", "2023-01-01");
  const intern = role("intern", "Acme", "2020-01-01", "2020-06-30");
  assert.deepEqual(jobs([intern, role("engineer", "Berribot", "2026-03-01", "2026-06-01"), lead, senior]), [
    { ...lead, start_date: "2026-03-01", highlights: ["lead work", "engineer work"] },
    senior,
    intern,
  ]);
  assert.deepEqual(lead.highlights, ["lead work"]);
});

test("builtPoints reads the named list under What we built, and nothing else", () => {
  const study =
    "<h2>The problem</h2><ul><li><strong>No:</strong> not this</li></ul><h2>What we built</h2><p>A site.</p><ul><li><p><strong>Form:</strong> it&#39;s short &amp; saved.</p></li><li>no name</li></ul><h2>The result</h2><ul><li><strong>No:</strong> nor this</li></ul>";
  assert.deepEqual(builtPoints(study), [{ title: "Form", text: "It's short & saved." }]);
  assert.deepEqual(builtPoints("<p>Written another way.</p>"), []);
});
