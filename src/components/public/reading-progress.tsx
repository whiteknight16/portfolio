"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { Container } from "@/components/public/container";
import { StillWave } from "@/components/voice/still-wave";

const BARS = 90;
/** A phone has room for a third of the bars. */
const WAVE = "absolute inset-0 max-md:[&>span:not(:nth-child(3n))]:hidden";

/**
 * The bar above a note: back to all notes, and a wave that fills with colour
 * as the reader scrolls, the way a voice message fills as it plays.
 */
export function ReadingProgress({ seed, showNotes }: { seed: number; showNotes: boolean }) {
  const filled = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const article = document.getElementById("note");
      if (!filled.current || !article) return;
      const end = article.offsetTop + article.offsetHeight - window.innerHeight;
      const read = end <= 0 ? 1 : Math.min(1, Math.max(0, window.scrollY / end));
      filled.current.style.clipPath = `inset(0 ${(1 - read) * 100}% 0 0)`;
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, []);

  return (
    <div className="sticky top-0 z-20 bg-ground">
      <Container className="flex items-center gap-6 py-4">
        <Link
          href={showNotes ? "/notes" : "/"}
          className="focus-ring shrink-0 rounded-sm font-semibold underline underline-offset-4"
        >
          {showNotes ? "All notes" : "Home"}
        </Link>
        <span className="relative block h-7 min-w-0 flex-1 overflow-hidden">
          <StillWave count={BARS} seed={seed} color="#cfcadd" fill className={WAVE} />
          <span ref={filled} className="absolute inset-0" style={{ clipPath: "inset(0 100% 0 0)" }}>
            <StillWave count={BARS} seed={seed} fill className={WAVE} />
          </span>
        </span>
      </Container>
    </div>
  );
}
