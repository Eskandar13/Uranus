"use client";

import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { FilterIllustration } from "@/components/site/filter-illustrations";
import { Eyebrow, Reveal, SplitWords } from "@/components/motion/primitives";
import type { Dict, FilterItem } from "@/lib/i18n";
import { waLink } from "@/lib/site";
import { cn } from "@/lib/utils";

type Theme = { card: string; text: string; muted: string; line: string; accent: string; chip: string; art: string; btn: string };

const THEMES: Theme[] = [
  { card: "bg-forest border-line", text: "text-fg", muted: "text-fg-muted", line: "border-line", accent: "#f2e11b", chip: "bg-signal text-ink-fg", art: "bg-ink/50 text-fg/80", btn: "btn-signal" },
  { card: "bg-cream border-ink-line", text: "text-ink-fg", muted: "text-ink-muted", line: "border-ink-line", accent: "#0e7a45", chip: "bg-ink-fg text-signal", art: "bg-bone/60 text-ink-fg/80", btn: "btn-ink" },
  { card: "bg-moss border-line", text: "text-fg", muted: "text-fg-muted", line: "border-line", accent: "#f2e11b", chip: "bg-signal text-ink-fg", art: "bg-forest/70 text-fg/80", btn: "btn-signal" },
  { card: "bg-signal border-transparent", text: "text-ink-fg", muted: "text-ink-fg/70", line: "border-ink-fg/15", accent: "#005931", chip: "bg-ink-fg text-signal", art: "bg-signal-deep/25 text-ink-fg/85", btn: "btn-ink" },
  { card: "bg-ink-2 border-line-strong", text: "text-fg", muted: "text-fg-muted", line: "border-line", accent: "#46c486", chip: "bg-leaf text-ink-fg", art: "bg-forest/60 text-fg/80", btn: "btn-signal" },
];

/**
 * true on wide screens (lg and up), false on narrower ones, null before the page is interactive.
 * Each card has a large drawing for wide screens and a small one for phones; once we know the
 * screen size only the one that is shown is kept, so the hidden copy doesn't keep animating.
 */
function useIsDesktop() {
  const [desktop, setDesktop] = useState<boolean | null>(null);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return desktop;
}

