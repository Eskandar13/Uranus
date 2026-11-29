"use client";

import { animate, motion, useInView, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { Crosshair, Headset, ShieldCheck } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Eyebrow, Reveal, SplitWords, useSpotlight } from "@/components/motion/primitives";
import type { Dict } from "@/lib/i18n";

function Word({ w, range, progress }: { w: string; range: [number, number]; progress: MotionValue<number> }) {
  const opacity = useTransform(progress, range, [0.16, 1]);
  return (
    <motion.span style={{ opacity }} className="inline text-fg">
      {w}{" "}
    </motion.span>
  );
}

/** A paragraph whose words light up as it scrolls through the viewport. */
function ScrollText({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.5"] });
  const words = text.split(" ");
  if (reduce) return <p className="font-display text-[clamp(1.6rem,2.9vw,2.7rem)] font-[560] leading-[1.18] text-fg">{text}</p>;
  return (
    <p ref={ref} className="font-display text-[clamp(1.6rem,2.9vw,2.7rem)] font-[560] !leading-[1.2]">
      {words.map((w, i) => (
        <Word key={i} w={w} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]} />
      ))}
    </p>
  );
}

function Year({ to }: { to: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-20% 0px" });
  const [v, setV] = useState(to - 60);
  useEffect(() => {
    if (!inView) return;
    const c = animate(to - 60, to, { duration: 2.2, ease: [0.16, 1, 0.3, 1], onUpdate: (x) => setV(Math.round(x)) });
    return () => c.stop();
  }, [inView, to]);
  return (
    <span ref={ref} className="tabular-nums" dir="ltr">
      {v}
    </span>
  );
}

const ICONS = [ShieldCheck, Crosshair, Headset];

function SpotCard({ i, t, dsc }: { i: number; t: string; dsc: string }) {
  const { ref, onPointerMove } = useSpotlight<HTMLDivElement>();
  const Icon = ICONS[i];
  return (
    <Reveal delay={i * 0.08} className="h-full">
      <div
        ref={ref}
        onPointerMove={onPointerMove}
        className="spotlight group flex h-full min-h-[260px] flex-col justify-between rounded-[24px] border border-line bg-ink-2 p-7 md:p-8"
      >
        <div className="flex items-start justify-between">
          <span className="grid size-14 place-items-center rounded-2xl border border-line-strong bg-forest text-signal transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110">
            <Icon className="size-6" strokeWidth={1.6} />
          </span>
          <span className="font-mono text-xs text-fg-dim">0{i + 1}</span>
        </div>
        <div>
          <h3 className="font-display text-[1.7rem] font-[650] !leading-tight">{t}</h3>
          <p className="mt-2 text-fg-muted">{dsc}</p>
        </div>
      </div>
    </Reveal>
  );
}

export function Why({ d }: { d: Dict }) {
  return (
    <section id="why" className="relative py-24 md:py-36" aria-labelledby="why-title">
      <div className="container-x">
        <div className="max-w-4xl">
          <Eyebrow>{d.why.eyebrow}</Eyebrow>
          <SplitWords as="h2" text={d.why.title} className="font-display mt-5 block text-[clamp(2.6rem,6vw,6rem)] font-[750]" />
        </div>

        <div className="mt-14 grid gap-4 md:mt-20 lg:grid-cols-12">
          <Reveal className="lg:col-span-8">
            <div className="relative h-full overflow-hidden rounded-[28px] border border-line bg-forest p-8 md:p-12">
              <div className="bg-blueprint absolute inset-0 opacity-50 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
              <div className="relative">
                <ScrollText text={d.why.reveal} />
              </div>
            </div>
          </Reveal>

          <Reveal className="lg:col-span-4" delay={0.1}>
            <div className="relative flex h-full min-h-[340px] flex-col justify-between overflow-hidden rounded-[28px] bg-signal p-8 text-ink-fg md:p-10">
              <svg aria-hidden viewBox="0 0 200 200" className="absolute -end-16 -top-16 size-72 animate-spin-slow opacity-20">
                <defs>
                  <path id="orbit" d="M100,100 m-80,0 a80,80 0 1,1 160,0 a80,80 0 1,1 -160,0" />
                </defs>
                <text fontSize="13" fontFamily="var(--fm)" letterSpacing="4" fill="currentColor">
                  <textPath href="#orbit">48.897° N · 9.192° E · LUDWIGSBURG · GERMANY ·</textPath>
                </text>
              </svg>
              <span className="eyebrow text-ink-fg/70">{d.numbers.cards[2].title.replace("\n", " ")}</span>
              <div className="font-display text-[clamp(5rem,9vw,8.5rem)] font-[300] !leading-none !tracking-[-0.06em]">
                <Year to={1941} />
              </div>
              <dl className="grid gap-2 border-t border-ink-fg/15 pt-5 text-sm">
                {d.why.origin.map((o) => (
                  <div key={o.k} className="flex justify-between gap-4">
                    <dt className="text-ink-fg/65">{o.k}</dt>
                    <dd className="font-semibold">{o.v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </Reveal>

          {d.why.cards.map((c, i) => (
            <div key={c.t} className="lg:col-span-4">
              <SpotCard i={i} t={c.t} dsc={c.d} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
