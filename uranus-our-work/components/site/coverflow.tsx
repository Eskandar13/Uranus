"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef, useState } from "react";
import { ratio, srcSet, type Work } from "@/lib/work-shape";
import { cn } from "@/lib/utils";

/**
 * Print work as a row of sheets in 3D: the front one faces you, the rest turn away to the sides.
 * Drag, swipe, use the arrows or the keyboard to flip through; click the front sheet to open it.
 * CSS transforms only, so it costs almost nothing.
 */
export function Coverflow({ works, label, onOpen }: { works: Work[]; label: (w: Work) => string; onOpen: (id: string) => void }) {
  // Start a little in, so there are sheets on both sides from the first look.
  const [active, setActive] = useState(() => Math.min(2, Math.max(0, works.length - 1)));
  const drag = useRef<{ x: number; moved: boolean } | null>(null);
  const n = works.length;
  const go = (i: number) => setActive(Math.max(0, Math.min(n - 1, i)));
  const current = works[active];

  return (
    <div className="relative">
      <div
        role="listbox"
        aria-label="Print work"
        aria-activedescendant={current ? `cf-${current.id}` : undefined}
        tabIndex={0}
        className="relative h-[clamp(360px,62svh,640px)] touch-pan-y select-none outline-none [perspective:1600px]"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") {
            e.preventDefault();
            go(active + 1);
          } else if (e.key === "ArrowLeft") {
            e.preventDefault();
            go(active - 1);
          } else if (e.key === "Enter" && current) {
            e.preventDefault();
            onOpen(current.id);
          }
        }}
        onPointerDown={(e) => {
          drag.current = { x: e.clientX, moved: false };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d) return;
          const dx = e.clientX - d.x;
          if (Math.abs(dx) > 70) {
            go(active + (dx < 0 ? 1 : -1));
            drag.current = { x: e.clientX, moved: true };
          }
        }}
        onPointerUp={() => {
          // keep `moved` until the click that follows has been read
          window.setTimeout(() => (drag.current = null), 0);
        }}
        onPointerLeave={() => (drag.current = null)}
      >
        {works.map((w, i) => {
          const o = i - active;
          const a = Math.abs(o);
          if (a > 4) return null;
          const r = ratio(w.aspect);
          return (
            <button
              key={w.id}
              id={`cf-${w.id}`}
              role="option"
              aria-selected={o === 0}
              type="button"
              tabIndex={-1}
              aria-label={o === 0 ? `Open ${w.title}` : `Show ${w.title}`}
              onClick={() => {
                if (drag.current?.moved) return;
                if (o === 0) onOpen(w.id);
                else go(i);
              }}
              className="absolute left-1/2 top-1/2 block overflow-hidden rounded-xl bg-hull shadow-[0_30px_80px_-20px_rgb(0_0_0/0.7)] transition-[transform,opacity,filter] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                height: "86%",
                aspectRatio: String(r),
                maxWidth: "78vw",
                zIndex: 50 - a,
                opacity: a > 3 ? 0 : 1,
                filter: o === 0 ? "none" : `brightness(${Math.max(0.35, 0.8 - a * 0.14)})`,
                transform: `translate(-50%, -50%) translateX(${o * 46}%) translateZ(${-a * 140}px) rotateY(${o === 0 ? 0 : o < 0 ? 42 : -42}deg)`,
              }}
            >
              {w.poster && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={w.poster} srcSet={srcSet(w.poster)} sizes="(max-width: 640px) 70vw, 420px" alt="" loading="lazy" decoding="async" draggable={false} className="size-full object-cover" />
              )}
              {w.sample && o === 0 && (
                <span className="absolute right-3 top-3 rounded-full bg-abyss/55 px-2.5 py-1 text-[0.7rem] font-medium text-haze backdrop-blur-md">
                  Sample
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-6 flex items-center justify-between gap-4">
        <div className="min-w-0" aria-live="polite">
          <p className="truncate text-[1.02rem] font-medium text-paper">{current?.title}</p>
          <p className="truncate text-[0.88rem] text-haze">{current && label(current)}</p>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <span className="text-[0.9rem] tabular-nums text-haze">
            {active + 1} / {n}
          </span>
          {[
            { d: -1, Icon: ChevronLeft, name: "Previous" },
            { d: 1, Icon: ChevronRight, name: "Next" },
          ].map(({ d, Icon, name }) => (
            <button
              key={name}
              type="button"
              aria-label={name}
              onClick={() => go(active + d)}
              disabled={(d < 0 && active === 0) || (d > 0 && active === n - 1)}
              className={cn(
                "grid size-11 place-items-center rounded-full border border-line-strong text-paper transition-colors hover:border-teal disabled:opacity-30 disabled:hover:border-line-strong",
              )}
            >
              <Icon className="size-5" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
