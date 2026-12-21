"use client";

import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Check, ChevronLeft, ChevronRight, Link2, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLenis } from "@/components/motion/smooth-scroll";
import { EASE } from "@/components/motion/primitives";
import { hostOf, ratio, type Work } from "@/lib/work-shape";
import { cn } from "@/lib/utils";
import { pauseEffects } from "@/lib/effects-pause";

/** Fits a box of the given shape into the space left for the stage (minus `extraRem` for a button under it). */
function stageSize(aspect: string | undefined, extraRem = 0): React.CSSProperties {
  const r = ratio(aspect);
  return {
    aspectRatio: String(r),
    height: `min(calc(100svh - ${10.5 + extraRem}rem), calc((100vw - 2rem) / ${r}), 1400px)`,
    maxWidth: "calc(100vw - 2rem)",
  };
}

function Zoomable({ src, alt, aspect }: { src: string; alt: string; aspect?: string }) {
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  return (
    <button
      type="button"
      className={cn("relative block overflow-hidden rounded-2xl bg-hull", zoom ? "cursor-zoom-out" : "cursor-zoom-in")}
      style={stageSize(aspect)}
      aria-label={zoom ? "Zoom out" : "Zoom in"}
      onClick={(e) => {
        if (zoom) return setZoom(null);
        const r = e.currentTarget.getBoundingClientRect();
        setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        decoding="async"
        className="size-full object-contain transition-transform duration-500 ease-out"
        style={zoom ? { transform: "scale(2.2)", transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined}
      />
    </button>
  );
}

function Slides({ work, trackRef }: { work: Work; trackRef: React.RefObject<HTMLDivElement | null> }) {
  const images = work.images?.length ? work.images : [work.src];
  const [at, setAt] = useState(0);
  const go = (i: number) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
  };
  return (
    <div className="relative" style={stageSize(work.aspect)}>
      <div
        ref={trackRef}
        data-lenis-prevent
        className="no-scrollbar flex size-full snap-x snap-mandatory overflow-x-auto rounded-2xl bg-hull"
        onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / Math.max(1, e.currentTarget.clientWidth)))}
      >
        {images.map((src, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={src + i}
            src={src}
            alt={`${work.title}, slide ${i + 1} of ${images.length}`}
            loading={i < 2 ? "eager" : "lazy"}
            decoding="async"
            className="size-full shrink-0 snap-center object-contain"
          />
        ))}
      </div>
      {images.length > 1 && (
        <>
          <div className="absolute inset-x-0 -bottom-7 flex justify-center gap-1.5">
            {images.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => go(i)}
                aria-label={`Slide ${i + 1}`}
                aria-current={i === at}
                className={cn("h-1.5 rounded-full transition-all", i === at ? "w-5 bg-paper" : "w-1.5 bg-paper/35 hover:bg-paper/60")}
              />
            ))}
          </div>
          {at > 0 && (
            <button type="button" onClick={() => go(at - 1)} aria-label="Previous slide" className="absolute left-2 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-abyss/80">
              <ChevronLeft className="size-4" />
            </button>
          )}
          {at < images.length - 1 && (
            <button type="button" onClick={() => go(at + 1)} aria-label="Next slide" className="absolute right-2 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-abyss/80">
              <ChevronRight className="size-4" />
            </button>
          )}
        </>
      )}
    </div>
  );
}

