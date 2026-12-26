import { Container } from "@/components/public/container";
import { proofCells } from "@/lib/profile-view";
import type { Profile } from "@/lib/types";

/** Years of experience and the admin's highlights, on About. Renders nothing without any. */
export function ProofStrip({ profile }: { profile: Profile | null }) {
  const cells = proofCells(profile);
  if (cells.length === 0) return null;

  return (
    <section aria-label="At a glance" className="pt-[clamp(40px,5vw,72px)]">
      <Container>
        <dl className="grid gap-x-8 gap-y-7 rounded-panel bg-tint p-[clamp(26px,3.4vw,52px)] sm:grid-cols-2 lg:grid-cols-4">
          {cells.map((cell, i) => (
            <div key={i} className="flex flex-col-reverse justify-end">
              <dt className="mt-1.5 text-[17px] leading-snug text-pretty">{cell.label}</dt>
              <dd className="text-[clamp(26px,2.5vw,38px)] leading-[1.1] font-semibold tracking-[-0.028em]">{cell.value}</dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}
