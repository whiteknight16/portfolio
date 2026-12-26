"use client";

import { useMemo, useState } from "react";
import { NoteRow } from "@/components/public/note-row";
import { TagFilter } from "@/components/public/tag-filter";
import type { NoteRowData } from "@/lib/note-view";

/** The `/notes` list with a topic filter (shown once there are two tags to choose between). */
export function NotesList({ posts }: { posts: NoteRowData[] }) {
  const [tag, setTag] = useState<string | null>(null);
  const tags = useMemo(() => [...new Set(posts.flatMap((post) => post.tags))], [posts]);
  const shown = tag === null ? posts : posts.filter((post) => post.tags.includes(tag));

  return (
    <div>
      {tags.length > 1 ? <TagFilter tags={tags} value={tag} onChange={setTag} className="mb-6" /> : null}
      <div className="grid gap-1">
        {shown.map((post) => (
          <NoteRow key={post.id} post={post} />
        ))}
      </div>
    </div>
  );
}
