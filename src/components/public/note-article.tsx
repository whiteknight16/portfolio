import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/public/container";
import { ContentImage } from "@/components/public/content-image";
import { Prose } from "@/components/public/prose";
import { ReadingProgress } from "@/components/public/reading-progress";
import { SourceCard } from "@/components/public/source-card";
import { SubscribePanel } from "@/components/public/subscribe-form";
import { TagChip } from "@/components/public/tag-chip";
import { waveSeed } from "@/components/voice/still-wave";
import { formatNoteDate } from "@/lib/format";
import { noteUpdatedDate, sourceCard, tldrLines, type NoteAuthor } from "@/lib/note-view";
import type { Post } from "@/lib/types";

export type NoteLink = { slug: string; title: string };

type NoteArticleProps = {
  post: Post;
  author: NoteAuthor;
  /** The next-older note. */
  previous: NoteLink | null;
  /** The next-newer note. */
  next: NoteLink | null;
  /** Whether the site links to the notes list. */
  showNotes: boolean;
};

/**
 * A note page, from plain props. Every optional block (excerpt, tags, source,
 * short version, cover, neighbours) disappears when its field is empty, so a
 * bare note is just its title and body.
 */
export function NoteArticle({ post, author, previous, next, showNotes }: NoteArticleProps) {
  const date = formatNoteDate(post.published_at);
  const updated = noteUpdatedDate(post);
  const excerpt = post.excerpt.trim();
  const tags = post.tags.filter((tag) => tag.trim());
  const source = sourceCard(post);
  const tldr = tldrLines(post.tldr);

  return (
    <>
      <ReadingProgress seed={waveSeed(post.slug)} showNotes={showNotes} />
      <Container as="article" className="pt-[clamp(32px,6vw,88px)]">
        <div id="note" className="mx-auto max-w-190">
          <h1 className="type-page text-balance">{post.title}</h1>
          <p className="mt-6 text-[clamp(18px,1.5vw,21px)] text-muted-foreground">
            {author.name}
            {date && post.published_at ? (
              <>
                , <time dateTime={post.published_at}>{date}</time>
              </>
            ) : null}
            . {post.reading_minutes} minute read.
            {updated ? (
              <>
                {" "}
                Updated <time dateTime={post.updated_at}>{updated}</time>.
              </>
            ) : null}
          </p>
          {excerpt ? <p className="mt-6 text-[clamp(20px,1.7vw,25px)] leading-[1.45] text-pretty">{excerpt}</p> : null}

          {source ? <SourceCard source={source} kind={post.source_kind} /> : null}

          {tldr.length > 0 ? (
            <section aria-labelledby="short-version" className="mt-9 rounded-panel bg-tint p-[clamp(24px,3vw,38px)]">
              <h2 id="short-version" className="type-item">
                The short version
              </h2>
              <ul className="type-body mt-3.5 list-disc space-y-2 pl-5 marker:text-talk">
                {tldr.map((line, i) => (
                  <li key={i}>{line}</li>
                ))}
              </ul>
            </section>
          ) : null}

          {post.cover_image_url ? (
            <ContentImage
              src={post.cover_image_url}
              alt=""
              width={1200}
              height={630}
              sizes="(min-width: 800px) 760px, 100vw"
              className="mt-9 w-full rounded-panel object-cover"
            />
          ) : null}

          <Prose html={post.content} className="mt-10" />

          {tags.length > 0 ? (
            <ul className="mt-10 flex flex-wrap gap-2" aria-label="Tags">
              {tags.map((tag) => (
                <li key={tag}>
                  <TagChip>{tag}</TagChip>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <div className="mx-auto max-w-190">
          <SubscribePanel title="Get the next one" source={`/notes/${post.slug}`} className="mt-14" />

          <div className="mt-10 flex items-center gap-4">
            <span className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-tint">
              {/* Decorative: the name sits beside it. */}
              <Image src={author.avatarUrl} alt="" fill sizes="112px" className="object-cover" />
            </span>
            <p className="text-[17px]">
              Written by <b className="font-semibold">{author.name}</b>
              {author.title ? `, ${author.title}` : ""}.{" "}
              <Link href="/about" className="focus-ring rounded-sm font-semibold underline underline-offset-4">
                More about me
              </Link>
            </p>
          </div>

          {previous || next ? (
            <nav aria-label="More notes" className="mt-10 grid gap-4 sm:grid-cols-2">
              {previous ? <Neighbour note={previous} label="Previous note" rel="prev" /> : null}
              {next ? <Neighbour note={next} label="Next note" rel="next" /> : null}
            </nav>
          ) : null}
        </div>
      </Container>
    </>
  );
}

function Neighbour({ note, label, rel }: { note: NoteLink; label: string; rel: "prev" | "next" }) {
  return (
    <Link
      href={`/notes/${note.slug}`}
      rel={rel}
      className={`focus-ring block rounded-panel bg-card p-6 transition-colors hover:bg-tint ${rel === "next" ? "sm:col-start-2" : ""}`}
    >
      <span className="block text-muted-foreground">{label}</span>
      <span className="mt-1 block text-xl leading-snug font-semibold tracking-[-0.015em]">{note.title}</span>
    </Link>
  );
}
