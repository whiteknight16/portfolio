"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/public/container";
import { stage } from "@/components/stage/bus";
import { Waveform, type WaveformHandle } from "@/components/voice/waveform";
import { sitePhoto } from "@/lib/config";
import { captionTimings, wordLevel } from "@/lib/voice";
import { VOICE_ANSWERS } from "@/lib/voice-copy";
import { cn } from "@/lib/utils";

/** Time for a question to cross the wave before the answer starts. */
const QUESTION_MS = 620;

const at = (ms: number) => ({ "--at": `${ms}ms` }) as CSSProperties;

/** Keeps room for itself, so the page doesn't move when someone asks for it. */
const LONGEST = VOICE_ANSWERS.reduce((a, b) => (b.answer.length > a.length ? b.answer : a), "");
const CAPTION = "max-w-[34ch] text-[clamp(20px,1.95vw,30px)] leading-[1.26] tracking-[-0.012em] text-pretty short:text-lg";

/** The question that brings out the photo. */
const WHO = 0;

type HeroProps = {
  name: string;
  /** "Full-stack and AI engineer in Delhi, leading Knight Developer". */
  aka: string;
  /** The opening line, said on arrival. */
  intro: string;
};

/**
 * The homepage opening: a conversation, beside a 3D website and app. The
 * intro is spoken as captions while the page stirs; asking a question
 * interrupts and starts that answer. Words appear by CSS delay, so the text is
 * in the HTML and shows without JavaScript; the script here only drives the
 * wave in step with it. Without 3D, the photo and a drawn wave take its place.
 */
export function Hero({ name, aka, intro }: HeroProps) {
  // `turn` counts questions, so asking the same one again starts it over.
  const [{ asked, turn }, setTalk] = useState<{ asked: number | null; turn: number }>({ asked: null, turn: 0 });
  const wave = useRef<WaveformHandle>(null);

  const current = asked === null ? null : VOICE_ANSWERS[asked];
  const text = current?.answer ?? intro;
  const delay = current ? QUESTION_MS : 0;
  const { words, starts, total } = captionTimings(text);

  useEffect(() => {
    const spoken = captionTimings(text);
    const timers = spoken.words.map((word, i) =>
      window.setTimeout(() => {
        wave.current?.speak(wordLevel(word));
        stage.speak(wordLevel(word));
      }, delay + spoken.starts[i]),
    );
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [text, delay, turn]);

  const ask = (index: number) => {
    wave.current?.ask();
    stage.ask();
    stage.face(index === WHO);
    setTalk((talk) => ({ asked: index, turn: talk.turn + 1 }));
  };

  return (
    <section
      aria-label="Introduction"
      data-stop="hello"
      data-band
      style={{ "--room": "var(--room-green)" } as CSSProperties}
      className="on-dark flat:bg-(--room)"
    >
      <Container className="flex min-h-svh flex-col pt-[37svh] pb-8 side:justify-center side:pt-(--nav) flat:grid flat:min-h-0 flat:items-center flat:gap-10 flat:py-28 flat:md:grid-cols-2 short:pb-4">
        <div data-words data-fade className="side:w-[54%] flat:w-auto">
          <h1 className="type-name -ml-[0.04em]">{name}</h1>
          <p className="mt-3 text-[clamp(16px,1.4vw,22px)] text-pretty side:mt-5 short:mt-2">{aka}</p>

          <div className="mt-5 grid side:mt-[4svh] short:mt-2">
            <p aria-hidden="true" data-nosnippet className={cn(CAPTION, "invisible col-start-1 row-start-1 pb-9")}>
              {LONGEST}
            </p>
            <div className="col-start-1 row-start-1">
              <p key={turn} aria-hidden="true" className={CAPTION}>
                {words.map((word, i) => (
                  <span key={i} className="caption-word" style={at(delay + starts[i])}>
                    {word}{" "}
                  </span>
                ))}
              </p>
              <p aria-live="polite" className="sr-only">
                {text}
              </p>
              {current?.link ? (
                <p key={`link-${turn}`} className="caption-after mt-3" style={at(delay + total)}>
                  <Link href={current.link.href} className="focus-ring rounded-sm font-semibold underline underline-offset-4">
                    {current.link.label}
                  </Link>
                </p>
              ) : null}
            </div>
          </div>

          <div role="group" aria-label="Ask a question" className="mt-5 flex flex-wrap gap-2.5 short:mt-2">
            {VOICE_ANSWERS.map(({ question }, i) => (
              <button
                key={question}
                type="button"
                aria-pressed={asked === i}
                onClick={() => ask(i)}
                className={cn(
                  "press focus-ring min-h-11 cursor-pointer rounded-xl px-4 py-2.5 text-left text-[16px] font-semibold sm:text-[17px]",
                  asked === i ? "bg-voice text-ink" : "bg-ink/45 hover:bg-ink/70",
                )}
              >
                {question}
              </button>
            ))}
          </div>

          {/* Without JavaScript the buttons can't answer, so the answers are listed. */}
          <noscript>
            <dl className="mt-8 grid gap-4">
              {VOICE_ANSWERS.map(({ question, answer }) => (
                <div key={question}>
                  <dt className="font-semibold">{question}</dt>
                  <dd>{answer}</dd>
                </div>
              ))}
            </dl>
          </noscript>
        </div>

        <div className="hidden flat:block">
          <div className="relative aspect-[1.25/1] overflow-hidden rounded-panel bg-ink">
            <Image src={sitePhoto.src} alt={sitePhoto.alt} fill sizes="(min-width: 768px) 45vw, 92vw" className="object-cover object-[50%_20%]" />
          </div>
          <div className="relative mt-6 h-24">
            <Waveform ref={wave} from="left" className="absolute inset-0" />
          </div>
        </div>
      </Container>
    </section>
  );
}
