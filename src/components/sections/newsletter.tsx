import { Container } from "@/components/public/container";
import { SubscribePanel } from "@/components/public/subscribe-form";

/** The homepage Subscribe section (toggled in the admin). */
export function Newsletter() {
  return (
    <section className="pt-[clamp(72px,9vw,140px)]">
      <Container>
        <SubscribePanel title="Subscribe to new notes" source="/" />
      </Container>
    </section>
  );
}
