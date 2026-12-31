import { Container } from "@/components/public/container";
import { SectionHeading } from "@/components/sections/section-heading";
import { Tilt } from "@/components/public/tilt";
import type { ContactKind } from "@/lib/types";
import { cn } from "@/lib/utils";

const WAYS: { kind: ContactKind; title: string; text: string; action: string }[] = [
  {
    kind: "project",
    title: "Contract projects",
    text: "A website, a web application with its own admin panel, or an AI system for your team. One team stays with you from the first call to the handover, and your staff can run it afterwards.",
    action: "Discuss a project",
  },
  {
    kind: "role",
    title: "Engineering roles for Harsh",
    text: "An engineer who can own a feature from database to screen: Next.js and React, FastAPI and Postgres, and real-time voice AI. I lead projects and write code every day.",
    action: "Discuss a role",
  },
];

/**
 * The two reasons people come here: a contract project or a job. Each button
 * jumps to the contact form, which reads `data-contact-kind` and preselects
 * the matching choice.
 */
export function Hire() {
  return (
    <section id="hire" className="scroll-mt-6 pt-[clamp(72px,9vw,140px)]">
      <Container>
        <SectionHeading title="Work with us" />
        <div className="grid gap-[clamp(16px,2vw,28px)] md:grid-cols-2">
          {WAYS.map(({ kind, title, text, action }, i) => (
            <Tilt key={kind} degrees={4}>
              <div
                className={cn(
                  "flex h-full flex-col items-start rounded-panel p-[clamp(26px,3.4vw,52px)]",
                  i === 0 ? "bg-(--room-green) text-ground" : "bg-(--room-sage)",
                )}
              >
                <h3 className="text-[clamp(24px,2.3vw,36px)] leading-[1.08] font-extrabold tracking-[-0.03em] [font-stretch:118%]">{title}</h3>
                <p className="type-body mt-3.5 mb-6.5 max-w-[46ch] text-pretty">{text}</p>
                <a
                  href="#contact"
                  data-contact-kind={kind}
                  className={cn(
                    "focus-ring mt-auto rounded-xl px-5 py-3.5 font-semibold press",
                    i === 0 ? "bg-voice text-ink focus-visible:outline-ground" : "bg-ink text-ground",
                  )}
                >
                  {action}
                </a>
              </div>
            </Tilt>
          ))}
        </div>
      </Container>
    </section>
  );
}
