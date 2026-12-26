import { Container } from "@/components/public/container";
import { NoteRow } from "@/components/public/note-row";
import { SubscribePanel } from "@/components/public/subscribe-form";
import { SectionHeading } from "@/components/sections/section-heading";
import type { Post } from "@/lib/types";

/**
 * Homepage Notes: the latest notes, then the subscribe form when the page has
 * no separate Subscribe section. Only rendered when there is a note to show.
 */
export function NotesPreview({ posts, withForm }: { posts: Post[]; withForm: boolean }) {
  return (
    <section id="notes" className="scroll-mt-6 pt-[clamp(72px,9vw,140px)]">
      <Container>
        <SectionHeading title="Notes" note="A longer wave is a longer read." href="/notes" linkLabel="All notes" />
        <div className="grid gap-1">
          {posts.map((post) => (
            <NoteRow key={post.id} post={post} />
          ))}
        </div>
        {withForm ? <SubscribePanel title="Get the next note" source="/" className="mt-10" /> : null}
      </Container>
    </section>
  );
}
