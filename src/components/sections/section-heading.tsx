import Link from "next/link";

type SectionHeadingProps = {
  title: string;
  /** Optional line under the title. */
  note?: string;
  href?: string;
  linkLabel?: string;
};

/** A section's title, with an optional line under it and a link beside it. */
export function SectionHeading({ title, note, href, linkLabel }: SectionHeadingProps) {
  return (
    <div className="mb-[clamp(28px,4vw,56px)] flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
      <div>
        <h2 className="type-section text-balance">{title}</h2>
        {note ? <p className="type-body mt-3.5 max-w-[56ch] text-pretty text-muted-foreground">{note}</p> : null}
      </div>
      {href && linkLabel ? (
        <Link href={href} className="focus-ring rounded-sm text-[17px] font-semibold underline underline-offset-4">
          {linkLabel}
        </Link>
      ) : null}
    </div>
  );
}
