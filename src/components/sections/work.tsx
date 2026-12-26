import { Container } from "@/components/public/container";
import { SectionHeading } from "@/components/sections/section-heading";
import { dateRange, monthYear } from "@/lib/format";
import type { Experience } from "@/lib/types";
import { jobs } from "@/lib/work-view";

/**
 * "Where I've worked": jobs, newest first, kept apart from client work.
 * `home` shows each job's first highlight and links to About; `full` (About)
 * shows every highlight. A promotion stays inside its job: one entry with the
 * latest role, and the earlier ones below it on About. Renders nothing without jobs.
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
          {jobs(experiences).map(([job, ...earlier]) => (
            <li
              key={job.id}
              className="grid gap-x-[clamp(24px,4vw,70px)] gap-y-1.5 md:grid-cols-[minmax(150px,1fr)_minmax(0,3fr)]"
            >
              <p className="text-[17px] text-muted-foreground md:pt-1.5">
                {dateRange((earlier.at(-1) ?? job).start_date, job.end_date, job.is_current)}
              </p>
              <div>
                <h3 className="type-item text-balance">
                  {job.role}, {job.company}
                </h3>
                {earlier[0] ? (
                  <p className="mt-1 text-[17px] text-muted-foreground">
                    Promoted from {earlier[0].role} in {monthYear(job.start_date)}
                  </p>
                ) : null}
                {home ? (
                  job.highlights[0] ? (
                    <p className="type-body mt-2 max-w-[62ch] text-pretty">{job.highlights[0]}</p>
                  ) : null
                ) : (
                  <>
                    <Highlights items={job.highlights} />
                    {earlier.map((role) => (
                      <div key={role.id} className="mt-7">
                        <h4 className="text-xl font-semibold text-balance">{role.role}</h4>
                        <p className="mt-1 text-[17px] text-muted-foreground">
                          {dateRange(role.start_date, role.end_date, role.is_current)}
                        </p>
                        <Highlights items={role.highlights} />
                      </div>
                    ))}
                  </>
                )}
              </div>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}

function Highlights({ items }: { items: string[] }) {
  if (items.length === 0) return null;
  return (
    <ul className="type-body mt-3 max-w-[66ch] list-disc space-y-2 pl-5 marker:text-talk">
      {items.map((highlight, i) => (
        <li key={i}>{highlight}</li>
      ))}
    </ul>
  );
}
