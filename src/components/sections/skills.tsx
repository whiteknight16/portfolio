import { getSkillsByCategory } from "@/lib/content";
import { Container } from "@/components/public/container";
import { SectionHeading } from "@/components/sections/section-heading";

/** About-page skills by category. Self-fetches; renders nothing without skills. */
export async function Skills() {
  const groups = await getSkillsByCategory();
  if (groups.length === 0) return null;

  return (
    <section className="pt-[clamp(72px,9vw,140px)]">
      <Container>
        <SectionHeading title="Skills" />
        <dl className="grid gap-x-[clamp(24px,4vw,70px)] gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
          {groups.map((group) => (
            <div key={group.category}>
              <dt className="text-xl font-semibold tracking-[-0.015em]">{group.category}</dt>
              <dd className="type-body mt-2 text-pretty">{group.items.map((skill) => skill.name).join(", ")}</dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}
