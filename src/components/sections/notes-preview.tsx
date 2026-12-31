import Link from "next/link";
import { Container } from "@/components/public/container";
import { NoteRow } from "@/components/public/note-row";
import { SubscribePanel } from "@/components/public/subscribe-form";
import { MiniStage } from "@/components/stage/mini-stage";
import type { Post } from "@/lib/types";

/**
 * Homepage Notes: a 3D picture of what the notes explain, the latest notes,
 * then the subscribe form when the page has no separate Subscribe section.
 * Only rendered when there is a note to show.
 */
export function NotesPreview({ posts, withForm }: { posts: Post[]; withForm: boolean }) {
  return (
    <section id="notes" className="scroll-mt-6 pt-[clamp(72px,9vw,140px)]">
      <Container>
        <div className="on-dark relative overflow-hidden rounded-[28px] bg-(--room-green)">
          <div aria-hidden="true" className="room-light absolute inset-0" />
          {/* On phones the picture stands above the words. */}
          <div className="relative h-88 md:absolute md:inset-0 md:h-auto flat:hidden">
            <MiniStage picture="request" everywhere />
          </div>
          <div className="relative flex flex-col justify-center p-[clamp(24px,4.4vw,72px)] max-md:pt-0 md:min-h-[clamp(480px,46vw,660px)] md:w-[46%] flat:min-h-0 flat:w-auto flat:pt-[clamp(24px,4.4vw,72px)]">
            <h2 className="type-section">Notes</h2>
            <p className="mt-4 max-w-[34ch] text-[clamp(18px,1.6vw,23px)] leading-[1.45] text-pretty">
              How software works underneath, explained from what we build and run.
            </p>
            <p className="mt-7">
              <Link href="/notes" className="press focus-ring inline-block rounded-xl bg-voice px-5 py-3.5 font-semibold text-ink">
                All notes
              </Link>
            </p>
          </div>
        </div>
        <div className="mt-[clamp(20px,3vw,44px)] grid gap-1">
          {posts.map((post) => (
            <NoteRow key={post.id} post={post} />
          ))}
        </div>
        {withForm ? <SubscribePanel title="Subscribe to new notes" source="/" className="mt-10" /> : null}
      </Container>
    </section>
  );
}
