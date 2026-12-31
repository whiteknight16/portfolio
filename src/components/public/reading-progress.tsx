"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { Container } from "@/components/public/container";

/** The bar above a note: back to all notes, and a line that fills as the reader scrolls. */
export function ReadingProgress({ showNotes }: { showNotes: boolean }) {
  const filled = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const article = document.getElementById("note");
      if (!filled.current || !article) return;
      const end = article.offsetTop + article.offsetHeight - window.innerHeight;
      const read = end <= 0 ? 1 : Math.min(1, Math.max(0, window.scrollY / end));
      filled.current.style.transform = `scaleX(${read})`;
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
        <span aria-hidden="true" className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-tint">
          <span ref={filled} className="block h-full origin-left bg-talk" style={{ transform: "scaleX(0)" }} />
        </span>
      </Container>
    </div>
  );
}
