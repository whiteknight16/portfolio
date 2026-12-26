import { Container } from "@/components/public/container";
import { SectionHeading } from "@/components/sections/section-heading";
import { dateRange } from "@/lib/format";
import type { Experience } from "@/lib/types";
import { newestFirst } from "@/lib/work-view";

/**
 * "Where I've worked": jobs, newest first, kept apart from client work.
 * `home` shows each job's first highlight and links to About; `full` (About)
 * shows every highlight. Renders nothing without jobs.
 */
export function Work({
  experiences,
  variant,
  id,
}: {
  experiences: Experience[];
  variant: "home" | "full";
  id?: string;
}) {
  if (experiences.length === 0) return null;
  const home = variant === "home";

  return (
    <section id={id} className="scroll-mt-6 pt-[clamp(72px,9vw,140px)]">
      <Container>
        <SectionHeading
          title="Where I've worked"
          href={home ? "/about#work" : undefined}
          linkLabel={home ? "Full story" : undefined}
        />
        <ol className="grid gap-[clamp(34px,3.6vw,54px)]">
          {newestFirst(experiences).map((job) => (
            <li
              key={job.id}
              className="grid gap-x-[clamp(24px,4vw,70px)] gap-y-1.5 md:grid-cols-[minmax(150px,1fr)_minmax(0,3fr)]"
            >
              <p className="text-[17px] text-muted-foreground md:pt-1.5">
                {dateRange(job.start_date, job.end_date, job.is_current)}
              </p>
              <div>
                <h3 className="type-item text-balance">
                  {job.role}, {job.company}
                </h3>
                {home ? (
                  job.highlights[0] ? (
                    <p className="type-body mt-2 max-w-[62ch] text-pretty">{job.highlights[0]}</p>
                  ) : null
                ) : job.highlights.length > 0 ? (
                  <ul className="type-body mt-3 max-w-[66ch] list-disc space-y-2 pl-5 marker:text-talk">
                    {job.highlights.map((highlight, i) => (
                      <li key={i}>{highlight}</li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
