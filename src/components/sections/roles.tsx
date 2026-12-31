import { Container } from "@/components/public/container";
import { SectionHeading } from "@/components/sections/section-heading";

/**
 * Harsh's availability for engineering roles. On About only, so the homepage
 * stays about the agency. The button jumps to the contact form, which reads
 * `data-contact-kind` and preselects "A role".
 */
export function Roles() {
  return (
    <section id="roles" className="scroll-mt-6 pt-[clamp(72px,9vw,140px)]">
      <Container>
        <SectionHeading title="Engineering roles" />
        <div className="flex flex-col items-start rounded-panel bg-(--room-sage) p-[clamp(26px,3.4vw,52px)]">
          <p className="type-body max-w-[62ch] text-pretty">
            I&apos;m also open to engineering roles. I can own a feature from database to screen: Next.js and React, FastAPI
            and Postgres, and real-time voice AI. I lead projects and write code every day.
          </p>
          <a
            href="#contact"
            data-contact-kind="role"
            className="focus-ring press mt-6.5 rounded-xl bg-ink px-5 py-3.5 font-semibold text-ground"
          >
            Discuss a role
          </a>
        </div>
      </Container>
    </section>
  );
}
