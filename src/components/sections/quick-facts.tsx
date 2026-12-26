import Link from "next/link";
import { Container } from "@/components/public/container";
import { SectionHeading } from "@/components/sections/section-heading";
import type { FactItem, QuickFact } from "@/lib/facts";

const LINK =
  "focus-ring rounded-sm underline underline-offset-4";

function FactValue({ item }: { item: FactItem }) {
  if (!item.href) return <>{item.text}</>;
  if (item.href.startsWith("/")) {
    return (
      <Link href={item.href} className={LINK}>
        {item.text}
      </Link>
    );
  }
  return (
    <a href={item.href} target="_blank" rel="noopener noreferrer" className={LINK}>
      {item.text}
    </a>
  );
}

/**
 * About-page "Quick facts" (`#facts`): the profile's key facts as a
 * definition list, two columns from `lg`. Every value comes from
 * `buildQuickFacts`, so nothing here is hand-typed; renders nothing without facts.
 */
export function QuickFacts({ facts }: { facts: QuickFact[] }) {
  if (facts.length === 0) return null;

  return (
    <section id="facts" className="scroll-mt-6 pt-[clamp(72px,9vw,140px)]">
      <Container>
        <SectionHeading title="Quick facts" />
        <dl className="grid gap-x-[clamp(24px,4vw,70px)] gap-y-5 lg:grid-cols-2">
          {facts.map(({ label, items }) => (
            <div key={label} className="grid gap-x-6 sm:grid-cols-[170px_minmax(0,1fr)]">
              <dt className="text-[17px] text-muted-foreground">{label}</dt>
              <dd className="type-body text-pretty wrap-anywhere">
                {items.map((item, i) => (
                  <span key={i}>
                    {i > 0 ? ", " : null}
                    <FactValue item={item} />
                  </span>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}