function Stage({ work, trackRef }: { work: Work; trackRef: React.RefObject<HTMLDivElement | null> }) {
  if (work.type === "video") {
    return (
      <video
        key={work.id}
        src={work.src}
        poster={work.poster}
        controls
        controlsList="nodownload noplaybackrate noremoteplayback"
        disablePictureInPicture
        disableRemotePlayback
        autoPlay
        playsInline
        className="rounded-2xl bg-black object-contain"
        style={stageSize(work.aspect)}
      />
    );
  }
  if (work.type === "gallery") return <Slides key={work.id} work={work} trackRef={trackRef} />;
  if (work.type === "website") {
    return (
      <div key={work.id} className="flex flex-col items-center gap-5">
        <div className="overflow-hidden rounded-2xl bg-hull ring-1 ring-inset ring-white/5" style={stageSize(work.aspect, 4.5)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={work.src} alt={work.title} decoding="async" draggable={false} className="size-full object-cover object-top" />
        </div>
        {work.url && (
          <a href={work.url} target="_blank" rel="noopener" className="btn btn-paper">
            Visit {hostOf(work.url)}
            <ArrowUpRight className="size-4" aria-hidden="true" />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        )}
      </div>
    );
  }
  return <Zoomable key={work.id} src={work.src} alt={work.title} aspect={work.aspect} />;
}

/**
 * Full-screen viewer. Reels play with sound; swipe (or use the arrow keys) to move between
 * pieces, and sideways through the slides of a carousel post. Escape closes it.
 */
export function Lightbox({
  list,
  index,
  label,
  onIndex,
  onClose,
}: {
  list: Work[];
  index: number;
  /** "Category, sub-category" for a piece. */
  label: (w: Work) => string;
  onIndex: (i: number) => void;
  onClose: () => void;
}) {
  const work = list[index];
  const lenis = useLenis();
  const dialog = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const track = useRef<HTMLDivElement | null>(null);
  const swipe = useRef<{ x: number; y: number; id: number } | null>(null);
  const [copied, setCopied] = useState(false);

  const step = useCallback(
    (d: number) => {
      if (list.length < 2) return;
      onIndex((index + d + list.length) % list.length);
    },
    [index, list.length, onIndex],
  );

  // Lock the page behind, and give focus back where it was on close.
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    const html = document.documentElement;
    const overflow = html.style.overflow;
    html.style.overflow = "hidden";
    lenis?.stop();
    // Nothing under the viewer can be seen, so the planet, carousel and loops stop drawing.
    const resume = pauseEffects();
    closeBtn.current?.focus();
    return () => {
      html.style.overflow = overflow;
      lenis?.start();
      resume();
      before?.focus?.({ preventScroll: true });
    };
  }, [lenis]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return onClose();
      if (e.key === "Tab" && dialog.current) {
        const items = [
          ...dialog.current.querySelectorAll<HTMLElement>("button, a[href], video[controls], [tabindex]:not([tabindex='-1'])"),
        ].filter((el) => el.getClientRects().length > 0); // skip controls hidden at this screen size
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
        return;
      }
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "VIDEO" && (e.key === "ArrowLeft" || e.key === "ArrowRight")) return; // seeking
      const el = track.current;
      if (work?.type === "gallery" && el && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
        const at = Math.round(el.scrollLeft / Math.max(1, el.clientWidth));
        const n = el.children.length;
        const to = at + (e.key === "ArrowRight" ? 1 : -1);
        if (to >= 0 && to < n) {
          e.preventDefault();
          el.scrollTo({ left: to * el.clientWidth, behavior: "smooth" });
          return;
        }
      }
      if (["ArrowRight", "ArrowDown", "PageDown"].includes(e.key)) {
        e.preventDefault();
        step(1);
      } else if (["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key)) {
        e.preventDefault();
        step(-1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, step, work?.type]);

  if (!work) return null;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked: the address bar still has the link */
    }
  };

  return createPortal(
    <motion.div
      ref={dialog}
      role="dialog"
      aria-modal="true"
      aria-label={work.title}
      className="fixed inset-0 z-[90] flex flex-col bg-abyss"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex items-start gap-4 px-4 pt-4 sm:px-6 sm:pt-5">
        <div className="min-w-0 flex-1">
          <p className="truncate text-[1.02rem] font-semibold text-paper">{work.title}</p>
          <p className="truncate text-[0.88rem] text-haze">
            {label(work)}
            {work.sample && <span className="ml-2 text-haze/80">Stock sample{work.credit ? `, ${work.credit}` : ""}</span>}
          </p>
        </div>
        {list.length > 1 && (
          <span className="mt-1 hidden text-[0.9rem] tabular-nums text-haze sm:block">
            {index + 1} / {list.length}
          </span>
        )}
        <button
          type="button"
          onClick={copy}
          className="flex h-10 items-center gap-2 rounded-full border border-line-strong px-3.5 text-[0.88rem] font-medium text-mist transition-colors hover:border-teal hover:text-paper"
        >
          {copied ? <Check className="size-4 text-teal" aria-hidden="true" /> : <Link2 className="size-4" aria-hidden="true" />}
          <span className="hidden sm:inline">{copied ? "Link copied" : "Copy link"}</span>
        </button>
        <button
          ref={closeBtn}
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="grid size-10 place-items-center rounded-full bg-paper text-abyss transition-colors hover:bg-ice"
        >
          <X className="size-5" />
        </button>
      </div>

      <div
        className="relative flex min-h-0 flex-1 items-center justify-center px-4 pb-10 pt-4"
        onPointerDown={(e) => {
          if (e.pointerType === "mouse") return;
          swipe.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
        }}
        onPointerUp={(e) => {
          const s = swipe.current;
          swipe.current = null;
          if (!s || s.id !== e.pointerId) return;
          const dx = e.clientX - s.x;
          const dy = e.clientY - s.y;
          if (Math.abs(dy) > 60 && Math.abs(dy) > Math.abs(dx) * 1.2) step(dy < 0 ? 1 : -1);
          else if (work.type !== "gallery" && Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.2) step(dx < 0 ? 1 : -1);
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={work.id}
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.35, ease: EASE }}
          >
            <Stage work={work} trackRef={track} />
          </motion.div>
        </AnimatePresence>

        {list.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous piece"
              className="absolute left-3 top-1/2 hidden size-12 -translate-y-1/2 place-items-center rounded-full border border-line-strong bg-abyss/75 text-paper transition-colors hover:border-teal md:grid lg:left-6"
            >
              <ChevronLeft className="size-5" />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next piece"
              className="absolute right-3 top-1/2 hidden size-12 -translate-y-1/2 place-items-center rounded-full border border-line-strong bg-abyss/75 text-paper transition-colors hover:border-teal md:grid lg:right-6"
            >
              <ChevronRight className="size-5" />
            </button>
          </>
        )}
      </div>
    </motion.div>,
    document.body,
  );
}
