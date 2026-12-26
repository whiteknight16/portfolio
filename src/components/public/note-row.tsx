import Link from "next/link";
import { StillWave, waveSeed } from "@/components/voice/still-wave";
import { formatNoteDate } from "@/lib/format";
import type { NoteRowData } from "@/lib/note-view";

/** Wave bars per minute of reading, and the most a row has room for. */
const BARS_PER_MINUTE = 4;
const MAX_BARS = 48;

/**
 * One note in a list: title and excerpt, with a wave as long as the read.
 * The whole row links to the note. Safe in client components (the date is
 * formatted in UTC, so it hydrates the same everywhere).
 */
export function NoteRow({ post }: { post: NoteRowData }) {
  const date = formatNoteDate(post.published_at);
  const excerpt = post.excerpt.trim();
  const bars = Math.min(MAX_BARS, Math.max(BARS_PER_MINUTE, post.reading_minutes * BARS_PER_MINUTE));

  return (
    <article className="group relative -mx-4 grid gap-x-[clamp(24px,5vw,90px)] gap-y-4 rounded-panel px-4 py-6.5 transition-colors has-[a:hover]:bg-card sm:-mx-6 sm:px-6 lg:-mx-8 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:items-center lg:px-8">
      <div>
        <h3 className="type-item text-balance">
          <Link
            href={`/notes/${post.slug}`}
            className="outline-none after:absolute after:inset-0 after:rounded-panel focus-visible:after:outline-3 focus-visible:after:outline-talk"
          >
            {post.title}
          </Link>
        </h3>
        {excerpt ? <p className="type-body mt-2 max-w-[56ch] text-pretty">{excerpt}</p> : null}
      </div>
      <div>
        <StillWave count={bars} seed={waveSeed(post.slug)} className="h-10 overflow-hidden" />
        <p className="mt-2 text-muted-foreground">
          {post.reading_minutes} minute read
          {date && post.published_at ? (
            <>
              , <time dateTime={post.published_at}>{date}</time>
            </>
          ) : null}
        </p>
      </div>
    </article>
  );
}
