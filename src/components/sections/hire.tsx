import { Container } from "@/components/public/container";
import { SectionHeading } from "@/components/sections/section-heading";
import type { ContactKind } from "@/lib/types";
import { cn } from "@/lib/utils";

const WAYS: { kind: ContactKind; title: string; text: string; action: string }[] = [
  {
    kind: "project",
    title: "Bring me a project",
    text: "For businesses that need something built: AI that talks to your customers or staff, a web product, or a website your team can run. I take it from requirements to handover.",
    action: "Start a project",
  },
  {
    kind: "role",
    title: "Add me to your team",
    text: "For companies hiring an engineer who has shipped live voice AI, full products and the parts that only break in production.",
    action: "Talk about a role",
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
        <SectionHeading title="Two ways to work with me" />
        <div className="grid gap-[clamp(16px,2vw,28px)] md:grid-cols-2">
          {WAYS.map(({ kind, title, text, action }, i) => (
            <div
              key={kind}
              className={cn(
                "flex flex-col items-start rounded-panel p-[clamp(26px,3.4vw,52px)]",
                i === 0 ? "bg-ink text-ground" : "bg-tint",
              )}
            >
              <h3 className="text-[clamp(26px,2.5vw,38px)] leading-[1.1] font-semibold tracking-[-0.028em]">{title}</h3>
              <p className="type-body mt-3.5 mb-6.5 max-w-[46ch] text-pretty">{text}</p>
              <a
                href="#contact"
                data-contact-kind={kind}
                className={cn(
                  "focus-ring mt-auto rounded-xl px-5 py-3.5 font-semibold transition-[scale,opacity] duration-150 hover:opacity-90 active:scale-[0.97]",
                  i === 0 ? "bg-voice text-ink focus-visible:outline-ground" : "bg-ink text-ground",
                )}
              >
                {action}
              </a>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
