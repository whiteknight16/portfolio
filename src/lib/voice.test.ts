import { test } from "node:test";
import assert from "node:assert/strict";
import { alignWords, captionTimings, clipLevel, restLevel, type VoiceClip } from "./voice.ts";
import { VOICE_ANSWERS } from "./voice-copy.ts";
import clips from "./voice-clips.json" with { type: "json" };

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

test("alignWords: a contraction heard as two words keeps the rest in step", () => {
  const heard = [["I", 30], ["am", 180], ["Harsh,", 330], ["an", 900], ["AI", 1100]].map(([text, start]) => ({
    text: String(text),
    start: Number(start),
  }));
  assert.deepEqual(alignWords(["I'm", "Harsh,", "an", "AI"], heard, 2000), [30, 330, 900, 1100]);
});

test("alignWords: words nobody heard are spread between their neighbours, never backwards", () => {
  assert.deepEqual(alignWords(["one", "two", "three"], [{ text: "one", start: 0 }, { text: "three", start: 1000 }], 2000), [0, 500, 1000]);
  assert.deepEqual(alignWords(["one", "two"], [{ text: "one", start: 100 }], 1100), [100, 600]);
  assert.deepEqual(alignWords(["one", "two"], [], 900), [0, 450]);
});

test("clipLevel: reads the level at a time, silent outside the clip", () => {
  assert.equal(clipLevel("09", 60), 1);
  assert.equal(clipLevel("09", 10), 0);
  assert.equal(clipLevel("09", 5000), 0);
  assert.equal(clipLevel("09", -1), 0);
});

test("every homepage answer has an up-to-date recording (run scripts/generate-voice.mjs after editing the words)", () => {
  for (const { answer } of VOICE_ANSWERS) {
    const clip = (clips as Record<string, VoiceClip>)[answer];
    assert.ok(clip, `no recording of: ${answer}`);
    assert.equal(clip.starts.length, captionTimings(answer).words.length);
    assert.ok(clip.starts.every((s, i) => i === 0 || s >= clip.starts[i - 1]));
    assert.ok(clip.starts[clip.starts.length - 1] < clip.duration);
  }
});
