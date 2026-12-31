import { test } from "node:test";
import assert from "node:assert/strict";
import { projectCardData } from "./profile-view.ts";
import type { Project } from "./types.ts";

test("projectCardData keeps only what a project card renders", () => {
  const project: Project = {
    id: "p1",
    title: "Interview Genie",
    slug: "interview-genie",
    summary: "Mock interviews.",
    content: "<p>long case study</p>",
    cover_image_url: "https://cdn.example/c.png",
    tags: ["ai"],
    links: { live: "https://ig.example", repo: "https://github.com/x/y" },
    label: "SaaS",
    featured: true,
    status: "published",
    sort_order: 1,
    published_at: null,
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
  };
  assert.deepEqual(projectCardData(project), {
    id: "p1",
    slug: "interview-genie",
    title: "Interview Genie",
    summary: "Mock interviews.",
    tags: ["ai"],
    cover_image_url: "https://cdn.example/c.png",
  });
});
