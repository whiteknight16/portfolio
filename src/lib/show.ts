/**
 * Pure maths for the 3D homepage: where every object is at a scroll position.
 * The page is a list of "stops" (parts of the page with 3D behind them), read
 * from whatever the admin has switched on, so nothing here assumes an order.
 */

export type StopKind = "hello" | "who" | "break" | "reel" | "contact";

export type Stop = {
  kind: StopKind;
  /** Pixels from the top of the page. */
  top: number;
  height: number;
  /** On tall screens, the share of the screen above the text that is free for 3D. */
  free: number;
  /** An opaque part of the page comes right before this one and hides the change. */
  covered: boolean;
  /** For a reel: the first project's place among all projects, and how many it shows. */
  first?: number;
  count?: number;
  room: string;
};

export type Pose = {
  /** The website: height above its place, turn, tilt, size, how far apart it is. */
  lift: number;
  turn: number;
  tilt: number;
  size: number;
  split: number;
  /** Which layer of the open website is in front: 0 interface, 1 backend, 2 data. At 3 it is whole again. */
  focus: number;
  /** The conversation at the top (1 while the website is there), and how far the data has wound into a spiral. */
  wave: number;
  wind: number;
  /** The photo: 0 is out of sight below, 1 is in place. */
  photo: number;
  /** The project screens: 0 is out of sight, 1 is in place; and which one is in front. */
  screens: number;
  front: number;
  free: number;
};

const POSES: Record<StopKind, Omit<Pose, "free">> = {
  hello: { lift: 0, turn: -0.38, tilt: 0.1, size: 1, split: 0, focus: 0, wave: 1, wind: 0, photo: 0, screens: 0, front: 0 },
  who: { lift: 7, turn: 0.6, tilt: 0.05, size: 1, split: 0, focus: 0, wave: 0, wind: 0, photo: 1, screens: 0, front: 0 },
  break: { lift: 0, turn: -0.42, tilt: 0.12, size: 1, split: 0, focus: 0, wave: 0.35, wind: 0, photo: 0, screens: 0, front: 0 },
  reel: { lift: 7, turn: 0.6, tilt: 0.05, size: 1, split: 0, focus: 3, wave: 0.6, wind: 1, photo: 0, screens: 1, front: 0 },
  contact: { lift: 0, turn: -0.4, tilt: 0.1, size: 1, split: 0, focus: 3, wave: 1, wind: 0, photo: 0, screens: 0, front: 0 },
};

