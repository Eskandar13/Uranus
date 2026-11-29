"use client";

import { Eyebrow, Reveal, SplitWords, useSpotlight } from "@/components/motion/primitives";
import type { Dict } from "@/lib/i18n";

function Member({ m, i }: { m: Dict["team"]["members"][number]; i: number }) {
  const { ref, onPointerMove } = useSpotlight<HTMLDivElement>();
  return (
    <Reveal delay={i * 0.08} className="h-full">
      <div
        ref={ref}
        onPointerMove={onPointerMove}
        className="spotlight group relative flex h-full min-h-[340px] flex-col justify-between overflow-hidden rounded-[24px] border border-line bg-ink-2 p-7"
      >
        <span className="font-mono text-xs text-fg-dim">0{i + 1}</span>
        <div
          aria-hidden
          dir="ltr"
          className="font-display pointer-events-none absolute inset-x-0 top-[18%] select-none text-center text-[7.5rem] font-[800] leading-none text-transparent transition-all duration-700 [-webkit-text-stroke:1.5px_rgb(238_243_234/0.16)] group-hover:-translate-y-2 group-hover:text-signal group-hover:[-webkit-text-stroke-color:transparent]"
        >
          {m.initials}
        </div>
        <div className="relative">
          <h3 className="text-xl font-semibold text-fg">{m.name}</h3>
          {m.alt && (
            <p className="text-sm text-fg-dim" dir="ltr" lang="en">
              {m.alt}
            </p>
          )}
          <div className="mt-4 flex items-center gap-3">
            <span className="h-px flex-1 origin-[inline-start] scale-x-[0.25] bg-signal transition-transform duration-700 group-hover:scale-x-100" />
            <span className="eyebrow text-signal">{m.role}</span>
          </div>
        </div>
      </div>
    </Reveal>
  );
}

export function Team({ d }: { d: Dict }) {
  return (
    <section id="team" className="relative py-24 md:py-32" aria-labelledby="team-title">
      <div className="container-x">
        <div className="grid gap-8 pb-12 md:pb-16 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Eyebrow>{d.team.eyebrow}</Eyebrow>
            <SplitWords as="h2" text={d.team.title} className="font-display mt-5 block text-[clamp(2.4rem,4.8vw,4.6rem)] font-[750]" />
          </div>
          <Reveal className="lg:col-span-5" delay={0.1}>
            <p className="max-w-[40ch] text-lg text-fg-muted">{d.team.lead}</p>
          </Reveal>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {d.team.members.map((m, i) => (
            <Member key={m.name} m={m} i={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
