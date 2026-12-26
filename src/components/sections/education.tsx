import { getEducation } from "@/lib/content";
import { dateRange } from "@/lib/format";
import { SectionHeading } from "@/components/sections/section-heading";

/** About-page education. Self-fetches; renders nothing without entries. No
 * `Container` of its own: the About page sets it beside Achievements. */
export async function EducationSection() {
  const education = await getEducation();
  if (education.length === 0) return null;

  return (
    <section className="pt-[clamp(72px,9vw,140px)]">
      <SectionHeading title="Education" />
      <ol className="grid gap-8">
        {education.map((entry) => (
          <li key={entry.id}>
            <h3 className="text-xl font-semibold tracking-[-0.015em] text-balance">{entry.degree}</h3>
            <p className="type-body mt-1">
              {entry.institution}
              {entry.location ? `, ${entry.location}` : ""}
            </p>
            {entry.start_date ? (
              <p className="mt-1 text-muted-foreground">{dateRange(entry.start_date, entry.end_date, false)}</p>
            ) : null}
            {entry.description ? <p className="type-body mt-2 max-w-[62ch] text-pretty">{entry.description}</p> : null}
          </li>
        ))}
      </ol>
    </section>
  );
}
