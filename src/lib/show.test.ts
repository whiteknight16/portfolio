import assert from "node:assert/strict";
import { test } from "node:test";
import { breakSplit, layerAt, mixColors, momentAt, reelFront, reelStopAt, type Stop } from "./show.ts";

const SCREEN = 1000;
const stop = (over: Partial<Stop>): Stop => ({
  kind: "hello", top: 0, height: SCREEN, free: 0.5, covered: false, room: "#000000", ...over,
});
const page = [
  stop({}),
  stop({ kind: "break", top: 1000, height: 4600, room: "#ffffff" }),
  stop({ kind: "reel", top: 5600, height: 2900, first: 0, count: 3 }),
  stop({ kind: "contact", top: 11100, height: 1400, covered: true }),
];

test("a stop holds its place while it is on screen", () => {
  assert.equal(momentAt(page, 0, SCREEN).at, 0);
  assert.equal(momentAt(page, 0, SCREEN).pose.lift, 0);
  const reel = momentAt(page, 5600, SCREEN);
  assert.equal(reel.at, 2);
  assert.equal(reel.pose.screens, 1);
  assert.equal(reel.pose.front, 0);
});

test("the room changes colour between two stops, and the old text goes before the new one comes", () => {
  assert.deepEqual(momentAt(page, 500, SCREEN).room, [128, 128, 128]);
  const middle = momentAt(page, 500, SCREEN).text;
  assert.equal(middle[0], 0);
  assert.equal(middle[1], 0);
  assert.equal(momentAt(page, 1000, SCREEN).text[1], 1);
});

test("movement has no jumps while 3D is visible", () => {
  let last = momentAt(page, 0, SCREEN).pose;
  for (let y = 5; y < 8500; y += 5) {
    const { pose } = momentAt(page, y, SCREEN);
    for (const key of ["lift", "turn", "split", "focus", "wave", "wind", "screens"] as const) {
      assert.ok(Math.abs(pose[key] - last[key]) < 0.12, `${key} jumps at ${y}`);
    }
    last = pose;
  }
});

test("the last stop stays put until the one after an opaque section arrives", () => {
  assert.equal(momentAt(page, 10000, SCREEN).at, 2);
  assert.equal(momentAt(page, 10200, SCREEN).at, 3);
  assert.equal(momentAt(page, 10200, SCREEN).text[3], 1);
});

test("a reel stands still at every project, including a reel of one", () => {
  for (const count of [1, 2, 3, 6]) {
    for (let i = 0; i < count; i++) assert.ok(Math.abs(reelFront(reelStopAt(i, count), count) - i) < 1e-9);
  }
});

test("the website starts whole, comes apart and ends whole", () => {
  assert.equal(breakSplit(0), 0);
  assert.equal(breakSplit(0.5), 1);
  assert.equal(breakSplit(1), 0);
});

test("a page with only an opening works", () => {
  assert.equal(momentAt([page[0]], 400, SCREEN).at, 0);
  assert.deepEqual(mixColors("#000000", "#ff8000", 1), [255, 128, 0]);
});

test("each layer takes its turn in front, and all of them end up in place", () => {
  for (const focus of [0, 1, 2]) {
    assert.deepEqual(layerAt(focus, focus), { slot: 0, away: 0 });
    for (let layer = 0; layer < focus; layer++) assert.equal(layerAt(layer, focus).away, 1);
  }
  for (const layer of [0, 1, 2]) assert.deepEqual(layerAt(layer, 3), { slot: layer, away: 0 });
});
