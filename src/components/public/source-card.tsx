import {
  BookOpen,
  FileText,
  GraduationCap,
  Headphones,
  Link2,
  Play,
  ScrollText,
  type LucideIcon,
} from "lucide-react";
import type { SourceCardView } from "@/lib/note-view";
import type { SourceKind } from "@/lib/types";

const KIND_ICON: Record<SourceKind, LucideIcon> = {
  video: Play,
  podcast: Headphones,
  article: FileText,
  paper: ScrollText,
  course: GraduationCap,
  book: BookOpen,
  other: Link2,
};

/** What a note is about: the video, article or book it was written from. The whole card opens it in a new tab. */
export function SourceCard({ source, kind }: { source: SourceCardView; kind: SourceKind | null }) {
  const Icon = KIND_ICON[kind ?? "other"];

  return (
    <aside className="relative mt-9 flex items-center gap-4 rounded-panel bg-card p-4 transition-colors has-[a:hover]:bg-tint sm:gap-5 sm:p-5">
      <span aria-hidden="true" className="grid size-14 shrink-0 place-items-center rounded-xl bg-ink text-ground">
        <Icon className="size-5.5" fill={kind === "video" ? "currentColor" : "none"} strokeWidth={kind === "video" ? 0 : 1.75} />
      </span>
      <div className="min-w-0">
        <p className="text-muted-foreground">
          {source.label}
          {source.host ? `, ${source.host}` : ""}
        </p>
        <a
          href={source.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${source.action}: ${source.title} (opens in a new tab)`}
          className="mt-0.5 block text-xl leading-snug font-semibold tracking-[-0.015em] wrap-break-word outline-none after:absolute after:inset-0 after:rounded-panel focus-visible:after:outline-3 focus-visible:after:outline-talk"
        >
          {source.title}
        </a>
      </div>
    </aside>
  );
}
