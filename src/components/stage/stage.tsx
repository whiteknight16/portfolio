"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { clamp, momentAt, reelStopAt, type Stop, type StopKind } from "@/lib/show";
import { connect } from "./bus";
import type { StageProject, StageScene } from "./scene";

type StageProps = {
  projects: StageProject[];
  /** The photo's address, already sized. */
  photo: string;
  children: ReactNode;
};

const all = (root: ParentNode, selector: string) => [...root.querySelectorAll<HTMLElement>(selector)];

/** Reads where every stop is. Marked in the page with `data-stop`, `data-sheet` and `data-words`. */
function measure(root: HTMLElement): { stops: Stop[]; sheets: [number, number][] } {
  const screen = window.innerHeight;
  const page = (el: Element) => {
    const box = el.getBoundingClientRect();
    return { top: box.top + window.scrollY, height: box.height };
  };
  const stops: Stop[] = [];
  const sheets: [number, number][] = [];
  let covered = false;
  for (const el of all(root, "[data-stop], [data-sheet]")) {
    const { top, height } = page(el);
    if (el.dataset.sheet !== undefined) {
      sheets.push([top, top + height]);
      covered = true;
      continue;
    }
    const kind = el.dataset.stop as StopKind;
    // The opening starts at the very top, behind the site's links.
    const start = kind === "hello" ? 0 : top;
    const frame = el.querySelector(".frame");
    const from = frame ? page(frame).top : start;
    stops.push({
      kind,
      top: start,
      height: top + height - start,
      free: clamp(Math.min(...all(el, "[data-words]").map((words) => page(words).top - from)) / screen, 0.2, 1),
      covered,
      first: Number(el.dataset.first ?? 0),
      count: Number(el.dataset.count ?? 1),
      room: getComputedStyle(el).getPropertyValue("--room").trim() || "#10231d",
    });
    covered = false;
  }
  return { stops, sheets };
}

/**
 * The homepage's rooms and everything 3D in them. Sits behind the page and
 * never takes a click. three.js loads after the page has; without it (or
 * WebGL) the page switches to its flat layout, which has the same content.
 */
