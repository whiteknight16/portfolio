import { Container } from "@/components/public/container";
import { SectionHeading } from "@/components/sections/section-heading";
import { Tilt } from "@/components/public/tilt";
import { cn } from "@/lib/utils";

/** What we build. Every line describes something in our case studies. */
const SERVICES = [
  {
    title: "Websites",
    text: "Designed for phones first, with application forms and photo uploads where you need them. Page details and share images are set up, so links look right on Google and WhatsApp.",
    action: "Discuss a website",
    card: "bg-(--room-green) text-ground",
    button: "bg-voice text-ink focus-visible:outline-ground",
  },
  {
    title: "Web applications",
    text: "Accounts, forms and a private admin panel where your team can filter, shortlist and export records. We hand it over in a form your staff can run.",
    action: "Discuss an application",
    card: "bg-(--room-sage)",
    button: "bg-ink text-ground",
  },
  {
    title: "AI products",
    text: "Assistants that listen to a live conversation, suggest what to say next, and write the transcript, summary and follow-up plan afterwards.",
    action: "Discuss an AI product",
    card: "bg-(--room-gold)",
    button: "bg-ink text-ground",
  },
] as const;

/** What the agency offers. Each button jumps to the contact form. */
export function Services() {
  return (
    <section id="services" className="scroll-mt-6 pt-[clamp(72px,9vw,140px)]">
      <Container>
        <SectionHeading title="What we build" />
        <div className="grid gap-[clamp(16px,2vw,28px)] lg:grid-cols-3">
          {SERVICES.map(({ title, text, action, card, button }) => (
            <Tilt key={title} degrees={4}>
              <div className={cn("flex h-full flex-col items-start rounded-panel p-[clamp(26px,2.6vw,44px)]", card)}>
                <h3 className="text-[clamp(24px,2.1vw,34px)] leading-[1.08] font-extrabold tracking-[-0.03em] [font-stretch:118%]">
                  {title}
                </h3>
                <p className="type-body mt-3.5 mb-6.5 max-w-[46ch] text-pretty">{text}</p>
                <a href="#contact" className={cn("focus-ring press mt-auto rounded-xl px-5 py-3.5 font-semibold", button)}>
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
