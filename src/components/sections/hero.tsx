"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { Volume2, VolumeX } from "lucide-react";
import { Container } from "@/components/public/container";
import { useClipPlayer } from "@/components/voice/use-clip-player";
import { Waveform, type WaveformHandle } from "@/components/voice/waveform";
import { sitePhoto } from "@/lib/config";
import { captionTimings, clipLevel, LEVEL_MS, wordLevel, type VoiceClip } from "@/lib/voice";
import clips from "@/lib/voice-clips.json";
import { VOICE_ANSWERS } from "@/lib/voice-copy";
import { cn } from "@/lib/utils";

/** Time for a question to cross the wave before the answer starts. */
const QUESTION_MS = 620;

/** Recordings by the exact words they say; edited words have none until `npm run voice`. */
const CLIPS: Record<string, VoiceClip | undefined> = clips;

const at = (ms: number) => ({ "--at": `${ms}ms` }) as CSSProperties;

type HeroProps = {
  name: string;
  /** "AI product engineer in Delhi, known online as Knight Developer". */
  aka: string;
  /** The opening line, said on arrival. */
  intro: string;
};

/** What is being said. `turn` counts lines, so saying the same one again starts it over. */
type Talk = {
  asked: number | null;
  turn: number;
  /** The recording being played, or null for captions alone. */
  clip: VoiceClip | null;
  /** The question has been asked, and the recording hasn't started yet. */
  waiting: boolean;
};

/**
 * The homepage opening: a conversation. The intro is spoken as captions while
 * the wave moves; asking a question interrupts and starts that answer. Words
 * appear by CSS delay, so the text is in the HTML and shows without
 * JavaScript; the script here only drives the wave in step with it.
 *
 * It is silent until the visitor turns the voice on. From then on each line is
 * also played, and its captions and wave follow the recording.
 */
