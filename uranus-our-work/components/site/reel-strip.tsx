"use client";

import { ChevronLeft, ChevronRight, Play } from "lucide-react";
import { useRef, useState } from "react";
import { srcSet, type Work } from "@/lib/work-shape";
import { canHover, playPreview, stopPreview } from "@/lib/video-pool";
import { useLoopTrack } from "@/lib/use-loop-track";
import { openCategory, openWork } from "@/lib/work-nav";

function ReelTile({ work, copy }: { work: Work; copy: boolean }) {
  const video = useRef<HTMLVideoElement>(null);
  const [armed, setArmed] = useState(false);

  const start = () => {
    if (!canHover() || !work.preview) return;
    setArmed(true);
    requestAnimationFrame(() => video.current && playPreview(video.current));
  };
  const stop = () => video.current && stopPreview(video.current);

  return (
    <li className="shrink-0 pr-3 md:pr-4" aria-hidden={copy || undefined}>
      <button
        type="button"
        tabIndex={copy ? -1 : undefined}
        onClick={() => openWork(work.id)}
        onPointerEnter={start}
        onPointerLeave={stop}
        onFocus={start}
        onBlur={stop}
        className="group relative block aspect-[9/16] w-[clamp(132px,15vw,212px)] overflow-hidden rounded-2xl bg-hull text-left"
      >
        {work.poster && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={work.poster}
            srcSet={srcSet(work.poster)}
            sizes="212px"
            alt=""
            loading="lazy"
            decoding="async"
            draggable={false}
            className="absolute inset-0 size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
        )}
        {armed && work.preview && (
          <video
            ref={video}
            src={work.preview}
            muted
            loop
            playsInline
            preload="none"
            className="absolute inset-0 size-full object-cover"
          />
        )}
        <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-gradient-to-t from-abyss/85 to-transparent p-3 pt-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
          <span className="line-clamp-2 text-[0.82rem] font-medium leading-snug text-paper">
            {work.title}
            <span className="sr-only">, play reel</span>
          </span>
          <Play className="size-4 shrink-0 fill-paper text-paper" aria-hidden="true" />
        </span>
      </button>
    </li>
  );
}

/**
 * An endless row of reels right under the hero: real work on the first scroll.
 * It drifts on its own; visitors can also drag, swipe or nudge it with the arrows.
 */
export function ReelStrip({ reels }: { reels: Work[] }) {
  const { viewportRef, trackRef, nudge } = useLoopTrack({ secondsPerLoop: Math.max(30, reels.length * 5) });
  if (reels.length < 3) return null;
  return (
    <section aria-labelledby="reels-title" className="relative bg-abyss pb-20 pt-6 md:pb-28">
      <div className="container-x mb-5 flex items-baseline justify-between gap-4 md:mb-7">
        <h2 id="reels-title" className="text-[0.98rem] font-medium text-mist">
          Latest reels
        </h2>
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => openCategory("reels")}
            className="mr-1 rounded-full text-[0.98rem] font-medium text-teal underline-offset-4 hover:underline sm:mr-2"
          >
            See all reels
          </button>
          <button type="button" onClick={() => nudge(-1)} aria-label="Previous reels" className="round-btn hidden sm:grid">
            <ChevronLeft className="size-5" aria-hidden="true" />
          </button>
          <button type="button" onClick={() => nudge(1)} aria-label="Next reels" className="round-btn hidden sm:grid">
            <ChevronRight className="size-5" aria-hidden="true" />
          </button>
        </div>
      </div>
      <div
        ref={viewportRef}
        className="loop-viewport [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]"
      >
        <ul ref={trackRef} className="loop-track">
          {reels.map((w) => (
            <ReelTile key={w.id} work={w} copy={false} />
          ))}
          {reels.map((w) => (
            <ReelTile key={`${w.id}-copy`} work={w} copy />
          ))}
        </ul>
      </div>
    </section>
  );
}
