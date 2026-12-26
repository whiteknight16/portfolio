import { Container } from "@/components/public/container";
import { SubscribePanel } from "@/components/public/subscribe-form";

/** The homepage Subscribe section (toggled in the admin). */
export function Newsletter({ hasNotes }: { hasNotes: boolean }) {
  return (
    <section className="pt-[clamp(72px,9vw,140px)]">
      <Container>
        <SubscribePanel title={hasNotes ? "Get the next note" : "Get the first note"} source="/" />
      </Container>
    </section>
  );
}