export function Stage({ projects, photo, children }: StageProps) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const room = useRef<HTMLDivElement>(null);
  const show = useRef({ projects, photo });

  useEffect(() => {
    const page = root.current;
    const surface = canvas.current;
    if (!page || !surface) return;
    const less = window.matchMedia("(prefers-reduced-motion: reduce)");
    let stop = () => {};
    let cancelled = false;

    const start = async () => {
      let stage: StageScene;
      try {
        const { StageScene } = await import("./scene");
        // The name on a project without a picture is drawn in the site's font.
        await document.fonts.ready;
        if (cancelled) return;
        const small = window.matchMedia("(max-width: 820px), (pointer: coarse)").matches;
        stage = new StageScene(surface, show.current.projects, show.current.photo, small);
      } catch {
        if (!cancelled) page.dataset.flat = "";
        return;
      }

      let map = measure(page);
      let scroll = window.scrollY;
      let last = performance.now();
      let frame = 0;
      const parts = all(page, "[data-stop]").map((el) => ({
        fades: all(el, "[data-fade]"),
        steps: all(el, "[data-step]"),
        kind: el.dataset.stop,
        first: Number(el.dataset.first ?? 0),
        marks: all(el, "[data-mark]"),
      }));
      const fade = (el: HTMLElement, amount: number) => {
        el.style.opacity = amount.toFixed(3);
        el.style.pointerEvents = amount < 0.5 ? "none" : "";
      };

      const tick = (now: number) => {
        frame = requestAnimationFrame(tick);
        const ms = now - last;
        last = now;
        // Trails the real scroll a little, which gives things their weight.
        scroll += (window.scrollY - scroll) * (1 - Math.exp(-ms / 110));
        if (Math.abs(window.scrollY - scroll) < 0.1) scroll = window.scrollY;
        const screen = window.innerHeight;
        const y = window.scrollY;
        const end = map.stops.at(-1);
        // Nothing to draw while an opaque part of the page fills the screen.
        if (map.sheets.some(([top, bottom]) => top <= y && bottom >= y + screen) || (end && y >= end.top + end.height)) {
          stage.rest();
          return;
        }
        const moment = momentAt(map.stops, scroll, screen);
        if (room.current) room.current.style.backgroundColor = `rgb(${moment.room.join(" ")})`;
        parts.forEach(({ fades, steps, kind, first, marks }, i) => {
          fades.forEach((el) => fade(el, moment.text[i] ?? 0));
          if (i !== moment.at) return;
          if (kind === "break") {
            steps.forEach((el, n) => fade(el, clamp(1.35 - Math.abs(n - moment.pose.focus) * 3.2)));
          } else if (kind === "reel") {
            const front = moment.pose.front - first;
            steps.forEach((el, n) => fade(el, clamp(1.35 - Math.abs(n - front) * 3.2)));
            marks.forEach((el, n) => {
              if (Math.round(clamp(front, 0, steps.length - 1)) === n) el.setAttribute("aria-current", "true");
              else el.removeAttribute("aria-current");
            });
          }
        });
        stage.render(ms / 1000, moment);
      };

      const run = () => {
        cancelAnimationFrame(frame);
        if (document.hidden) return stage.rest();
        last = performance.now();
        frame = requestAnimationFrame(tick);
      };
      const fit = () => {
        stage.resize();
        map = measure(page);
      };
      fit();
      const resize = new ResizeObserver(fit);
      [page, surface].forEach((el) => resize.observe(el));
      const onPointer = (event: PointerEvent) =>
        stage.point((event.clientX / window.innerWidth) * 2 - 1, (event.clientY / window.innerHeight) * 2 - 1);
      if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        window.addEventListener("pointermove", onPointer, { passive: true });
      }
      document.addEventListener("visibilitychange", run);
      // Tabbing to a link that has faded out brings its words back.
      const onFocus = (event: FocusEvent) => {
        const link = event.target as HTMLElement;
        const words = link.closest<HTMLElement>("[data-step]") ?? link.closest<HTMLElement>("[data-fade]");
        const chapter = link.closest<HTMLElement>(".chapter");
        if (!words || !chapter) return;
        const seen = (el: Element | null) => (el instanceof HTMLElement && el.style.opacity !== "" ? Number(el.style.opacity) : 1);
        if (seen(words) * seen(link.closest("[data-fade]")) > 0.5) return;
        const top = chapter.getBoundingClientRect().top + window.scrollY;
        const step = all(chapter, "[data-step]").indexOf(words);
        const along = chapter.dataset.stop === "reel" && step > 0 ? reelStopAt(step, Number(chapter.dataset.count)) : 0;
        // Past the point where the words are fully back.
        window.scrollTo({ top: top + along * (chapter.offsetHeight - window.innerHeight) + 1, behavior: "instant" });
      };
      page.addEventListener("focusin", onFocus);
      const onLost = (event: Event) => {
        event.preventDefault();
        stop();
        page.dataset.flat = "";
      };
      surface.addEventListener("webglcontextlost", onLost);
      connect({
        speak: (level) => stage.speak(level),
        ask: () => stage.ask(),
        face: (on) => stage.showFace(on),
        play: (id, on) => stage.play(id, on),
      });
      surface.dataset.ready = "";
      run();

      stop = () => {
        stop = () => {};
        cancelAnimationFrame(frame);
        resize.disconnect();
        window.removeEventListener("pointermove", onPointer);
        document.removeEventListener("visibilitychange", run);
        page.removeEventListener("focusin", onFocus);
        surface.removeEventListener("webglcontextlost", onLost);
        connect(null);
        delete surface.dataset.ready;
        for (const el of all(page, "[data-fade], [data-step]")) el.removeAttribute("style");
        stage.dispose();
      };
    };

    const onMotion = () => {
      if (less.matches) stop();
      else void start();
    };
    if (!less.matches) void start();
    less.addEventListener("change", onMotion);
    return () => {
      cancelled = true;
      less.removeEventListener("change", onMotion);
      stop();
    };
  }, []);

  return (
    <div ref={root}>
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 flat:hidden">
        <div ref={room} className="absolute inset-0 bg-(--room-green)" />
        <div className="room-light absolute inset-0" />
        <canvas ref={canvas} className="absolute inset-0 size-full opacity-0 transition-opacity duration-500 data-ready:opacity-100" />
      </div>
      <div className="relative z-10">{children}</div>
    </div>
  );
}
