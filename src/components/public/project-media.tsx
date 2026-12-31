"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { ContentImage } from "@/components/public/content-image";
import { cn } from "@/lib/utils";

type ProjectMediaProps = {
  title: string;
  recording: string | null;
  cover: string | null;
  sizes: string;
  className?: string;
  /** Fetch the recording only when it plays, for media that may never be shown. */
  onDemand?: boolean;
};

/**
 * A project's screen recording (silent, looping while on screen, with a pause
 * button) or, without one, its cover image. Renders nothing with neither.
 * A recording that can't be played gives way to the cover.
 * Visitors who prefer reduced motion start it themselves.
 */
export function ProjectMedia({ title, recording, cover, sizes, className, onDemand }: ProjectMediaProps) {
  const [broken, setBroken] = useState(false);
  const frame = cn("overflow-hidden rounded-xl bg-ink/5", className);
  if (recording && !broken) {
    return <Recording title={title} src={recording} poster={cover} className={frame} onDemand={onDemand} onBroken={() => setBroken(true)} />;
  }
  if (!cover) return null;
  return (
    <div className={frame}>
      <ContentImage src={cover} alt={`${title} screenshot`} width={1200} height={750} sizes={sizes} className="size-full object-cover" />
    </div>
  );
}

function Recording({
  title,
  src,
  poster,
  className,
  onDemand,
  onBroken,
}: {
  title: string;
  src: string;
  poster: string | null;
  className: string;
  onDemand?: boolean;
  onBroken: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const stopped = useRef(false);
  const [playing, setPlaying] = useState(false);
  const reportBroken = useEffectEvent(onBroken);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    // The file may have failed before this script was listening for it.
    if (video.error) return reportBroken();
    stopped.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !stopped.current) video.play().catch(() => {});
        else video.pause();
      },
      { threshold: 0.35 },
    );
    seen.observe(video);
    return () => seen.disconnect();
  }, []);

  const toggle = () => {
    const video = videoRef.current;
    if (!video) return;
    stopped.current = !video.paused;
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  };

  return (
    <div className={cn("relative", className)}>
      <video
        ref={videoRef}
        src={src}
        poster={poster ?? undefined}
        muted
        loop
        playsInline
        preload={onDemand ? "none" : "metadata"}
        aria-label={`Screen recording of ${title}`}
        onError={onBroken}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        className="size-full object-cover"
      />
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? "Pause recording" : "Play recording"}
        className="focus-ring absolute right-3 bottom-3 grid size-11 cursor-pointer place-items-center rounded-xl bg-ink text-ground"
      >
        {playing ? <Pause className="size-4.5" /> : <Play className="size-4.5" />}
      </button>
    </div>
  );
}
