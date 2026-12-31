"use client";

import type { PointerEvent, ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Turns its content a few degrees towards the mouse, like the 3D screens on
 * the homepage (styles: `.tilt` in globals.css). Touch and reduced motion
 * leave it flat.
 */
export function Tilt({ children, className, degrees = 7 }: { children: ReactNode; className?: string; degrees?: number }) {
  const onMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = event.currentTarget;
    const box = el.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    const face = el.firstElementChild as HTMLElement | null;
    if (!face) return;
    face.dataset.live = "";
    face.style.setProperty("--ry", `${(x * degrees * 2).toFixed(2)}deg`);
    face.style.setProperty("--rx", `${(-y * degrees * 2).toFixed(2)}deg`);
  };
  const onLeave = (event: PointerEvent<HTMLDivElement>) => {
    const face = event.currentTarget.firstElementChild as HTMLElement | null;
    if (!face) return;
    delete face.dataset.live;
    face.style.removeProperty("--rx");
    face.style.removeProperty("--ry");
  };
  // The outer box stays still, so the edge can't slip out from under the mouse.
  return (
    <div onPointerMove={onMove} onPointerLeave={onLeave} className={className}>
      <div className={cn("tilt h-full")}>{children}</div>
    </div>
  );
}
