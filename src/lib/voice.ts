/** Pure timing and level maths for the talking homepage (captions and waveform). */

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
