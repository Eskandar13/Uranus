"use client";

import { AnimatePresence, motion, useInView, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Eyebrow, Reveal, SplitWords } from "@/components/motion/primitives";
import type { CityKey, Dict } from "@/lib/i18n";
import { SYRIA_CITIES, SYRIA_DOTS, SYRIA_OUTLINE, SYRIA_VIEWBOX } from "@/lib/syria-map";
import { cn } from "@/lib/utils";

/* ---------------------------------------------------------------- */
/* Scroll-driven media expansion: a photo of Latakia grows to fill   */
/* the screen while the headline splits apart around it.             */
/* ---------------------------------------------------------------- */

function Expansion({ d }: { d: Dict }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const p = useTransform(scrollYProgress, [0, 0.7], [0, 1], { clamp: true });
  const width = useTransform(p, [0, 1], ["max(34vw, min(72vw, 420px))", "100vw"]);
  const height = useTransform(p, [0, 1], ["min(52vh, 560px)", "100vh"]);
  const radius = useTransform(p, [0, 0.9, 1], [32, 16, 0]);
  const imgScale = useTransform(p, [0, 1], [1.35, 1]);
  const dir = d.dir === "rtl" ? -1 : 1;
  const leftX = useTransform(p, [0, 1], ["0vw", `${-16 * dir}vw`]);
  const rightX = useTransform(p, [0, 1], ["0vw", `${16 * dir}vw`]);
  const titleOpacity = useTransform(scrollYProgress, [0.55, 0.75], [1, 0]);
  const bodyOpacity = useTransform(scrollYProgress, [0.72, 0.88], [0, 1]);
  const bodyY = useTransform(scrollYProgress, [0.72, 0.9], [40, 0]);

  if (reduce) {
    return (
      <div className="container-x py-20">
        <h2 id="about-title" className="font-display text-[clamp(2.6rem,7vw,7rem)] font-[750]">
          {d.about.titleA} <span className="text-signal">{d.about.titleB}</span>
        </h2>
        <div className="duotone mt-10 aspect-[16/9] overflow-hidden rounded-[28px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/photos/boats-1600.webp" alt={d.about.photos.latakia} className="h-full w-full object-cover" />
        </div>
        <p className="mt-8 max-w-[52ch] text-xl text-fg-muted">{d.about.body}</p>
      </div>
    );
  }

  return (
    <div ref={ref} className="relative h-[260vh]">
      <div className="sticky top-0 flex h-[100svh] items-center justify-center overflow-hidden">
        <motion.div style={{ width, height, borderRadius: radius }} className="duotone relative overflow-hidden">
          <motion.img
            src="/photos/boats-1600.webp"
            alt={d.about.photos.latakia}
            style={{ scale: imgScale }}
            className="absolute inset-0 h-full w-full object-cover"
            loading="lazy"
          />
          <motion.div style={{ opacity: bodyOpacity, y: bodyY }} className="absolute inset-x-0 bottom-0 z-10">
            <div className="container-x pb-14 md:pb-20">
              <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
                <h3 className="font-display text-[clamp(2.2rem,5vw,4.8rem)] font-[750] lg:col-span-7">
                  {d.about.titleA} <span className="text-signal">{d.about.titleB}</span>
                </h3>
                <p className="max-w-[48ch] text-pretty text-lg text-fg md:text-xl lg:col-span-5">{d.about.body}</p>
              </div>
            </div>
          </motion.div>
          <span className="eyebrow absolute end-5 top-24 z-10 text-fg-muted">{d.about.photos.latakia}</span>
        </motion.div>

        <motion.h2
          id="about-title"
          style={{ opacity: titleOpacity }}
          className="font-display pointer-events-none absolute inset-x-0 flex flex-col items-center px-4 text-center text-[clamp(2.6rem,7.4vw,8rem)] font-[750] [text-shadow:0_8px_40px_rgb(3_17_10/0.55)]"
        >
          <motion.span style={{ x: leftX }} className="inline-block text-fg">
            {d.about.titleA}
          </motion.span>
          <motion.span style={{ x: rightX }} className="inline-block text-signal">
            {d.about.titleB}
          </motion.span>
        </motion.h2>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- */
/* Coverage map: a dot-matrix Syria with routes from Latakia.        */
/* ---------------------------------------------------------------- */

const PHOTO: Partial<Record<CityKey, { src: string; key: "latakia" | "damascus" | "hama" | "homs" }>> = {
  latakia: { src: "/photos/boats-800.webp", key: "latakia" },
  damascus: { src: "/photos/souq-800.webp", key: "damascus" },
  hama: { src: "/photos/noria-800.webp", key: "hama" },
  homs: { src: "/photos/krak-800.webp", key: "homs" },
};
const CYCLE: CityKey[] = ["latakia", "damascus", "hama", "homs"];

function arc(from: readonly [number, number], to: readonly [number, number]) {
  const [x1, y1] = from;
  const [x2, y2] = to;
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  const k = Math.min(90, len * 0.18);
  return `M${x1},${y1} Q${(mx + (dy / len) * k).toFixed(1)},${(my - (dx / len) * k).toFixed(1)} ${x2},${y2}`;
}

function Coverage({ d }: { d: Dict }) {
  const [hover, setHover] = useState<CityKey | null>(null);
  const [auto, setAuto] = useState(0);
  const reduce = useReducedMotion();
  // the HQ marker pulses 3 times each time the map comes into view, then rests
  const mapRef = useRef<SVGSVGElement>(null);
  const mapInView = useInView(mapRef, { amount: 0.4 });
  const hq = SYRIA_CITIES.latakia;
  const cities = useMemo(() => (Object.keys(SYRIA_CITIES) as CityKey[]).filter((c) => c !== "latakia"), []);

  useEffect(() => {
    if (hover || reduce) return;
    const t = setInterval(() => setAuto((a) => (a + 1) % CYCLE.length), 3200);
    return () => clearInterval(t);
  }, [hover, reduce]);

  const shown = hover && PHOTO[hover] ? hover : CYCLE[auto];
  const photo = PHOTO[shown]!;

  return (
    <div className="container-x py-24 md:py-32">
      <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-5">
          <Eyebrow>{d.about.mapEyebrow}</Eyebrow>
          <SplitWords as="h3" text={d.about.mapTitle} className="font-display mt-5 block text-[clamp(2.2rem,4.4vw,4.2rem)] font-[750]" />
          <Reveal delay={0.1}>
            <p className="mt-6 max-w-[40ch] text-lg text-fg-muted">{d.about.mapLead}</p>
          </Reveal>

          <Reveal delay={0.2} className="mt-10">
            <figure className="duotone relative aspect-[16/10] max-w-md overflow-hidden rounded-[24px] border border-line">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.img
                  key={photo.src}
                  src={photo.src}
                  alt={d.about.photos[photo.key]}
                  initial={{ opacity: 0, scale: 1.08 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0 h-full w-full object-cover"
                  loading="lazy"
                />
              </AnimatePresence>
              <figcaption className="absolute bottom-4 start-4 z-10 flex items-center gap-2 text-sm font-medium text-fg">
                <span className="size-1.5 rounded-full bg-signal" />
                {d.about.photos[photo.key]}
              </figcaption>
            </figure>
          </Reveal>
        </div>

        <Reveal className="lg:col-span-7" delay={0.1}>
          <motion.svg
            ref={mapRef}
            viewBox={`-200 -40 ${SYRIA_VIEWBOX.w + 260} ${SYRIA_VIEWBOX.h + 80}`}
            className="h-auto w-full"
            role="img"
            aria-label={d.about.mapTitle}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-15% 0px" }}
          >
            <path d={SYRIA_OUTLINE} fill="rgb(15 58 35 / 0.35)" stroke="rgb(238 243 234 / 0.14)" strokeWidth="1.5" />
            <g fill="rgb(238 243 234 / 0.16)">
              {SYRIA_DOTS.map(([x, y], i) => (
                <circle key={i} cx={x} cy={y} r={2.4} />
              ))}
            </g>
            {/* routes */}
            <g fill="none" strokeLinecap="round">
              {cities.map((c, i) => {
                const active = hover === c;
                return (
                  <motion.path
                    key={c}
                    d={arc(hq, SYRIA_CITIES[c])}
                    stroke={active ? "#f2e11b" : "rgb(242 225 27 / 0.42)"}
                    strokeWidth={active ? 2.4 : 1.4}
                    variants={{
                      hidden: { pathLength: 0, opacity: 0 },
                      show: { pathLength: 1, opacity: 1, transition: { duration: 1.4, delay: 0.3 + i * 0.07, ease: [0.65, 0, 0.35, 1] } },
                    }}
                  />
                );
              })}
            </g>
            {/* cities */}
            {cities.map((c, i) => {
              const [x, y] = SYRIA_CITIES[c];
              const active = hover === c || (!hover && CYCLE[auto] === c);
              return (
                <motion.g
                  key={c}
                  variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { delay: 1 + i * 0.07 } } }}
                  onPointerEnter={() => setHover(c)}
                  onPointerLeave={() => setHover(null)}
                  onFocus={() => setHover(c)}
                  onBlur={() => setHover(null)}
                  tabIndex={0}
                  className="cursor-pointer outline-none"
                  role="button"
                  aria-label={d.about.cities[c]}
                >
                  <circle cx={x} cy={y} r={22} fill="transparent" />
                  <circle cx={x} cy={y} r={active ? 8 : 6} fill={active ? "#f2e11b" : "#eef3ea"} className="transition-all duration-300" />
                  <text
                    x={x + 14}
                    y={y + 6}
                    fontSize={active ? 26 : 22}
                    fontWeight={600}
                    fill={active ? "#f2e11b" : "rgb(238 243 234 / 0.75)"}
                    style={{ fontFamily: "var(--fb)", transition: "all .3s" }}
                  >
                    {d.about.cities[c]}
                  </text>
                </motion.g>
              );
            })}
            {/* HQ */}
            <motion.g variants={{ hidden: { opacity: 0, scale: 0.6 }, show: { opacity: 1, scale: 1, transition: { delay: 0.2 } } }}>
              {!reduce && mapInView && (
                <circle cx={hq[0]} cy={hq[1]} r={12} fill="#f2e11b" className="origin-center animate-ping-3" style={{ transformBox: "fill-box" }} />
              )}
              <circle cx={hq[0]} cy={hq[1]} r={12} fill="#f2e11b" />
              <circle cx={hq[0]} cy={hq[1]} r={4.5} fill="#03110a" />
              <g transform={`translate(${hq[0] - 18} ${hq[1] - 70})`}>
                <rect x={-150} y={0} width={168} height={46} rx={23} fill="#f2e11b" />
                <text x={-66} y={30} textAnchor="middle" fontSize={21} fontWeight={700} fill="#0b1a12" style={{ fontFamily: "var(--fb)" }}>
                  {d.about.hq} · {d.about.cities.latakia}
                </text>
              </g>
            </motion.g>
          </motion.svg>
        </Reveal>
      </div>
    </div>
  );
}

export function About({ d }: { d: Dict }) {
  return (
    <section id="about" aria-labelledby="about-title" className={cn("relative")}>
      <div className="container-x pt-24 md:pt-32">
        <Eyebrow>{d.about.eyebrow}</Eyebrow>
      </div>
      <Expansion d={d} />
      <Coverage d={d} />
    </section>
  );
}
