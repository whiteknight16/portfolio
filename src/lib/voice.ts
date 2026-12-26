/** Pure timing and level maths for the talking homepage (captions, waveform and recorded voice). */

const WORD_MS = 120;
const CHAR_MS = 24;
const SENTENCE_PAUSE_MS = 420;
const COMMA_PAUSE_MS = 180;

export type CaptionTimings = { words: string[]; starts: number[]; total: number };

/** When each word of a caption is "spoken", in ms from the start, and when the caption ends. */
export function captionTimings(text: string): CaptionTimings {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const starts: number[] = [];
  let at = 0;
  for (const word of words) {
    starts.push(at);
    at += WORD_MS + word.length * CHAR_MS;
    if (/[.:?!]$/.test(word)) at += SENTENCE_PAUSE_MS;
    else if (/,$/.test(word)) at += COMMA_PAUSE_MS;
  }
  return { words, starts, total: at };
}

/** How loud a word sounds, 0 to 1: longer words are louder. */
export const wordLevel = (word: string) => Math.min(1, 0.55 + word.length * 0.05);

/** Height (0 to 1) of waveform bar `i` at `t` seconds while nobody is talking: a slow swell, never flat. */
export function restLevel(i: number, t: number): number {
  const swell = Math.abs(Math.sin(i * 0.19 - t * 0.55) * Math.cos(i * 0.071 + t * 0.23));
  return 0.05 + 0.3 * swell * barJitter(i);
}

/** Fixed per-bar variation, so neighbouring bars differ like a real recording. */
export const barJitter = (i: number) => 0.55 + 0.45 * Math.abs(Math.sin(i * 2.7));

/** A recorded line: made by `scripts/generate-voice.mjs`, listed in `voice-clips.json` by its text. */
export type VoiceClip = {
  src: string;
  /** When each caption word is said, in ms. One per word of `captionTimings(text).words`. */
  starts: number[];
  duration: number;
  /** Loudness, one digit (0 to 9) per `LEVEL_MS`. */
  levels: string;
};

export const LEVEL_MS = 50;

/** How loud a clip is `ms` into it, 0 to 1. Silent outside the clip. */
export function clipLevel(levels: string, ms: number): number {
  const digit = levels[Math.floor(ms / LEVEL_MS)];
  return digit === undefined ? 0 : Number(digit) / 9;
}

const bare = (word: string) => word.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
const sameWord = (a: string, b: string) => a !== "" && b !== "" && (a === b || a.startsWith(b) || b.startsWith(a));

/**
 * Start times for caption words from the words a speech recogniser heard, which
 * may differ ("I'm" is heard as "I am"). Matches the two in order; a caption
 * word nobody heard is spread evenly between its neighbours.
 */
export function alignWords(words: string[], heard: { text: string; start: number }[], duration: number): number[] {
  const a = words.map(bare);
  const b = heard.map((h) => bare(h.text));
  // Longest common subsequence, from the end.
  const best = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      best[i][j] = Math.max(best[i + 1][j], best[i][j + 1], sameWord(a[i], b[j]) ? 1 + best[i + 1][j + 1] : 0);
    }
  }
  const starts: (number | null)[] = a.map(() => null);
  for (let i = 0, j = 0; i < a.length && j < b.length; ) {
    if (sameWord(a[i], b[j]) && best[i][j] === 1 + best[i + 1][j + 1]) starts[i++] = heard[j++].start;
    else if (best[i + 1][j] >= best[i][j + 1]) i++;
    else j++;
  }
  let previous = 0;
  return starts.map((start, i) => {
    if (start === null) {
      const next = starts.findIndex((s, k) => k > i && s !== null);
      const end = next === -1 ? duration : (starts[next] as number);
      const gap = (next === -1 ? starts.length : next) - i + 1;
      start = i === 0 ? 0 : previous + (end - previous) / gap;
    }
    previous = Math.max(previous, start);
    return Math.round(previous);
  });
}
