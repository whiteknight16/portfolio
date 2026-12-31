import { Chapter } from "@/components/stage/chapter";
import { LAYERS } from "@/lib/voice-copy";

/** What a product is made of. Each layer of the 3D website comes to the front beside its words. */
export function Layers() {
  return (
    <Chapter stop="break" id="layers" room="--room-ink" screens={4.6} label="What we build" className="on-dark">
      <div data-fade className="h-full flat:h-auto">
        {LAYERS.map(({ title, text }) => (
          <div key={title} data-words data-step className="words px-4 sm:px-6 md:px-8 lg:px-12 xl:px-16 flat:px-0">
            <h2 className="type-show">{title}</h2>
            <p className="mt-4 max-w-[36ch] text-[clamp(18px,1.6vw,24px)] leading-[1.4] text-pretty side:mt-6">{text}</p>
          </div>
        ))}
      </div>
    </Chapter>
  );
}
