"use client";

import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, GalleryHorizontal, Play, Sparkles } from "lucide-react";
import { useRef, useState } from "react";
import { EASE } from "@/components/motion/primitives";
import { hostOf, ratio, srcSet, type Work } from "@/lib/work-shape";
import { canHover, playPreview, stopPreview } from "@/lib/video-pool";

const SIZES = "(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw";

/**
 * A website: its screenshot in a slim browser frame. The whole card links to the live site,
 * which opens in a new tab so the portfolio stays open.
 */
function WebsiteCard({ work, label, delay, reduce }: { work: Work; label: string; delay: number; reduce: boolean }) {
  const host = hostOf(work.url);
  return (
    <motion.div
      initial={reduce ? { opacity: 0 } : { opacity: 0, clipPath: "inset(18% 0% 0% 0% round 18px)" }}
      animate={{ opacity: 1, clipPath: "inset(0% 0% 0% 0% round 18px)" }}
      transition={{ duration: 0.75, ease: EASE, delay }}
    >
      <a href={work.url} target="_blank" rel="noopener" draggable={false} className="group block w-full text-left">
        <span className="relative block overflow-hidden rounded-[18px] bg-hull">
          <span aria-hidden="true" className="flex h-8 items-center gap-1.5 border-b border-line px-3.5">
            <span className="size-2 rounded-full bg-coral/70" />
            <span className="size-2 rounded-full bg-paper/20" />
            <span className="size-2 rounded-full bg-paper/20" />
            <span className="mx-auto min-w-0 max-w-[60%] truncate rounded-full bg-white/[0.06] px-3 py-0.5 text-[0.7rem] text-haze">
              {host}
            </span>
          </span>
          <span className="relative block" style={{ aspectRatio: String(ratio(work.aspect)) }}>
            {work.poster && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={work.poster}
                srcSet={srcSet(work.poster)}
                sizes={SIZES}
                alt=""
                loading="lazy"
                decoding="async"
                draggable={false}
                className="absolute inset-0 size-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.035]"
              />
            )}
            <span className="absolute bottom-3 right-3 flex h-8 items-center gap-1 rounded-full bg-abyss/60 px-3 text-[0.75rem] font-medium text-paper backdrop-blur-md transition-colors group-hover:bg-coral">
              Visit site
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </span>
            {work.sample && (
              <span className="absolute right-3 top-3 hidden rounded-full bg-abyss/55 px-2.5 py-1 text-[0.7rem] font-medium text-haze backdrop-blur-md sm:block">
                Sample
              </span>
            )}
          </span>
          <span className="absolute inset-0 rounded-[18px] ring-1 ring-inset ring-white/5 transition-colors group-hover:ring-teal/40" />
        </span>
        <span className="mt-3 block px-1">
          <span className="block truncate text-[0.98rem] font-medium text-paper transition-colors group-hover:text-ice">
            {work.title}
          </span>
          <span className="mt-0.5 block truncate text-[0.88rem] text-haze">{label}</span>
          <span className="sr-only"> (opens the website in a new tab)</span>
        </span>
      </a>
    </motion.div>
  );
}

/** One piece in the grid: a still that plays a muted preview on hover, with its title underneath. */
export function WorkCard({
  work,
  label,
  onOpen,
  delay = 0,
}: {
  work: Work;
  /** Sub-category (or category) shown under the title. */
  label: string;
  onOpen: (id: string) => void;
  delay?: number;
}) {
  const reduce = useReducedMotion();
  const video = useRef<HTMLVideoElement>(null);
  const [armed, setArmed] = useState(false);
  const hasPreview = work.type === "video" && !!(work.preview || work.src);

  const start = () => {
    if (!hasPreview || !canHover()) return;
    setArmed(true);
    requestAnimationFrame(() => video.current && playPreview(video.current));
  };
  const stop = () => video.current && stopPreview(video.current);

  if (work.type === "website") return <WebsiteCard work={work} label={label} delay={delay} reduce={!!reduce} />;
  const Icon = work.type === "video" ? Play : work.type === "gallery" ? GalleryHorizontal : null;

  return (
    <motion.div
      initial={reduce ? { opacity: 0 } : { opacity: 0, clipPath: "inset(18% 0% 0% 0% round 18px)" }}
      animate={{ opacity: 1, clipPath: "inset(0% 0% 0% 0% round 18px)" }}
      transition={{ duration: 0.75, ease: EASE, delay }}
    >
      <button
        type="button"
        onClick={() => onOpen(work.id)}
        onPointerEnter={start}
        onPointerLeave={stop}
        onFocus={start}
        onBlur={stop}
        className="group block w-full text-left"
      >
        <span
          className="relative block overflow-hidden rounded-[18px] bg-hull"
          style={{ aspectRatio: String(ratio(work.aspect)) }}
        >
          {work.poster && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={work.poster}
              srcSet={srcSet(work.poster)}
              sizes={SIZES}
              alt=""
              loading="lazy"
              decoding="async"
              draggable={false}
              className="absolute inset-0 size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]"
            />
          )}
          {armed && (
            <video
              ref={video}
              src={work.preview ?? work.src}
              muted
              loop
              playsInline
              preload="none"
              className="absolute inset-0 size-full object-cover"
            />
          )}
          <span className="absolute inset-0 rounded-[18px] ring-1 ring-inset ring-white/5 transition-colors group-hover:ring-teal/40" />

          <span className="absolute left-3 top-3 flex gap-1.5">
            {Icon && (
              <span className="grid size-8 place-items-center rounded-full bg-abyss/55 backdrop-blur-md">
                <Icon className="size-3.5 text-paper" aria-hidden="true" />
              </span>
            )}
            {work.category === "ai" && (
              <span className="flex h-8 items-center gap-1 rounded-full bg-abyss/55 px-2.5 text-[0.75rem] font-semibold text-ice backdrop-blur-md">
                <Sparkles className="size-3" aria-hidden="true" />
                AI
              </span>
            )}
            {work.type === "gallery" && work.images && (
              <span className="flex h-8 items-center rounded-full bg-abyss/55 px-2.5 text-[0.75rem] font-medium text-paper backdrop-blur-md">
                {work.images.length} slides
              </span>
            )}
          </span>
          {work.sample && (
            <span className="absolute right-3 top-3 hidden rounded-full bg-abyss/55 px-2.5 py-1 text-[0.7rem] font-medium text-haze backdrop-blur-md sm:block">
              Sample
            </span>
          )}
        </span>
        <span className="mt-3 block px-1">
          <span className="block truncate text-[0.98rem] font-medium text-paper transition-colors group-hover:text-ice">
            {work.title}
          </span>
          <span className="mt-0.5 block truncate text-[0.88rem] text-haze">{label}</span>
        </span>
      </button>
    </motion.div>
  );
}