export function Hero({ name, aka, intro }: HeroProps) {
  const [{ asked, turn, clip, waiting }, setTalk] = useState<Talk>({ asked: null, turn: 0, clip: null, waiting: false });
  const [voiceOn, setVoiceOn] = useState(false);
  const wave = useRef<WaveformHandle>(null);
  const player = useClipPlayer();

  const lineFor = (index: number | null) => (index === null ? intro : VOICE_ANSWERS[index].answer);
  const current = asked === null ? null : VOICE_ANSWERS[asked];
  const text = lineFor(asked);
  const delay = current && !clip ? QUESTION_MS : 0;
  const { words, starts: read, total } = captionTimings(text);
  const starts = clip?.starts ?? read;

  useEffect(() => {
    if (waiting) return;
    if (clip) {
      const timer = window.setInterval(() => {
        const ms = player.time();
        if (ms !== null) wave.current?.speak(clipLevel(clip.levels, ms));
      }, LEVEL_MS);
      return () => window.clearInterval(timer);
    }
    const spoken = captionTimings(text);
    const timers = spoken.words.map((word, i) =>
      window.setTimeout(() => wave.current?.speak(wordLevel(word)), delay + spoken.starts[i]),
    );
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [text, delay, turn, clip, waiting, player]);

  /** Starts a line: played when `aloud` and there is a recording of it, else as captions. */
  const say = (index: number | null, aloud: boolean, pause: number) => {
    const recording = (aloud && CLIPS[lineFor(index)]) || null;
    setTalk((talk) => ({ asked: index, turn: talk.turn + 1, clip: recording, waiting: recording !== null }));
    if (!recording) return player.stop();
    void player.play(recording.src, pause).then((result) => {
      if (result === "replaced") return;
      if (result === "failed") setVoiceOn(false);
      setTalk((talk) => ({ ...talk, turn: talk.turn + 1, clip: result === "playing" ? recording : null, waiting: false }));
    });
  };

  const ask = (index: number) => {
    wave.current?.ask();
    say(index, voiceOn, QUESTION_MS);
  };

  const toggleVoice = () => {
    if (voiceOn) {
      setVoiceOn(false);
      player.stop();
      if (waiting) say(asked, false, 0);
      return;
    }
    setVoiceOn(true);
    // An intro that was just edited has no recording yet; start with the first answer instead.
    say(CLIPS[text] ? asked : 0, true, 0);
  };

  return (
    <section aria-label="Introduction" className="pt-3 md:pt-0">
      <Container className="flex flex-col gap-6 md:min-h-[calc(100svh-72px)] md:gap-[clamp(20px,2.6vw,40px)] md:pb-6">
        <div className="flex flex-col gap-5 md:grid md:min-h-[440px] md:flex-1 md:grid-cols-[minmax(0,1fr)_clamp(360px,42vw,680px)] md:gap-6">
          <div className="contents md:flex md:flex-col md:pt-[2vw]">
            <h1 className="-ml-[0.05em] text-[17.5vw] leading-[0.95] font-semibold tracking-[-0.045em] text-balance md:text-[clamp(52px,8.3vw,140px)]">
              {name}
            </h1>
            <p className="text-lg text-pretty text-muted-foreground md:mt-[1em] md:text-[clamp(18px,1.5vw,23px)]">{aka}</p>
            <div className="order-1 h-[70px] md:order-none md:h-auto md:min-h-[150px] md:flex-1">
              <div className="relative size-full">
                <Waveform ref={wave} from="right" className="absolute inset-0" />
              </div>
            </div>
          </div>
          <div className="relative aspect-[1.25/1] overflow-hidden rounded-panel bg-tint md:landscape:aspect-auto md:portrait:self-start">
            <Image
              src={sitePhoto.src}
              alt={sitePhoto.alt}
              fill
              preload
              sizes="(min-width: 768px) 42vw, 92vw"
              className="object-cover object-[50%_20%]"
            />
          </div>
        </div>

        <div className="grid gap-7 md:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] md:gap-[clamp(24px,5vw,90px)]">
          <div className="min-h-[11.5rem] md:min-h-[12.5rem]">
            <p
              key={turn}
              aria-hidden="true"
              className={cn("text-[clamp(21px,2vw,31px)] leading-[1.24] tracking-[-0.012em] text-pretty", waiting && "invisible")}
            >
              {words.map((word, i) => (
                <span key={i} className="caption-word" style={at(delay + starts[i])}>
                  {word}{" "}
                </span>
              ))}
            </p>
            {/* Not announced while the recording says the same words. */}
            <p aria-live={voiceOn ? "off" : "polite"} className="sr-only">
              {text}
            </p>
            {current?.link && !waiting ? (
              <p key={`link-${turn}`} className="caption-after mt-4" style={at(clip ? clip.duration : delay + total)}>
                <Link href={current.link.href} className="focus-ring rounded-sm font-semibold underline underline-offset-4">
                  {current.link.label}
                </Link>
              </p>
            ) : null}
          </div>

          <div role="group" aria-label="Ask Harsh a question" className="flex flex-wrap content-start gap-2.5 md:justify-end">
            <div className="flex w-full flex-row-reverse items-center justify-end gap-3 md:flex-row">
              {voiceOn ? <p className="text-[15px] text-muted-foreground">AI voice, my words</p> : null}
              <button
                type="button"
                onClick={toggleVoice}
                className="focus-ring inline-flex cursor-pointer items-center gap-2.5 rounded-xl bg-voice px-4.5 py-3 text-[17px] font-semibold transition-[opacity,scale] duration-150 hover:opacity-90 active:scale-[0.97]"
              >
                {voiceOn ? <VolumeX aria-hidden="true" className="size-5" /> : <Volume2 aria-hidden="true" className="size-5" />}
                {voiceOn ? "Turn sound off" : "Hear it out loud"}
              </button>
            </div>
            {VOICE_ANSWERS.map(({ question }, i) => (
              <button
                key={question}
                type="button"
                aria-pressed={asked === i}
                onClick={() => ask(i)}
                className={cn(
                  "focus-ring cursor-pointer rounded-xl px-4.5 py-3 text-left text-[17px] font-medium transition-[background-color,color,scale] duration-200 active:scale-[0.97]",
                  asked === i ? "bg-ink text-ground" : "bg-card hover:bg-tint",
                )}
              >
                {question}
              </button>
            ))}
          </div>
        </div>

        {/* Without JavaScript the buttons can't answer, so the answers are listed. */}
        <noscript>
          <dl className="grid gap-4 pb-8">
            {VOICE_ANSWERS.map(({ question, answer }) => (
              <div key={question}>
                <dt className="font-semibold">{question}</dt>
                <dd>{answer}</dd>
              </div>
            ))}
          </dl>
        </noscript>
      </Container>
    </section>
  );
}
