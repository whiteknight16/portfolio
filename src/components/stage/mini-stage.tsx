"use client";

import { useEffect, useRef } from "react";
import { momentAt, type Moment, type Stop } from "@/lib/show";
import { cn } from "@/lib/utils";

const STOP: Stop[] = [{ kind: "hello", top: 0, height: 1, free: 1, covered: false, room: "#000000" }];
/** Alone in a wide, low band, the website can be larger than beside the homepage's words. */
const LARGE = 1.45;

type Picture = {
  render: (delta: number) => void;
  resize: () => void;
  point: (x: number, y: number) => void;
  dispose: () => void;
};

async function makeWebsite(canvas: HTMLCanvasElement, small: boolean): Promise<Picture> {
  const { StageScene } = await import("./scene");
  const stage = new StageScene(canvas, [], null, small);
  const still = momentAt(STOP, 0, 1);
  const moment: Moment = { ...still, pose: { ...still.pose, size: LARGE } };
  return {
    render: (delta) => stage.render(delta, moment),
    resize: () => stage.resize(),
    point: (x, y) => stage.point(x, y),
    dispose: () => stage.dispose(),
  };
}

async function makeStack(canvas: HTMLCanvasElement, small: boolean): Promise<Picture> {
  const { StackScene } = await import("./stack");
  return StackScene.make(canvas, small);
}

type MiniStageProps = {
  /** The website and its app, or a request travelling through an API's layers. */
  picture?: "website" | "request";
  /** Show it on phones too. Otherwise only where it fits beside the words. */
  everywhere?: boolean;
  className?: string;
};

/**
 * One 3D picture alone, filling the box it is put in. Loaded when it is about
 * to be seen, and drawn only while it is. With no 3D, or a wish for less
 * motion, the box stays plain. Decorative.
 */
export function MiniStage({ picture = "website", everywhere = false, className }: MiniStageProps) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const surface = canvas.current;
    if (!surface) return;
    if (!window.matchMedia("(prefers-reduced-motion: no-preference)").matches) return;
    if (!everywhere && !window.matchMedia("(min-width: 900px) and (min-aspect-ratio: 1/1)").matches) return;
    let cancelled = false;
    let stop = () => {};

    const start = async () => {
      const small = window.matchMedia("(max-width: 820px), (pointer: coarse)").matches;
      // Names are drawn in the site's font.
      await document.fonts.ready;
      if (cancelled) return;
      const stage = await (picture === "request" ? makeStack : makeWebsite)(surface, small);
      if (cancelled) return stage.dispose();
      let frame = 0;
      let last = 0;
      let seen = false;
      const tick = (now: number) => {
        frame = requestAnimationFrame(tick);
        stage.render((now - last) / 1000);
        last = now;
      };
      const run = () => {
        cancelAnimationFrame(frame);
        if (document.hidden || !seen) return;
        last = performance.now();
        frame = requestAnimationFrame(tick);
      };
      const view = new IntersectionObserver(([entry]) => {
        seen = entry.isIntersecting;
        run();
      });
      const resize = new ResizeObserver(() => stage.resize());
      const onPointer = (event: PointerEvent) =>
        stage.point((event.clientX / window.innerWidth) * 2 - 1, (event.clientY / window.innerHeight) * 2 - 1);
      view.observe(surface);
      resize.observe(surface);
      document.addEventListener("visibilitychange", run);
      if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        window.addEventListener("pointermove", onPointer, { passive: true });
      }
      surface.dataset.ready = "";
      stop = () => {
        cancelAnimationFrame(frame);
        view.disconnect();
        resize.disconnect();
        document.removeEventListener("visibilitychange", run);
        window.removeEventListener("pointermove", onPointer);
        stage.dispose();
      };
    };

    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        start().catch(() => {}); // The box is fine without it.
      },
      { rootMargin: "100% 0px" },
    );
    near.observe(surface);

    return () => {
      cancelled = true;
      near.disconnect();
      stop();
    };
  }, [picture, everywhere]);

  return (
    <canvas
      ref={canvas}
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 size-full opacity-0 transition-opacity duration-500 data-ready:opacity-100",
        className,
      )}
    />
  );
}
