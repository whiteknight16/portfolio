import type { CSSProperties, ReactNode } from "react";
import { Container } from "@/components/public/container";
import type { StopKind } from "@/lib/show";
import { cn } from "@/lib/utils";

type ChapterProps = {
  stop: StopKind;
  /** A colour variable from globals.css, such as "--room-ink". */
  room: string;
  /** Height in screens; scrolling through it moves the 3D while the words stay. */
  screens: number;
  label?: string;
  id?: string;
  first?: number;
  count?: number;
  className?: string;
  children: ReactNode;
};

/** A part of the homepage with 3D behind it. */
export function Chapter({ stop, room, screens, label, id, first, count, className, children }: ChapterProps) {
  return (
    <section
      id={id}
      aria-label={label}
      data-stop={stop}
      data-first={first}
      data-count={count}
      className={cn("chapter", className)}
      style={{ "--room": `var(${room})`, "--screens": screens } as CSSProperties}
    >
      <div className="frame">
        <Container className="relative h-full flat:h-auto">{children}</Container>
      </div>
    </section>
  );
}
