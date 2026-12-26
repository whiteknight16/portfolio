import { getAchievements } from "@/lib/content";
import { SectionHeading } from "@/components/sections/section-heading";

/** About-page achievements. Self-fetches; renders nothing without any. No
 * `Container` of its own: the About page sets it beside Education. */
export async function Achievements() {
  const achievements = await getAchievements();
  if (achievements.length === 0) return null;

  return (
    <section className="pt-[clamp(72px,9vw,140px)]">
      <SectionHeading title="Achievements" />
      <ul className="grid gap-8">
        {achievements.map((achievement) => (
          <li key={achievement.id}>
            <h3 className="text-xl font-semibold tracking-[-0.015em] text-balance">{achievement.title}</h3>
            {achievement.description ? (
              <p className="type-body mt-1.5 max-w-[62ch] text-pretty">{achievement.description}</p>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}
