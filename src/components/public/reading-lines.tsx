import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

const MAX = 12;
/** Line lengths, like a paragraph's. The last line of each paragraph is short. */
const WIDTHS = [100, 94, 98, 62, 97, 100, 91, 48];

/**
 * A note's length as lines of text, one for each minute of reading. They write
 * themselves in as the note scrolls into view. Decorative: the row says the
 * length in words.
 */
export function ReadingLines({ minutes, className }: { minutes: number; className?: string }) {
  const count = Math.min(MAX, Math.max(1, Math.round(minutes)));
  return (
    <span aria-hidden="true" className={cn("grid gap-2", className)}>
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          className={cn("write-in h-1.5 rounded-full", i === count - 1 ? "bg-voice" : "bg-talk/55")}
          style={{ width: `${i === count - 1 ? 48 : WIDTHS[i % WIDTHS.length]}%`, "--line": i } as CSSProperties}
        />
      ))}
    </span>
  );
}
