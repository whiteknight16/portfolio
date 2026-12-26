"use client";

import { useEffect, useState } from "react";

/** "replaced": another line was started, or the voice stopped, before this one played. */
type PlayResult = "playing" | "failed" | "replaced";

/** Longest wait for a recording before the captions go on without it. */
const LOAD_MS = 4000;

/**
 * Waits for the first sound. `play()` resolves earlier than that: speakers and
 * Bluetooth headphones can take a second to wake up, and the captions would run ahead.
 */
async function heard(audio: HTMLAudioElement, wanted: () => boolean): Promise<"playing"> {
  while (wanted() && !audio.paused && audio.currentTime === 0) await new Promise((done) => setTimeout(done, 16));
  return "playing";
}

function createClipPlayer() {
  let audio: HTMLAudioElement | null = null;
  let request = 0;

  return {
    /**
     * Plays a recording `pause` ms from now, replacing any other. Call it from a
     * click: browsers only allow sound that a visitor asked for. One element is
     * reused, because Safari gives that permission per element.
     */
    async play(src: string, pause: number): Promise<PlayResult> {
      const mine = ++request;
      audio ??= new Audio();
      audio.pause();
      audio.src = src;
      audio.preload = "auto";
      audio.load();
      if (pause > 0) await new Promise((done) => setTimeout(done, pause));
      if (mine !== request) return "replaced";
      const started = audio.play().then(
        () => heard(audio!, () => mine === request),
        () => "failed" as const,
      );
      const late = new Promise<"failed">((done) => setTimeout(() => done("failed"), LOAD_MS));
      const result = await Promise.race([started, late]);
      if (mine !== request) return "replaced";
      if (result === "failed") audio.pause();
      return result;
    },
    stop() {
      request++;
      audio?.pause();
    },
    /** How far into the recording it is, in ms, or null when nothing is playing. */
    time: () => (audio && !audio.paused && !audio.ended ? audio.currentTime * 1000 : null),
  };
}

/** One recording at a time, stopped when the page is left. */
export function useClipPlayer() {
  const [player] = useState(createClipPlayer);
  useEffect(() => () => player.stop(), [player]);
  return player;
}
