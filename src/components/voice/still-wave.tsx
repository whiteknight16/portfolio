import { cn } from "@/lib/utils";

const COLORS = { quiet: "var(--quiet)", talk: "var(--talk)", peak: "var(--voice)" };

/** Bar heights (0 to 100) for a still wave: the same `seed` always draws the same recording. */
function bars(count: number, seed: number): number[] {
  return Array.from({ length: count }, (_, i) =>
    Math.round(20 + 78 * Math.abs(Math.sin(i * 1.3 + seed) * Math.cos(i * 0.37 + seed * 2))),
  );
}

type StillWaveProps = {
  count: number;
  seed: number;
  /** One flat colour instead of colouring by loudness. */
  color?: string;
  /** Spread the bars over the full width instead of a fixed gap. */
  fill?: boolean;
  className?: string;
};

/** A drawn (not moving) sound wave, for note lengths and reading progress. Decorative. */
export function StillWave({ count, seed, color, fill = false, className }: StillWaveProps) {
  return (
    <span aria-hidden="true" className={cn("flex items-center", fill ? "justify-between" : "gap-1", className)}>
      {bars(count, seed).map((h, i) => (
        <span
          key={i}
          className="w-[3px] shrink-0 rounded-full"
          style={{
            height: `${h}%`,
            background: color ?? (h > 72 ? COLORS.peak : h > 44 ? COLORS.talk : COLORS.quiet),
          }}
        />
      ))}
    </span>
  );
}

/** A number from a slug, so each note gets its own wave. */
export function waveSeed(text: string): number {
  let hash = 0;
  for (const char of text) hash = (hash * 31 + char.charCodeAt(0)) % 997;
  return hash / 10;
}
