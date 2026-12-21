"use client";

import { motion, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import { useCallback, useEffect, useRef } from "react";
import { Roundel } from "@/components/brand/logo";
import type { Dict } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** Pixels the tape slides for each pixel the page scrolls. */
const SPEED = 0.6;

/**
 * One band of the tape. It slides with the page scroll and stops when the page stops, so it
 * costs nothing while the visitor reads. (A tape that moved on its own kept the browser redrawing
 * the whole page at the screen's refresh rate, about a quarter of the GPU in our measurements.)
 */
function Track({ items, reverse, tone }: { items: string[]; reverse?: boolean; tone: "signal" | "ink" }) {
  const row = [...items, ...items, ...items];
  const ref = useRef<HTMLDivElement>(null);
  const half = useRef(0);
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const x = useMotionValue(0);

  const update = useCallback(
    (y: number) => {
      const h = half.current;
      if (!h || reduce) return;
      // the band holds two identical copies, so shifting by half its width loops seamlessly
      const offset = (((y * SPEED) % h) + h) % h;
      x.set(reverse ? offset - h : -offset);
    },
    [reverse, reduce, x],
  );

  useMotionValueEvent(scrollY, "change", update);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      half.current = el.scrollWidth / 2;
      update(scrollY.get());
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [scrollY, update]);

  return (
    <motion.div ref={ref} dir="ltr" className="flex w-max will-change-transform" style={{ x }}>
      {[0, 1].map((copy) => (
        <ul key={copy} aria-hidden={copy === 1} className="flex shrink-0 items-center">
          {row.map((t, i) => (
            <li key={`${copy}-${i}`} className="flex items-center">
              <span
                dir="auto"
                className={cn(
                  "font-display whitespace-nowrap px-7 text-[clamp(1.6rem,3.2vw,2.8rem)] font-[750]",
                  tone === "signal" ? "text-ink-fg" : "text-outline [-webkit-text-stroke-color:rgb(238_243_234/0.35)]",
                )}
              >
                {t}
              </span>
              <Roundel
                className={cn("size-8 shrink-0 md:size-10", tone === "signal" ? "text-ink-fg" : "text-signal")}
                bg={tone === "signal" ? "var(--signal)" : "var(--ink)"}
              />
            </li>
          ))}
        </ul>
      ))}
    </motion.div>
  );
}

/** Two crossing bands of type, like tape across the page. They slide in opposite directions as you scroll. */
export function Tape({ d }: { d: Dict }) {
  const rtl = d.dir === "rtl";
  return (
    <section aria-label={d.tape.join(" · ")} className="relative z-10 -my-6 overflow-hidden py-16 md:py-20">
      <div className="-rotate-[1.6deg] scale-[1.04] border-y border-line bg-ink-2 py-4">
        <Track items={d.tape} tone="ink" reverse={!rtl} />
      </div>
      <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 rotate-[2deg] scale-[1.04] bg-signal py-4 shadow-[0_20px_60px_-20px_rgb(242_225_27/0.45)]">
        <Track items={d.tape} tone="signal" reverse={rtl} />
      </div>
    </section>
  );
}
