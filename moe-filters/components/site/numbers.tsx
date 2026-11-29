"use client";

import { useEffect, useMemo, useState } from "react";
import { WarpCarousel, type WarpCard } from "@/components/ui/warp-carousel";
import { Eyebrow, Reveal, SplitWords } from "@/components/motion/primitives";
import type { Dict } from "@/lib/i18n";
import { WARP_MESHES } from "@/lib/warp-meshes";
import { cn } from "@/lib/utils";

const STYLE: Omit<WarpCard, "title" | "value" | "unit" | "footer" | "labels">[] = [
  { detail: "slider", numeral: ["#fff7b0", "#f2e11b"], accent: "#f2e11b", glow: "#e6d21a", mesh: [...WARP_MESHES.genuine] },
  { detail: "ring", numeral: ["#fffbe0", "#f2e11b"], accent: "#fff3a0", glow: "#c9b70a", mesh: [...WARP_MESHES.families] },
  { detail: "wave", numeral: ["#f6fff9", "#7fe3b0"], accent: "#f2e11b", glow: "#2fa36b", mesh: [...WARP_MESHES.since] },
  { detail: "cross", numeral: ["#ffffff", "#d8f5a8"], accent: "#d8f5a8", glow: "#46c486", mesh: [...WARP_MESHES.cabin] },
];

export function Numbers({ d }: { d: Dict }) {
  const [font, setFont] = useState<string | undefined>(undefined);
  const [index, setIndex] = useState(0);

  // canvas text needs real family names, so read the loaded next/font families from CSS
  useEffect(() => {
    const cs = getComputedStyle(document.documentElement);
    const archivo = cs.getPropertyValue("--font-archivo").trim();
    const arabic = cs.getPropertyValue("--font-plex-ar").trim();
    setFont([archivo, d.locale === "ar" ? arabic : "", "Arial", "sans-serif"].filter(Boolean).join(", "));
  }, [d.locale]);

  const cards = useMemo<WarpCard[]>(
    () => d.numbers.cards.map((c, i) => ({ ...STYLE[i % STYLE.length], ...c })),
    [d.numbers.cards],
  );

  return (
    <section
      className="relative z-10 overflow-hidden rounded-t-[40px] bg-cream py-24 text-ink-fg md:rounded-t-[64px] md:py-32"
      aria-labelledby="numbers-title"
    >
      <div className="bg-blueprint-ink absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_70%)]" />
      <div className="container-x relative grid items-center gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Eyebrow tone="light">{d.numbers.eyebrow}</Eyebrow>
          <SplitWords as="h2" text={d.numbers.title} className="font-display mt-5 block text-[clamp(2.4rem,4.6vw,4.4rem)] font-[750]" />
          <Reveal delay={0.1}>
            <p className="mt-6 max-w-[36ch] text-lg text-ink-muted">{d.numbers.lead}</p>
          </Reveal>

          <Reveal delay={0.2}>
            <ol className="mt-10 grid gap-1 border-t border-ink-line pt-4">
              {cards.map((c, i) => (
                <li key={i}>
                  <button
                    type="button"
                    onClick={() => setIndex(i)}
                    className={cn(
                      "flex w-full items-baseline gap-4 rounded-xl px-3 py-2.5 text-start transition-colors",
                      i === ((index % cards.length) + cards.length) % cards.length ? "bg-ink-fg text-cream" : "hover:bg-ink-fg/5",
                    )}
                  >
                    <span className="font-mono text-xs opacity-60">0{i + 1}</span>
                    <span className="flex-1 font-medium">{c.title.replace("\n", " ")}</span>
                    <span className="font-display font-[650] tabular-nums" dir="ltr">
                      {c.value}
                      {c.unit && <span className="text-sm opacity-70"> {c.unit}</span>}
                    </span>
                  </button>
                </li>
              ))}
            </ol>
            <p className="eyebrow mt-5 text-ink-muted">{d.numbers.hint}</p>
          </Reveal>
        </div>

        <Reveal className="lg:col-span-8" delay={0.1}>
          {/* on phones the stage runs wider than the screen so the front card reads large; the lens flares fall off the edges */}
          <div dir="ltr" className="relative mx-[calc(var(--gutter)*-1)] overflow-hidden sm:mx-auto sm:rounded-[28px] md:rounded-[36px]">
          <div className="relative ml-[-35%] aspect-[5/4] w-[170%] sm:ml-0 sm:max-h-[680px] sm:w-full">
            {font && (
              <WarpCarousel
                cards={cards}
                index={index}
                onIndexChange={setIndex}
                background="#f3eedc"
                font={font}
                step={1}
                interval={3.4}
                ariaLabel={d.numbers.title}
                style={{ minHeight: 0 }}
              />
            )}
          </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
