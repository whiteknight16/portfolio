import Link from "next/link";
import { Chapter } from "@/components/stage/chapter";

/** What the agency does, beside the photo of its founder at work. Without 3D the photo is in the hero instead. */
export function Who() {
  return (
    <Chapter stop="who" room="--room-cream" screens={1.35} label="About Knight Developer">
      <div data-fade className="h-full flat:h-auto">
        <div data-words className="words px-4 sm:px-6 md:px-8 lg:px-12 xl:px-16 flat:px-0">
          <h2 className="type-show">From requirements to production</h2>
          <p className="mt-4 max-w-[38ch] text-[clamp(18px,1.6vw,24px)] leading-[1.4] text-pretty side:mt-6">
            We plan, design, build and launch software for businesses, from a trip company&apos;s application system to a live assistant for IVF counsellors.
          </p>
          <p className="mt-5 side:mt-7">
            <Link href="/about" className="press focus-ring inline-block rounded-xl bg-ink px-5 py-3.5 font-semibold text-ground [--focus:var(--ink)]">
              Meet our founder
            </Link>
          </p>
        </div>
      </div>
    </Chapter>
  );
}
