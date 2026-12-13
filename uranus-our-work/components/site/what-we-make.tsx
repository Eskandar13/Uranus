"use client";

import dynamic from "next/dynamic";
import { ArrowDownRight } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import type { WarpCard } from "@/components/ui/warp-carousel";
import { LazyMount } from "@/components/site/lazy-mount";
import { Reveal } from "@/components/motion/primitives";
import type { CategoryWithCounts } from "@/lib/works";
import { WARP_MESHES } from "@/lib/warp-meshes";
import { openCategory } from "@/lib/work-nav";
import { cn } from "@/lib/utils";

// The carousel's code is fetched only when this section comes near the screen.
const WarpCarousel = dynamic(() => import("@/components/ui/warp-carousel").then((m) => m.WarpCarousel), { ssr: false });

const STAGE = "#051316";

export function WhatWeMake({ categories }: { categories: CategoryWithCounts[] }) {
  const [index, setIndex] = useState(0);
  const [font, setFont] = useState<string>();

  // Canvas text needs the real family name that next/font generated, so read it from CSS.
  useEffect(() => {
    const sora = getComputedStyle(document.documentElement).getPropertyValue("--font-sora").trim();
    setFont([sora, "Segoe UI", "Arial", "sans-serif"].filter(Boolean).join(", "));
  }, []);

  const cards = useMemo<WarpCard[]>(
    () =>
      categories.map((c) => ({
        title: c.card.title,
        value: c.card.value,
        unit: c.card.unit,
        footer: c.card.footer.replace("{n}", String(c.count)),
        detail: c.card.detail,
        labels: c.card.labels,
        numeral: c.card.numeral,
        accent: c.card.accent,
        glow: c.card.glow,
        mesh: [...WARP_MESHES[c.card.mesh]],
      })),
    [categories],
  );

  if (!categories.length) return null;
  const active = categories[((index % categories.length) + categories.length) % categories.length];

  return (
    <section id="what-we-make" aria-labelledby="what-we-make-title" className="relative overflow-hidden bg-abyss py-20 md:py-28">
      <div className="container-x grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5">
          <Reveal>
            <p className="kicker">What we make</p>
            <h2 id="what-we-make-title" className="font-display mt-4 text-[clamp(2.2rem,4.4vw,4rem)] font-semibold">
              Everything your brand needs, made by one team.
            </h2>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="mt-10 flex flex-wrap gap-2">
              {categories.map((c, i) => {
                const on = c.id === active.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setIndex(i)}
                    className={cn(
                      "rounded-full border px-4 py-2 text-[0.95rem] font-medium transition-colors",
                      on ? "border-paper bg-paper text-abyss" : "border-line-strong text-mist hover:border-teal hover:text-paper",
                    )}
                  >
                    {c.title}
                  </button>
                );
              })}
            </div>

            <div className="mt-8 min-h-[13rem] border-t border-line pt-7" aria-live="polite">
              <p className="text-pretty max-w-[44ch] text-lg text-mist">{active.blurb}</p>
              <ul className="mt-6 flex flex-wrap gap-2" aria-label={`${active.title} by type`}>
                {active.subcategories.map((s) => (
                  <li key={s.id}>
                    <button
                      type="button"
                      onClick={() => openCategory(active.id, s.id)}
                      className="rounded-full bg-hull/70 px-3.5 py-1.5 text-[0.9rem] text-paper/90 transition-colors hover:bg-teal hover:text-abyss"
                    >
                      {s.title} <span className="ml-1 tabular-nums opacity-75">{s.count}</span>
                    </button>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => openCategory(active.id)}
                className="mt-8 inline-flex items-center gap-2 text-[1rem] font-semibold text-teal underline-offset-4 hover:underline"
              >
                See all {active.count} in {active.title.toLowerCase()}
                <ArrowDownRight className="size-4" aria-hidden="true" />
              </button>
            </div>
          </Reveal>
        </div>

        <Reveal className="lg:col-span-7" delay={0.1}>
          {/* On phones the stage runs wider than the screen so the front card reads large. */}
          <div className="relative mx-[calc(var(--gutter)*-1)] overflow-hidden sm:mx-0 sm:rounded-[32px]" style={{ background: STAGE }}>
            <LazyMount className="relative ml-[-35%] aspect-[5/4] w-[170%] sm:ml-0 sm:max-h-[640px] sm:w-full">
              {font && (
                <WarpCarousel
                  cards={cards}
                  index={index}
                  onIndexChange={setIndex}
                  onFrontClick={(i) => openCategory(categories[i % categories.length].id)}
                  background={STAGE}
                  font={font}
                  step={1}
                  interval={3.8}
                  ariaLabel="What we make. Click the front card to see that work."
                  style={{ minHeight: 0 }}
                />
              )}
            </LazyMount>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
