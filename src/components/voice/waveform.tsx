"use client";

import { useEffect, useImperativeHandle, useRef, type Ref } from "react";
import { barJitter, restLevel } from "@/lib/voice";
import { cn } from "@/lib/utils";

export type WaveformHandle = {
  /** Someone says something this loud (0 to 1). */
  speak: (level: number) => void;
  /** Send a question across the wave, towards the speaker. */
  ask: () => void;
};

type WaveformProps = {
  ref?: Ref<WaveformHandle>;
  /** The side the sound comes from. */
  from: "left" | "right";
  className?: string;
};

const BAR = 3;
const HISTORY = 240;
const TICK = 1 / 60;
const QUIET = [195, 187, 217];
const TALK = [90, 75, 140];
const PEAK = "rgb(229 111 53)";
/** Dark blocks (`from="left"`, the contact form) start from a colour that shows on ink. */
const QUIET_ON_INK = [74, 62, 118];
const TALK_ON_INK = [150, 134, 205];

const mix = (a: number[], b: number[], t: number) =>
  `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(" ")})`;

/**
 * The site's one moving part: a sound wave. Speech enters on one side and
 * travels to the other, fading. At rest it swells slowly, so it is never a
 * flat line. It stops drawing off screen, and is a still wave for visitors
 * who prefer reduced motion. Decorative: the words carry the meaning.
 */
export function Waveform({ ref, from, className }: WaveformProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engine = useRef<WaveformHandle | null>(null);

  useImperativeHandle(ref, () => ({
    speak: (level) => engine.current?.speak(level),
    ask: () => engine.current?.ask(),
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const history = new Float32Array(HISTORY);
    const quiet = from === "left" ? QUIET_ON_INK : QUIET;
    const talk = from === "left" ? TALK_ON_INK : TALK;
    let width = 0;
    let height = 0;
    let level = 0;
    let question = -1;
    let clock = 0;
    let carry = 0;
    let last = 0;
    let frame = 0;
    let visible = false;

    const draw = () => {
      const step = width < 700 ? 8 : 10;
      const count = Math.floor(width / step);
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < count; i++) {
        const distance = from === "right" ? count - i : i;
        const heard = history[Math.min(HISTORY - 1, Math.round(distance * 1.3))] * (1 - (0.6 * distance) / count);
        const said = heard * (0.45 + 0.55 * Math.abs(Math.sin(i * 2.7 + clock * 3)));
        const rest = restLevel(i, clock);
        let size = Math.max(said, rest);
        let color: string;
        if (said * 1.7 > 0.86) color = PEAK;
        else color = mix(quiet, talk, Math.min(1, said > rest ? said * 2.55 : rest * 2.6));
        if (question >= 0) {
          const pulse = Math.exp(-((i - question * (count + 6)) ** 2) / 40) * barJitter(i);
          if (pulse > 0.08) {
            size = Math.max(size, pulse * 0.8);
            color = PEAK;
          }
        }
        const h = Math.max(BAR, size * height);
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.roundRect(i * step, (height - h) / 2, BAR, h, BAR / 2);
        ctx.fill();
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      clock += dt;
      carry += dt;
      while (carry > TICK) {
        carry -= TICK;
        level *= 0.93;
        history.copyWithin(1, 0);
        history[0] = level;
        if (question >= 0 && (question += 1 / 30) > 1.05) question = -1;
      }
      draw();
      frame = requestAnimationFrame(tick);
    };

    const start = () => {
      if (frame || !visible || reduced.matches) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };

    const resize = new ResizeObserver(() => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw();
    });
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else stop();
    });
    const onMotionChange = () => {
      stop();
      start();
    };

    resize.observe(canvas);
    seen.observe(canvas);
    reduced.addEventListener("change", onMotionChange);
    engine.current = {
      speak: (next) => {
        level = Math.max(level, Math.min(1, next));
      },
      ask: () => {
        level = 0;
        if (!reduced.matches) question = 0;
      },
    };

    return () => {
      stop();
      resize.disconnect();
      seen.disconnect();
      reduced.removeEventListener("change", onMotionChange);
      engine.current = null;
    };
  }, [from]);

  return <canvas ref={canvasRef} aria-hidden="true" className={cn("block size-full", className)} />;
}
