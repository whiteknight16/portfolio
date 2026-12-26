import { nowRows } from "@/lib/profile-view";
import type { Profile } from "@/lib/types";

const LABELS = { building: "Building", writing: "Writing", learning: "Learning" };

/** What Harsh is doing at the moment, from the admin. Renders nothing when blank. */
export function NowCard({ profile, updated }: { profile: Profile | null; updated: string | null }) {
  const rows = nowRows(profile);
  if (rows.length === 0) return null;

  return (
    <section aria-labelledby="now-title" className="mt-9 rounded-panel bg-card p-[clamp(24px,2.6vw,38px)]">
      <h2 id="now-title" className="type-item">
        Right now
      </h2>
      <dl className="type-body mt-4 grid gap-3">
        {rows.map(({ key, text }) => (
          <div key={key} className="grid gap-x-6 sm:grid-cols-[100px_minmax(0,1fr)]">
            <dt className="text-muted-foreground">{LABELS[key]}</dt>
            <dd className="text-pretty">{text}</dd>
          </div>
        ))}
      </dl>
      {updated ? <p className="mt-4 text-muted-foreground">Updated {updated}</p> : null}
    </section>
  );
}