function Card({
  item,
  i,
  n,
  d,
  progress,
}: {
  item: FilterItem;
  i: number;
  n: number;
  d: Dict;
  progress: MotionValue<number>;
}) {
  const reduce = useReducedMotion();
  const desktop = useIsDesktop();
  const t = THEMES[i % THEMES.length];
  const start = i / n;
  const scale = useTransform(progress, [start, 1], [1, reduce ? 1 : 1 - (n - i) * 0.035]);
  const dim = useTransform(progress, [start, start + 1 / n, 1], [0, i === n - 1 ? 0 : 0.18, i === n - 1 ? 0 : 0.45]);
  const ask = d.range.askMessage.replace("{filter}", d.finder.filterNames[item.key]);

  return (
    <div className="sticky h-[100svh] min-h-[640px] pb-6" style={{ top: `calc(var(--nav-h) + ${i * 14}px)` }}>
      <motion.article
        style={{ scale, transformOrigin: "50% 0%" }}
        className={cn("relative grid h-[calc(100svh-var(--nav-h)-5rem)] min-h-[560px] overflow-hidden rounded-[28px] border md:rounded-[36px] lg:grid-cols-12", t.card, t.text)}
        aria-labelledby={`f-${item.key}`}
      >
        {/* copy */}
        <div className="relative z-10 flex flex-col justify-between gap-6 p-6 sm:p-8 md:p-12 lg:col-span-6">
          <div className="flex items-center justify-between gap-4">
            <span className={cn("font-mono text-sm tabular-nums", t.muted)}>
              {String(i + 1).padStart(2, "0")} <span className="opacity-50">/ {String(n).padStart(2, "0")}</span>
            </span>
            <span className={cn("rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider", t.chip)}>{item.tag}</span>
          </div>

          <div>
            <h3 id={`f-${item.key}`} className="font-display text-[clamp(2.4rem,5.4vw,5.2rem)] font-[750]">
              {item.name}
            </h3>
            <p className="mt-5 max-w-[30ch] text-pretty text-xl font-medium leading-snug md:text-2xl">{item.lead}</p>
            <p className={cn("mt-4 max-w-[46ch] text-pretty text-base leading-relaxed md:text-[1.05rem]", t.muted)}>{item.body}</p>
          </div>

          <div className="flex flex-col gap-6">
            <dl className={cn("grid grid-cols-2 border-t pt-5", t.line)}>
              <div>
                <dt className={cn("eyebrow", t.muted)}>{d.range.intervalLabel}</dt>
                <dd className="mt-1 font-semibold">{item.interval}</dd>
              </div>
              <div className={cn("border-s ps-5", t.line)}>
                <dt className={cn("eyebrow", t.muted)}>{d.range.protectsLabel}</dt>
                <dd className="mt-1 font-semibold">{item.protects}</dd>
              </div>
            </dl>
            <a href={waLink(ask)} target="_blank" rel="noopener noreferrer" className={cn("btn group w-fit", t.btn)}>
              <span className="roll">
                <span>{d.range.ask}</span>
                <span aria-hidden>{d.range.ask}</span>
              </span>
              <ArrowUpRight className="size-4 rtl:-scale-x-100" aria-hidden />
            </a>
          </div>
        </div>

        {/* art */}
        <div className={cn("relative hidden overflow-hidden lg:col-span-6 lg:block", t.art)} style={{ ["--ill-accent" as string]: t.accent }}>
          <span
            aria-hidden
            className="font-display pointer-events-none absolute -bottom-[0.18em] start-[-0.04em] select-none whitespace-nowrap text-[15vw] font-[800] leading-none opacity-[0.07]"
          >
            {item.tag}
          </span>
          <div className="bg-blueprint absolute inset-0 opacity-60 [mask-image:radial-gradient(circle_at_50%_50%,black,transparent_70%)]" />
          <div className="absolute inset-[9%]">{desktop !== false && <FilterIllustration k={item.key} />}</div>
        </div>

        {/* mobile art strip */}
        <div className={cn("pointer-events-none absolute end-2 top-14 h-36 w-36 opacity-35 sm:h-52 sm:w-52 lg:hidden", t.text)} style={{ ["--ill-accent" as string]: t.accent }}>
          {desktop !== true && <FilterIllustration k={item.key} />}
        </div>

        <motion.div aria-hidden style={{ opacity: dim }} className="pointer-events-none absolute inset-0 bg-ink" />
      </motion.article>
    </div>
  );
}

export function Range({ d }: { d: Dict }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const items = d.range.items;

  return (
    <section id="range" className="relative pt-20 md:pt-28" aria-labelledby="range-title">
      <div className="container-x">
        <div className="grid gap-8 pb-14 md:pb-20 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Eyebrow>{d.range.eyebrow}</Eyebrow>
            <SplitWords as="h2" text={d.range.title} className="font-display mt-5 block text-[clamp(2.6rem,6vw,6rem)] font-[750]" />
          </div>
          <Reveal className="lg:col-span-5" delay={0.15}>
            <p className="max-w-[44ch] text-pretty text-lg text-fg-muted">{d.range.lead}</p>
          </Reveal>
        </div>

        <div ref={ref} className="relative">
          {items.map((item, i) => (
            <Card key={item.key} item={item} i={i} n={items.length} d={d} progress={scrollYProgress} />
          ))}
        </div>

        <Reveal>
          <p className="eyebrow pb-8 pt-4 text-center text-fg-dim">{d.range.note}</p>
        </Reveal>
      </div>
    </section>
  );
}
