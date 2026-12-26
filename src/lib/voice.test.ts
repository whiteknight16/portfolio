import { test } from "node:test";
import assert from "node:assert/strict";
import { captionTimings, restLevel } from "./voice.ts";

test("captionTimings: one start per word, in order, ending after the last word", () => {
  const { starts, total } = captionTimings("I build AI, today.");
  assert.equal(starts.length, 4);
  assert.equal(starts[0], 0);
  assert.ok(starts.every((s, i) => i === 0 || s > starts[i - 1]));
  assert.ok(total > starts[3]);
});

test("captionTimings: pauses longer after a full stop than a comma, and a comma than nothing", () => {
  const gap = (text: string) => captionTimings(text).starts[1];
  assert.ok(gap("word. next") > gap("word, next"));
  assert.ok(gap("word, next") > gap("words next"));
});

test("captionTimings: blank text has no words and no length", () => {
  assert.deepEqual(captionTimings("  "), { words: [], starts: [], total: 0 });
});

test("restLevel: always visible, never loud, and moving", () => {
  for (let i = 0; i < 120; i++) {
    for (const t of [0, 1.7, 40]) {
      const level = restLevel(i, t);
      assert.ok(level >= 0.05 && level <= 0.35, `${i}@${t}: ${level}`);
    }
  }
  assert.notEqual(restLevel(10, 0), restLevel(10, 1));
});