export const clamp = (x: number, low = 0, high = 1) => Math.min(high, Math.max(low, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (x: number) => {
  const t = clamp(x);
  return t * t * t * (t * (t * 6 - 15) + 10);
};

/** Scroll kept before the first project and after the last, in steps. */
const REST = 0.2;

/** Height of a reel, in screens: one to stand in, and a stretch of scrolling per change. */
export const reelScreens = (count: number, step = 0.8) => 1 + (count - 1 + REST * 2) * step;

/** How far through a reel (0 to 1) project `index` stands in front. */
export const reelStopAt = (index: number, count: number) => (index + REST) / (count - 1 + REST * 2);

/** Which project is in front at progress `q`. Each one stays put before giving way to the next. */
export function reelFront(q: number, count: number): number {
  const raw = clamp(q * (count - 1 + REST * 2) - REST, 0, count - 1);
  const whole = Math.min(Math.floor(raw), Math.max(0, count - 2));
  return whole + smooth((raw - whole - 0.2) / 0.6);
}

/** How far apart the website is at progress `q` through its chapter: open for nearly all of it. */
export const breakSplit = (q: number) => smooth(q / 0.1) * (1 - smooth((q - 0.88) / 0.11));
/** How the open website turns for each layer, so the one in front can be read. */
const TURNS = [-0.34, 0.26, -0.28, -0.42];
export function breakTurn(focus: number): number {
  const at = Math.min(2, Math.floor(focus));
  return lerp(TURNS[at], TURNS[at + 1], focus - at);
}

/** Where a layer of the open website is: `slot` places back from the front, and how far it has left, upwards. */
export function layerAt(layer: number, focus: number): { slot: number; away: number } {
  if (focus <= 2) return { slot: Math.max(0, layer - focus), away: clamp(focus - layer) };
  // The layers that left come back one after the other, the backend first.
  const back = focus - 2;
  const away = layer === 2 ? 0 : 1 - smooth(layer === 1 ? back / 0.65 : (back - 0.35) / 0.65);
  return { slot: layer * back, away };
}

function hold(stop: Stop, q: number): Pose {
  const pose: Pose = { ...POSES[stop.kind], free: stop.free };
  if (stop.kind === "reel") pose.front = (stop.first ?? 0) + reelFront(q, stop.count ?? 1);
  if (stop.kind === "break") {
    pose.split = breakSplit(q);
    // The first layer keeps its place while the website opens.
    pose.focus = reelFront((q - 0.08) / 0.92, 4);
    pose.turn = lerp(-0.42, breakTurn(pose.focus), pose.split);
    pose.tilt = lerp(0.12, 0.19, pose.split);
  }
  return pose;
}

/** "#rrggbb" colours mixed, as numbers from 0 to 255. */
export function mixColors(a: string, b: string, t: number): [number, number, number] {
  const part = (hex: string, i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  return [0, 1, 2].map((i) => Math.round(lerp(part(a, i), part(b, i), t))) as [number, number, number];
}

export type Moment = {
  pose: Pose;
  room: [number, number, number];
  /** The stop in view, and how far through it the page is. */
  at: number;
  progress: number;
  /** How visible each stop's text is. */
  text: number[];
  /** Pixels the current stop has scrolled past its own top, for 3D that belongs to the page. */
  drift: number;
};

/** Everything about the 3D at `scroll` pixels, on a screen `screen` pixels tall. */
export function momentAt(stops: Stop[], scroll: number, screen: number): Moment {
  let at: number = 0;
  stops.forEach((stop, i) => {
    if (i > 0 && scroll > stop.top - screen) at = i;
  });
  const stop = stops[at];
  const room = stop.height - screen;
  const progress = room > 0 ? clamp((scroll - stop.top) / room) : scroll > stop.top ? 1 : 0;
  const text = stops.map((_, i): number => (i === at ? 1 : 0));
  const drifts = stop.kind === "hello" || stop.kind === "contact";
  const drift = drifts ? clamp(scroll - stop.top, 0, Math.max(0, room)) : 0;
  let pose = hold(stop, progress);

  if (at === 0 || scroll >= stop.top) {
    return { pose, room: mixColors(stop.room, stop.room, 0), at, progress, text, drift };
  }

  const before = stops[at - 1];
  const t = clamp(1 - (stop.top - scroll) / screen);
  if (stop.covered) {
    // Nobody saw the last stop leave, so this one only has to settle into place.
    pose = { ...pose, lift: pose.lift + (1 - smooth(t)) * 1.6, turn: pose.turn - (1 - smooth(t)) * 0.9 };
    return { pose, room: mixColors(stop.room, stop.room, 0), at, progress, text, drift };
  }
  const from = hold(before, 1);
  const eased = smooth(t);
  for (const key of Object.keys(pose) as (keyof Pose)[]) pose[key] = lerp(from[key], pose[key], eased);
  // Screens keep their place in the spiral while they come and go.
  if (stop.kind === "reel" && before.kind !== "reel") pose.front = hold(stop, 0).front - (1 - eased) * 0.8;
  if (before.kind === "reel" && stop.kind !== "reel") pose.front = from.front + eased * 0.8;
  text[at] = clamp((t - 0.55) / 0.35);
  text[at - 1] = clamp(1 - t / 0.35);
  // The last stop's 3D keeps the distance it had scrolled, and loses it as it leaves.
  const left = before.kind === "hello" || before.kind === "contact" ? Math.max(0, before.height - screen) : 0;
  return { pose, room: mixColors(before.room, stop.room, eased), at, progress, text, drift: left * (1 - eased) };
}
