import { test } from "node:test";
import assert from "node:assert/strict";
import { newestFirst, notesVisible, projectKind, splitProjects } from "./work-view.ts";

const p = (slug: string, extra: object = {}) => ({ slug, featured: false, sort_order: 0, ...extra });

test("projectKind: the stored kind wins", () => {
  assert.equal(projectKind(p("rec-mirzapur", { kind: "personal" })), "personal");
  assert.equal(projectKind(p("x", { kind: "client" })), "client");
});

test("projectKind: before migration 0008 the known client slugs are client work", () => {
  for (const slug of ["ivf-assistant", "quisper-ai", "rec-mirzapur"]) assert.equal(projectKind(p(slug)), "client");
  assert.equal(projectKind(p("notes-nest")), "personal");
});

test("splitProjects keeps the order inside each group", () => {
  const { client, personal } = splitProjects([p("a"), p("rec-mirzapur"), p("b"), p("ivf-assistant")]);
  assert.deepEqual(client.map((x) => x.slug), ["rec-mirzapur", "ivf-assistant"]);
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
