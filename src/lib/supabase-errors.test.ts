import { test } from "node:test";
import assert from "node:assert/strict";
import { isMissingColumn, isUniqueViolation } from "./supabase-errors.ts";

test("isUniqueViolation recognises Postgres 23505 only", () => {
  assert.equal(isUniqueViolation({ code: "23505" }), true);
  assert.equal(isUniqueViolation({ code: "42501" }), false);
  assert.equal(isUniqueViolation(null), false);
});

test("isMissingColumn: PostgREST and Postgres unknown-column codes only", () => {
  assert.equal(isMissingColumn({ code: "PGRST204" }), true);
  assert.equal(isMissingColumn({ code: "42703" }), true);
  assert.equal(isMissingColumn({ code: "23505" }), false);
  assert.equal(isMissingColumn(null), false);
});
