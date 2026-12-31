import { Container } from "@/components/public/container";
import { FactValue } from "@/components/public/fact-value";
import { SectionHeading } from "@/components/sections/section-heading";
import type { LinkedQA } from "@/lib/facts";

/**
 * "The short answers": plain questions and answers from
 * `buildInBrief`, shared by the homepage (the agency) and About (Harsh too) so they never disagree.
 * Written for people skimming, and for search and AI assistants to quote.
 */
export function ShortAnswers({ qas }: { qas: LinkedQA[] }) {
  if (qas.length === 0) return null;

  return (
    <section id="in-brief" className="scroll-mt-6 pt-[clamp(72px,9vw,140px)]">
      <Container>
        <SectionHeading title="Questions and answers" />
        <dl className="grid gap-[clamp(26px,3vw,44px)]">
          {qas.map(({ question, parts }) => (
            <div
              key={question}
              className="grid gap-x-[clamp(24px,4vw,70px)] gap-y-2 md:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]"
            >
              <dt className="text-[clamp(20px,1.5vw,24px)] leading-[1.25] font-semibold tracking-[-0.015em]">{question}</dt>
              <dd className="max-w-[62ch] text-[clamp(18px,1.4vw,21px)] leading-[1.5] text-pretty wrap-anywhere">
                {parts.map((part, i) => (
                  <FactValue key={i} item={part} />
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}
